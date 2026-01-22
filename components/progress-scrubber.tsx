"use client";

import { Slider } from "@/components/ui/slider";
import { formatTime } from "@/lib/text-processor";
import { useEffect, useState } from "react";

interface ProgressScrubberProps {
  currentIndex: number;
  totalWords: number;
  wpm: number;
  onSeek: (index: number) => void;
  className?: string;
}

export function ProgressScrubber({
  currentIndex,
  totalWords,
  wpm,
  onSeek,
  className = "",
}: ProgressScrubberProps) {
  const [localIndex, setLocalIndex] = useState(currentIndex);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isDragging) {
      setLocalIndex(currentIndex);
    }
  }, [currentIndex, isDragging]);

  const handleValueChange = (values: number[]) => {
    setLocalIndex(values[0]);
    setIsDragging(true);
  };

  const handleValueCommit = (values: number[]) => {
    setIsDragging(false);
    onSeek(values[0]);
  };

  // Calculate time
  const wordsRemaining = totalWords - currentIndex;
  const secondsRemaining = Math.ceil((wordsRemaining / wpm) * 60);
  const totalSeconds = Math.ceil((totalWords / wpm) * 60);
  const currentSeconds = totalSeconds - secondsRemaining;

  // Calculate percentage
  const percentage = totalWords > 0 
    ? Math.round((currentIndex / totalWords) * 100) 
    : 0;

  return (
    <div className={`w-full space-y-3 ${className}`}>
      <Slider
        value={[isDragging ? localIndex : currentIndex]}
        onValueChange={handleValueChange}
        onValueCommit={handleValueCommit}
        min={0}
        max={Math.max(0, totalWords - 1)}
        step={1}
        className="w-full"
      />
      
      <div className="flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">Progress:</span>
          <span className="text-primary font-bold">{percentage}%</span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">Time:</span>
          <span className="text-primary font-bold">
            {formatTime(currentSeconds)}
          </span>
          <span className="text-muted-foreground/60">/</span>
          <span className="text-muted-foreground">
            {formatTime(totalSeconds)}
          </span>
        </div>
      </div>
    </div>
  );
}
