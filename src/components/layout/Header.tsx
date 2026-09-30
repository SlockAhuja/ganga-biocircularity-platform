import { MapPin, Clock, Menu } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Header() {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      }));
    };
    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-16 bg-card border-b border-border flex items-center justify-between px-4 lg:px-8 sticky top-0 z-20">
      <div className="flex items-center gap-4">
        <button className="md:hidden p-2 text-secondary-text hover:bg-gray-100 rounded-lg">
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:block">
          <h2 className="text-lg font-semibold text-main-text leading-none">Intelligence Platform</h2>
          <p className="text-xs text-secondary-text mt-1">Satellite-Based Monitoring & Resource Recovery</p>
        </div>
      </div>

      <div className="flex items-center gap-4 lg:gap-6">
        <div className="hidden sm:flex items-center gap-2 text-sm text-secondary-text bg-gray-50 px-3 py-1.5 rounded-full border border-border">
          <MapPin className="w-4 h-4 text-primary" />
          <span>Prayagraj, Uttar Pradesh</span>
        </div>
        
        <div className="hidden lg:flex items-center gap-2 text-sm text-secondary-text">
          <Clock className="w-4 h-4" />
          <span>{time}</span>
        </div>

        <div className="flex items-center gap-2 bg-light-blue text-blue px-3 py-1.5 rounded-full border border-blue/20">
          <div className="w-2 h-2 rounded-full bg-blue animate-pulse"></div>
          <span className="text-xs font-semibold uppercase tracking-wider">Demo Mode</span>
        </div>
      </div>
    </header>
  );
}
