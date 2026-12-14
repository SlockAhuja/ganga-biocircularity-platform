from pathlib import Path
from typing import Any, Dict, List, Tuple
import numpy as np
from PIL import Image, ImageFilter
import pyproj
from rasterio.features import geometry_mask, shapes
from shapely.geometry import shape, mapping
from shapely.ops import transform as shapely_transform

from app.services.satellite.base import BandBundle


# Sentinel-2 central wavelengths (nm) for FAI
LAMBDA_RED = 664.6
LAMBDA_NIR = 832.8
LAMBDA_SWIR1 = 1613.7
FAI_SLOPE_FACTOR = (LAMBDA_NIR - LAMBDA_RED) / (LAMBDA_SWIR1 - LAMBDA_RED)


def _dilate_mask(mask: np.ndarray, radius_px: int) -> np.ndarray:
    if radius_px <= 0:
        return mask
    ksize = max(3, int(radius_px) * 2 + 1)
    if ksize % 2 == 0:
        ksize += 1
    img = Image.fromarray((mask.astype(np.uint8) * 255), mode="L")
    dilated = img.filter(ImageFilter.MaxFilter(size=ksize))
    return np.asarray(dilated) > 127


def _save_rgb_png(r: np.ndarray, g: np.ndarray, b: np.ndarray, valid: np.ndarray, out_path: Path) -> None:
    def _stretch(band: np.ndarray) -> np.ndarray:
        vals = band[valid]
        if vals.size == 0:
            return np.zeros_like(band, dtype=np.uint8)
        lo, hi = np.nanpercentile(vals, [2, 98])
        if hi <= lo:
            hi = lo + 1e-4
        norm = np.clip((band - lo) / (hi - lo), 0.0, 1.0)
        return np.nan_to_num(norm * 255.0, nan=0.0).astype(np.uint8)

    rgba = np.zeros((r.shape[0], r.shape[1], 4), dtype=np.uint8)
    rgba[..., 0] = _stretch(r)
    rgba[..., 1] = _stretch(g)
    rgba[..., 2] = _stretch(b)
    rgba[..., 3] = np.where(valid, 255, 0).astype(np.uint8)
    Image.fromarray(rgba, mode="RGBA").save(out_path)


def _save_index_png(
    index_arr: np.ndarray,
    valid: np.ndarray,
    out_path: Path,
    vmin: float,
    vmax: float,
    palette: str = "ndvi",
) -> None:
    norm = np.clip((index_arr - vmin) / max(vmax - vmin, 1e-6), 0.0, 1.0)
    rgba = np.zeros((index_arr.shape[0], index_arr.shape[1], 4), dtype=np.uint8)

    if palette == "ndvi":
        # Brown -> Yellow -> Emerald Green
        r = np.where(norm < 0.5, 180 + norm * 120, 240 - (norm - 0.5) * 400)
        g = np.where(norm < 0.5, 120 + norm * 220, 230 - (norm - 0.5) * 80)
        b = np.where(norm < 0.5, 90, 90 - (norm - 0.5) * 60)
    elif palette == "water":
        # Light sand -> Cyan -> Deep Blue
        r = np.clip(220 - norm * 195, 0, 255)
        g = np.clip(220 - norm * 90, 0, 255)
        b = np.clip(200 + norm * 55, 0, 255)
    else:
        r = norm * 255
        g = norm * 255
        b = norm * 255

    rgba[..., 0] = np.nan_to_num(np.clip(r, 0, 255), nan=0).astype(np.uint8)
    rgba[..., 1] = np.nan_to_num(np.clip(g, 0, 255), nan=0).astype(np.uint8)
    rgba[..., 2] = np.nan_to_num(np.clip(b, 0, 255), nan=0).astype(np.uint8)
    rgba[..., 3] = np.where(valid & np.isfinite(index_arr), 220, 0).astype(np.uint8)
    Image.fromarray(rgba, mode="RGBA").save(out_path)


