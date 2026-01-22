"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { Word } from "@/lib/text-processor";

interface RSVPReaderProps {
  words: Word[];
  wpm: number;
  isPlaying: boolean;
  currentIndex: number;
  onIndexChange: (index: number) => void;
  onComplete?: () => void;
}

export function RSVPReader({
  words,
  wpm,
  isPlaying,
  currentIndex,
  onIndexChange,
  onComplete,
}: RSVPReaderProps) {
  const [displayWord, setDisplayWord] = useState<Word | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate interval based on WPM
  const interval = (60 / wpm) * 1000; // milliseconds per word

  // Update display word when index changes
  useEffect(() => {
    if (words.length > 0 && currentIndex < words.length) {
      setDisplayWord(words[currentIndex]);
    } else if (currentIndex >= words.length && onComplete) {
      onComplete();
    }
  }, [currentIndex, words, onComplete]);

  // Handle play/pause
  useEffect(() => {
    if (isPlaying && currentIndex < words.length) {
      intervalRef.current = setInterval(() => {
        onIndexChange(currentIndex + 1);
      }, interval);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, currentIndex, interval, words.length, onIndexChange]);

  if (!displayWord) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground text-lg">
          {words.length === 0 ? "No text loaded" : "Loading..."}
        </p>
      </div>
    );
  }

  // Split word into three parts: before ORP, ORP letter, after ORP
  const beforeORP = displayWord.text.slice(0, displayWord.orp);
  const orpLetter = displayWord.text[displayWord.orp] || "";
  const afterORP = displayWord.text.slice(displayWord.orp + 1);

  // Calculate font size based on word length and screen size
  const getFontSize = () => {
    const baseSize = 48;
    const length = displayWord.text.length;
    
    if (length > 15) return `${baseSize * 0.7}px`;
    if (length > 10) return `${baseSize * 0.85}px`;
    return `${baseSize}px`;
  };

  return (
    <div className="relative flex items-center justify-center w-full h-full min-h-[400px] md:min-h-[500px]">
      {/* Static guides */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {/* Horizontal guides */}
        <div className="absolute left-0 right-0 h-px bg-primary/20" style={{ top: "45%" }} />
        <div className="absolute left-0 right-0 h-px bg-primary/20" style={{ top: "55%" }} />
        
        {/* Vertical anchor notch */}
        <div className="absolute top-0 bottom-0 flex flex-col items-center justify-between">
          <div className="w-px h-8 bg-primary/40" />
          <div className="w-px h-8 bg-primary/40" />
        </div>
      </div>

      {/* Word display with animation */}
      <div className="relative z-10 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.05 }}
            className="flex items-center justify-center"
            style={{
              fontSize: getFontSize(),
              fontWeight: displayWord.isHeader ? 700 : 500,
            }}
          >
            {/* Position word so ORP is centered */}
            <div className="flex items-center justify-center relative">
              <span className="text-foreground select-none">
                {beforeORP}
              </span>
              <span 
                className="text-[hsl(var(--focal))] select-none font-bold"
                style={{ fontWeight: 700 }}
              >
                {orpLetter}
              </span>
              <span className="text-foreground select-none">
                {afterORP}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Word counter overlay */}
      <div className="absolute bottom-4 left-4 text-sm text-muted-foreground font-mono">
        <span className="text-primary">{currentIndex + 1}</span>
        <span className="mx-1">/</span>
        <span>{words.length}</span>
      </div>

      {/* WPM indicator */}
      <div className="absolute bottom-4 right-4 text-sm text-muted-foreground font-mono">
        <span className="text-primary">{wpm}</span>
        <span className="ml-1">WPM</span>
      </div>
    </div>
  );
}
