import React, { useEffect, useState } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

interface TimerProps {
  durationMinutes: number;
  onTimeExpired: () => void;
}

export const Timer: React.FC<TimerProps> = ({ durationMinutes, onTimeExpired }) => {
  const totalSeconds = durationMinutes * 60;
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);

  useEffect(() => {
    if (remainingSeconds <= 0) {
      onTimeExpired();
      return;
    }

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [remainingSeconds, onTimeExpired]);

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const progressPercent = Math.max(0, (remainingSeconds / totalSeconds) * 100);
  const isUrgent = remainingSeconds <= 180; // 3 mins or less

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2 shadow-xl">
      <div className="flex items-center justify-between text-xs font-bold">
        <div className="flex items-center gap-2 text-slate-300">
          <Clock className={`w-4 h-4 ${isUrgent ? 'text-rose-400 animate-bounce' : 'text-blue-400'}`} />
          <span>Interview Time Remaining</span>
        </div>
        <span className={`font-mono text-sm font-extrabold ${isUrgent ? 'text-rose-400' : 'text-white'}`}>
          {mins < 10 ? `0${mins}` : mins}:{secs < 10 ? `0${secs}` : secs}
        </span>
      </div>

      {/* Animated Progress Bar */}
      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
        <div
          className={`h-full transition-all duration-1000 ${
            isUrgent ? 'bg-rose-500' : 'bg-gradient-to-r from-blue-500 to-indigo-500'
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {isUrgent && (
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-400">
          <AlertTriangle className="w-3 h-3" />
          <span>Less than 3 minutes remaining! Wrap up your answers.</span>
        </div>
      )}
    </div>
  );
};