def _save_candidate_mask_png(candidate_mask: np.ndarray, water_mask: np.ndarray, out_path: Path) -> None:
    rgba = np.zeros((candidate_mask.shape[0], candidate_mask.shape[1], 4), dtype=np.uint8)
    # Subtle cyan tint for water
    rgba[water_mask, 0] = 56
    rgba[water_mask, 1] = 189
    rgba[water_mask, 2] = 248
    rgba[water_mask, 3] = 85
    # Bright orange-red for candidate floating vegetation
    rgba[candidate_mask, 0] = 234
    rgba[candidate_mask, 1] = 88
    rgba[candidate_mask, 2] = 12
    rgba[candidate_mask, 3] = 205
    Image.fromarray(rgba, mode="RGBA").save(out_path)


def _save_water_mask_png(water_mask: np.ndarray, out_path: Path) -> None:
    rgba = np.zeros((water_mask.shape[0], water_mask.shape[1], 4), dtype=np.uint8)
    rgba[water_mask, 0] = 37
    rgba[water_mask, 1] = 99
    rgba[water_mask, 2] = 235
    rgba[water_mask, 3] = 175
    Image.fromarray(rgba, mode="RGBA").save(out_path)


TARGET_CLASSIFICATION_LABELS = {
    "water_hyacinth": "Potential Water Hyacinth",
    "floating_vegetation": "Unclassified Floating Vegetation",
    "open_water": "Open Water Extent",
    "shoreline_sediment": "Exposed Riverbank & Sandbar",
}


