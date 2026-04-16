import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

export default function AnalysisProgressBar({ label = 'Analyzing...', messages }) {
  const [currentMsg, setCurrentMsg] = useState(0);
  const defaultMessages = [
    'Processing your input...',
    'Analyzing patterns...',
    'Generating insights...',
    'Structuring results...',
    'Almost there...',
  ];
  const msgs = messages || defaultMessages;

  useEffect(() => {
    if (msgs.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentMsg(prev => (prev + 1) % msgs.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [msgs.length]);

  return (
    <div className="w-full py-8 px-4 flex flex-col items-center gap-4">
      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
        <div className="w-4 h-4 rounded-full bg-primary animate-ping" />
      </div>
      <div className="w-full max-w-sm">
        <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
          <div
            className="h-full bg-primary rounded-full progress-animate"
            style={{ width: '75%', transition: 'width 0.5s ease' }}
          />
        </div>
      </div>
      <p className="text-sm text-muted-foreground text-center min-h-[20px] transition-all duration-500">
        {msgs[currentMsg]}
      </p>
    </div>
  );
}
