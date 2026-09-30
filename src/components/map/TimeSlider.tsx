import { useState } from 'react';
import { Play, Pause, FastForward, Rewind } from 'lucide-react';

const months = ['Jan 26', 'Feb 26', 'Mar 26', 'Apr 26', 'May 26', 'Jun 26'];

export default function TimeSlider() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(4); // May 26

  const togglePlay = () => setIsPlaying(!isPlaying);

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[400] glass-panel rounded-xl p-3 shadow-lg w-[400px]">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1 text-primary">
          <button className="p-1 hover:bg-white/50 rounded transition-colors"><Rewind className="w-4 h-4" /></button>
          <button onClick={togglePlay} className="p-1.5 hover:bg-white/50 rounded-full transition-colors bg-white shadow-sm border border-border">
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
          </button>
          <button className="p-1 hover:bg-white/50 rounded transition-colors"><FastForward className="w-4 h-4" /></button>
        </div>
        
        <div className="flex-1 relative">
          <input 
            type="range" 
            min="0" 
            max={months.length - 1} 
            value={currentIndex}
            onChange={(e) => setCurrentIndex(parseInt(e.target.value))}
            className="w-full h-1.5 bg-border rounded-lg appearance-none cursor-pointer accent-primary"
          />
          <div className="flex justify-between text-[10px] text-secondary-text mt-1 font-medium px-1">
            {months.map((month, idx) => (
              <span key={month} className={idx === currentIndex ? 'text-primary font-bold' : ''}>
                {month}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
