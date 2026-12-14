from typing import Any, Dict, List
import pyproj
from shapely.geometry import shape, mapping
from shapely.ops import unary_union, transform as shapely_transform


def _utm_area_ha(geom) -> float:
    if geom is None or geom.is_empty:
        return 0.0
    centroid = geom.centroid
    utm_zone = int((centroid.x + 180) / 6) + 1
    epsg = 32600 + utm_zone if centroid.y >= 0 else 32700 + utm_zone
    tf = pyproj.Transformer.from_crs("EPSG:4326", f"EPSG:{epsg}", always_xy=True).transform
    proj = shapely_transform(tf, geom)
    return round(float(proj.area / 10000.0), 4)


def compute_change_analysis(
    baseline_patches: List[Dict[str, Any]],
    target_patches: List[Dict[str, Any]],
    baseline_meta: Dict[str, Any],
    target_meta: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Spatially compares candidate hyacinth polygons between two detection runs
    to classify New, Disappeared, and Persistent patches and compute net area change.
    """
    base_geoms = [shape(p["geometry"]).buffer(0) for p in baseline_patches if p.get("geometry")]
    targ_geoms = [shape(p["geometry"]).buffer(0) for p in target_patches if p.get("geometry")]

    base_union = unary_union(base_geoms) if base_geoms else None
    targ_union = unary_union(targ_geoms) if targ_geoms else None

    baseline_area_ha = round(sum(float(p.get("area_ha", 0.0)) for p in baseline_patches), 4)
    target_area_ha = round(sum(float(p.get("area_ha", 0.0)) for p in target_patches), 4)
    area_diff_ha = round(target_area_ha - baseline_area_ha, 4)
    percent_change = (
        round((area_diff_ha / baseline_area_ha) * 100.0, 2) if baseline_area_ha > 0 else None
    )

    persistent_geom = base_union.intersection(targ_union) if (base_union and targ_union) else None
    new_geom = targ_union.difference(base_union) if (targ_union and base_union) else targ_union
    disappeared_geom = base_union.difference(targ_union) if (base_union and targ_union) else base_union

    new_area_ha = _utm_area_ha(new_geom)
    disappeared_area_ha = _utm_area_ha(disappeared_geom)
    persistent_area_ha = _utm_area_ha(persistent_geom)

    # Patch-level classification including expanded/reduced overlapping patches
    new_count = 0
    persistent_targ_count = 0
    expanded_count = 0
    reduced_count = 0
    disappeared_count = 0
    features: List[Dict[str, Any]] = []

    for p in target_patches:
        g = shape(p["geometry"]).buffer(0)
        overlapping_base = [
            bp for bp in baseline_patches
            if shape(bp["geometry"]).buffer(0).intersects(g)
            and shape(bp["geometry"]).buffer(0).intersection(g).area > 1e-10
        ]
        if not overlapping_base:
            cls = "new"
            new_count += 1
        else:
            persistent_targ_count += 1
            base_overlap_area = sum(float(bp.get("area_ha", 0.0)) for bp in overlapping_base)
            targ_area = float(p.get("area_ha", 0.0))
            if base_overlap_area > 0 and targ_area > base_overlap_area * 1.15:
                cls = "expanded"
                expanded_count += 1
            elif base_overlap_area > 0 and targ_area < base_overlap_area * 0.85:
                cls = "reduced"
                reduced_count += 1
            else:
                cls = "persistent"
        features.append(
            {
                "type": "Feature",
                "properties": {
                    "change_class": cls,
                    "patch_code": p.get("patch_code"),
                    "area_ha": p.get("area_ha"),
                    "validation_status": p.get("validation_status", "unvalidated_candidate"),
                    "run_date": target_meta.get("acquisition_date"),
                    "algorithm_version": target_meta.get("algorithm_version"),
                },
                "geometry": p["geometry"],
            }
        )

    for p in baseline_patches:
        g = shape(p["geometry"]).buffer(0)
        intersects_targ = bool(targ_union and g.intersects(targ_union) and g.intersection(targ_union).area > 1e-10)
        if not intersects_targ:
            disappeared_count += 1
            features.append(
                {
                    "type": "Feature",
                    "properties": {
                        "change_class": "disappeared",
                        "patch_code": p.get("patch_code"),
                        "area_ha": p.get("area_ha"),
                        "validation_status": p.get("validation_status", "unvalidated_candidate"),
                        "run_date": baseline_meta.get("acquisition_date"),
                        "algorithm_version": baseline_meta.get("algorithm_version"),
                    },
                    "geometry": p["geometry"],
                }
            )

    return {
        "baseline_area_ha": baseline_area_ha,
        "target_area_ha": target_area_ha,
        "area_diff_ha": area_diff_ha,
        "percent_change": percent_change,
        "new_patches_count": new_count,
        "disappeared_patches_count": disappeared_count,
        "persistent_patches_count": persistent_targ_count,
        "expanded_patches_count": expanded_count,
        "reduced_patches_count": reduced_count,
        "new_area_ha": new_area_ha,
        "disappeared_area_ha": disappeared_area_ha,
        "persistent_area_ha": persistent_area_ha,
        "diff_geojson": {
            "type": "FeatureCollection",
            "properties": {
                "baseline": baseline_meta,
                "target": target_meta,
            },
            "features": features,
        },
    }

