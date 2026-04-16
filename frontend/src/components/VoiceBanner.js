import React, { useState, useEffect } from 'react';
import { Phone, X, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function VoiceBanner() {
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem('pulse_voice_banner_dismissed');
    if (saved) setDismissed(true);
  }, []);

  const handleDismiss = (e) => {
    e.stopPropagation();
    setDismissed(true);
    localStorage.setItem('pulse_voice_banner_dismissed', 'true');
  };

  if (dismissed) return null;

  return (
    <div
      className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-teal-600 to-teal-500 dark:from-teal-700 dark:to-teal-600 text-white cursor-pointer group"
      onClick={() => navigate('/voice-campaigns')}
      data-testid="voice-banner"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
          <Phone className="h-3.5 w-3.5" />
        </div>
        <p className="text-xs font-medium truncate">
          <span className="font-bold">New: Voice OS</span>
          <span className="hidden sm:inline text-white/90"> — Aria AI calls your leads automatically. Launch a campaign in 60 seconds.</span>
        </p>
        <span className="hidden sm:flex items-center gap-1 text-xs font-semibold text-white/90 group-hover:text-white transition-colors flex-shrink-0">
          Try it <ArrowRight className="h-3 w-3" />
        </span>
      </div>
      <button
        onClick={handleDismiss}
        className="ml-3 flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
        aria-label="Dismiss"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