def run_spectral_detection(
    bundle: BandBundle,
    parameters: Dict[str, Any],
    overlay_dir: Path,
    run_tag: str,
    target_class: str = "water_hyacinth",
) -> Dict[str, Any]:
    """
    Executes spectral water masking, vegetation masking, NDVI/NDWI/MNDWI/FAI calculation,
    and multi-target polygon vectorization on a real BandBundle.

    IMPORTANT: Resulting vegetation polygons are heuristic spectral candidates (`unvalidated_candidate`)
    and are never labeled as confirmed Eichhornia crassipes without field ground-truth validation.
    """
    ndwi_thr = float(parameters.get("ndwi_water_threshold", 0.0))
    mndwi_thr = float(parameters.get("mndwi_water_threshold", 0.0))
    min_ndvi = float(parameters.get("min_ndvi", 0.20))
    min_fai = float(parameters.get("min_fai", 0.008))
    water_buffer_m = float(parameters.get("water_buffer_m", 50.0))
    min_patch_area_ha = float(parameters.get("min_patch_area_ha", 0.05))
    use_cloud_mask = bool(parameters.get("use_cloud_mask", True))

    valid = bundle.valid_mask.copy()
    if use_cloud_mask and bundle.scl is not None:
        # Exclude NoData(0), Saturated(1), CloudShadow(3), MedCloud(8), HighCloud(9), Cirrus(10)
        clear = ~np.isin(bundle.scl, [0, 1, 3, 8, 9, 10])
        clear_valid = valid & clear
    else:
        clear_valid = valid

    eps = 1e-6
    ndvi = (bundle.nir - bundle.red) / (bundle.nir + bundle.red + eps)
    ndwi = (bundle.green - bundle.nir) / (bundle.green + bundle.nir + eps)
    mndwi = (bundle.green - bundle.swir1) / (bundle.green + bundle.swir1 + eps)
    fai = bundle.nir - (bundle.red + (bundle.swir1 - bundle.red) * FAI_SLOPE_FACTOR)

    # Water mask: strong open-water optical signal
    water_mask = clear_valid & ((mndwi > mndwi_thr) | (ndwi > ndwi_thr)) & (ndvi < min_ndvi)

    # Fill enclosed floating-mat holes inside water bodies before buffering banks
    try:
        from scipy.ndimage import binary_fill_holes
        water_channel = binary_fill_holes(water_mask)
    except ImportError:
        water_channel = water_mask

    # Aquatic corridor zone: filled river channel + edge buffer where mats anchor along banks
    pixel_size_m = float(np.sqrt(max(bundle.pixel_area_m2, 1.0)))
    buffer_px = int(round(water_buffer_m / pixel_size_m))
    aquatic_zone = _dilate_mask(water_channel, buffer_px) if np.any(water_channel) else clear_valid

    # General vegetation inside AOI
    vegetation_mask = clear_valid & (ndvi >= min_ndvi)

    # Target-specific mask selection
    if target_class == "open_water":
        candidate_mask = water_mask
    elif target_class == "shoreline_sediment":
        shoreline_zone = _dilate_mask(water_mask, max(2, buffer_px)) & (~water_mask)
        candidate_mask = clear_valid & shoreline_zone & (ndvi < min_ndvi) & (bundle.red > 0.10)
    elif target_class == "floating_vegetation":
        candidate_mask = clear_valid & aquatic_zone & (ndvi >= max(0.15, min_ndvi - 0.05)) & (mndwi > -0.50)
    else:
        # Target A: Candidate floating water hyacinth (NDVI + positive FAI within/adjacent to water)
        candidate_mask = (
            clear_valid
            & aquatic_zone
            & (ndvi >= min_ndvi)
            & (fai >= min_fai)
            & (mndwi > -0.45)
        )

    ha_per_px = bundle.pixel_area_m2 / 10000.0
    aoi_area_ha = round(float(np.sum(valid) * ha_per_px), 4)
    water_area_ha = round(float(np.sum(water_mask) * ha_per_px), 4)
    vegetation_area_ha = round(float(np.sum(vegetation_mask) * ha_per_px), 4)

    # Vectorize candidate mask in projected UTM CRS
    to_wgs84 = pyproj.Transformer.from_crs(f"EPSG:{bundle.crs_epsg}", "EPSG:4326", always_xy=True).transform
    patches: List[Dict[str, Any]] = []
    accepted_mask = np.zeros_like(candidate_mask, dtype=bool)

    idx_counter = 1
    if np.any(candidate_mask):
        for geom_dict, val in shapes(candidate_mask.astype(np.uint8), mask=candidate_mask, transform=bundle.transform, connectivity=8):
            if val != 1:
                continue
            poly_proj = shape(geom_dict)
            if not poly_proj.is_valid:
                poly_proj = poly_proj.buffer(0)
            area_ha = float(poly_proj.area / 10000.0)
            if area_ha < min_patch_area_ha:
                continue

            perimeter_m = float(poly_proj.length)
            poly_wgs = shapely_transform(to_wgs84, poly_proj)
            centroid = poly_wgs.centroid

            # Per-patch spectral metrics
            patch_px = geometry_mask([geom_dict], out_shape=candidate_mask.shape, transform=bundle.transform, invert=True) & candidate_mask
            accepted_mask |= patch_px

            p_ndvi = float(np.nanmean(ndvi[patch_px])) if np.any(patch_px) else float(min_ndvi)
            p_ndwi = float(np.nanmean(ndwi[patch_px])) if np.any(patch_px) else 0.0
            p_mndwi = float(np.nanmean(mndwi[patch_px])) if np.any(patch_px) else 0.0
            p_fai = float(np.nanmean(fai[patch_px])) if np.any(patch_px) else float(min_fai)

            # Heuristic suitability/confidence score (0.35 - 0.98)
            ndvi_term = np.clip((p_ndvi - min_ndvi) / 0.5, 0.0, 1.0)
            fai_term = np.clip((p_fai - min_fai) / 0.15, 0.0, 1.0)
            conf = round(float(np.clip(0.45 + 0.30 * ndvi_term + 0.25 * fai_term, 0.35, 0.98)), 3)

            if p_ndvi >= 0.58 or conf >= 0.85:
                density_class = "Very High"
            elif p_ndvi >= 0.45 or conf >= 0.72:
                density_class = "High"
            elif p_ndvi >= 0.32:
                density_class = "Moderate"
            else:
                density_class = "Low"

            patches.append(
                {
                    "patch_code": f"HC-{idx_counter:03d}",
                    "geometry": mapping(poly_wgs),
                    "area_ha": round(area_ha, 4),
                    "perimeter_m": round(perimeter_m, 2),
                    "centroid_lat": round(float(centroid.y), 6),
                    "centroid_lon": round(float(centroid.x), 6),
                    "mean_ndvi": round(p_ndvi, 4),
                    "mean_ndwi": round(p_ndwi, 4),
                    "mean_mndwi": round(p_mndwi, 4),
                    "mean_fai": round(p_fai, 4),
                    "confidence_score": conf,
                    "density_class": density_class,
                    "target_class": target_class,
                    "classification_label": TARGET_CLASSIFICATION_LABELS.get(target_class, "Candidate Feature"),
                    "validation_status": "unvalidated_candidate",
                }
            )
            idx_counter += 1

    candidate_area_ha = round(sum(p["area_ha"] for p in patches), 4)

    # Save visual overlays
    overlay_dir.mkdir(parents=True, exist_ok=True)
    tc_path = overlay_dir / f"{run_tag}_true_color.png"
    fc_path = overlay_dir / f"{run_tag}_false_color.png"
    veg_comp_path = overlay_dir / f"{run_tag}_vegetation_composite.png"
    ndvi_path = overlay_dir / f"{run_tag}_ndvi.png"
    ndwi_path = overlay_dir / f"{run_tag}_ndwi.png"
    fai_path = overlay_dir / f"{run_tag}_fai.png"
    water_mask_path = overlay_dir / f"{run_tag}_water_mask.png"
    mask_path = overlay_dir / f"{run_tag}_candidate_mask.png"

    _save_rgb_png(bundle.red, bundle.green, bundle.blue, valid, tc_path)
    _save_rgb_png(bundle.nir, bundle.red, bundle.green, valid, fc_path)
    _save_rgb_png(bundle.swir1, bundle.nir, bundle.red, valid, veg_comp_path)
    _save_index_png(ndvi, clear_valid, ndvi_path, -0.2, 0.8, palette="ndvi")
    _save_index_png(mndwi, clear_valid, ndwi_path, -0.5, 0.6, palette="water")
    _save_index_png(fai, clear_valid, fai_path, -0.05, 0.25, palette="ndvi")
    _save_water_mask_png(water_mask, water_mask_path)
    _save_candidate_mask_png(accepted_mask, water_mask, mask_path)

    def _safe_mean(arr: np.ndarray, mask: np.ndarray) -> float | None:
        if not np.any(mask):
            return None
        v = float(np.nanmean(arr[mask]))
        return round(v, 4) if np.isfinite(v) else None

    return {
        "aoi_area_ha": aoi_area_ha,
        "water_area_ha": water_area_ha,
        "vegetation_area_ha": vegetation_area_ha,
        "candidate_hyacinth_area_ha": candidate_area_ha,
        "patch_count": len(patches),
        "mean_ndvi": _safe_mean(ndvi, clear_valid),
        "mean_ndwi": _safe_mean(ndwi, clear_valid),
        "mean_mndwi": _safe_mean(mndwi, clear_valid),
        "mean_fai": _safe_mean(fai, clear_valid),
        "cloud_masked_fraction": round(float(1.0 - (np.sum(clear_valid) / max(np.sum(valid), 1))), 4),
        "bounds_wgs84": bundle.bounds_wgs84,
        "overlay_paths": {
            "true_color": tc_path.name,
            "false_color": fc_path.name,
            "vegetation_composite": veg_comp_path.name,
            "ndvi": ndvi_path.name,
            "ndwi": ndwi_path.name,
            "fai": fai_path.name,
            "water_mask": water_mask_path.name,
            "candidate_mask": mask_path.name,
            "bounds_wgs84": bundle.bounds_wgs84,
        },
        "patches": patches,
    }

