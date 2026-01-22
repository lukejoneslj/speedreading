"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { RSVPReader } from "@/components/rsvp-reader";
import { SettingsDrawer } from "@/components/settings-drawer";
import { ProgressScrubber } from "@/components/progress-scrubber";
import { parseText, extractSections, type Word, type Section } from "@/lib/text-processor";
import { Play, Pause, RotateCcw, ArrowLeft, List, Plus, Minus } from "lucide-react";
import { motion } from "framer-motion";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

export default function ReaderPage() {
  const [text, setText] = useState("");
  const [words, setWords] = useState<Word[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wpm, setWpm] = useState(400);
  const router = useRouter();

  // Load text from localStorage
  useEffect(() => {
    const savedText = localStorage.getItem("speedread-text");
    if (!savedText) {
      router.push("/");
      return;
    }

    setText(savedText);
    const parsedWords = parseText(savedText);
    setWords(parsedWords);
    
    const extractedSections = extractSections(savedText);
    setSections(extractedSections);
  }, [router]);

  const handlePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const handleReset = useCallback(() => {
    setCurrentIndex(0);
    setIsPlaying(false);
  }, []);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => Math.min(prev + 1, words.length - 1));
  }, [words.length]);

  const handlePrevious = useCallback(() => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const handleSeek = useCallback((index: number) => {
    setCurrentIndex(index);
  }, []);

  const handleComplete = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleSectionJump = useCallback((startIndex: number) => {
    setCurrentIndex(startIndex);
    setIsPlaying(false);
  }, []);

  const handleWpmChange = useCallback((newWpm: number) => {
    setWpm(newWpm);
  }, []);

  const handleWpmIncrease = useCallback(() => {
    setWpm((prev) => Math.min(prev + 20, 1000));
  }, []);

  const handleWpmDecrease = useCallback(() => {
    setWpm((prev) => Math.max(prev - 20, 200));
  }, []);

  const handleBack = useCallback(() => {
    setIsPlaying(false);
    router.push("/");
  }, [router]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key) {
        case " ":
        case "k":
          e.preventDefault();
          setIsPlaying((prev) => !prev);
          break;
        case "r":
          e.preventDefault();
          handleReset();
          break;
        case "ArrowLeft":
          e.preventDefault();
          handlePrevious();
          break;
        case "ArrowRight":
          e.preventDefault();
          handleNext();
          break;
        case "Escape":
          e.preventDefault();
          setIsPlaying(false);
          break;
        case "+":
        case "=":
          e.preventDefault();
          handleWpmIncrease();
          break;
        case "-":
        case "_":
          e.preventDefault();
          handleWpmDecrease();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [handleReset, handlePrevious, handleNext, handleWpmIncrease, handleWpmDecrease]);

  if (!text || words.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 mx-auto border-4 border-primary border-t-transparent rounded-full"
          />
          <p className="text-muted-foreground">Loading text...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="w-full border-b border-border/50 backdrop-blur-sm bg-background/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </Button>

          <div className="flex items-center gap-2">
            {sections.length > 0 && (
              <Drawer>
                <DrawerTrigger asChild>
                  <Button variant="outline" size="icon">
                    <List className="h-5 w-5" />
                  </Button>
                </DrawerTrigger>
                <DrawerContent>
                  <div className="mx-auto w-full max-w-sm">
                    <DrawerHeader>
                      <DrawerTitle>Sections</DrawerTitle>
                      <DrawerDescription>
                        Jump to a specific section
                      </DrawerDescription>
                    </DrawerHeader>
                    <div className="p-4 space-y-2 max-h-[60vh] overflow-y-auto">
                      {sections.map((section, index) => (
                        <DrawerClose key={index} asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left h-auto py-3"
                            onClick={() => handleSectionJump(section.startIndex)}
                          >
                            <div className="flex flex-col items-start">
                              <span className="font-semibold">{section.title}</span>
                              <span className="text-xs text-muted-foreground">
                                Word {section.startIndex + 1}
                              </span>
                            </div>
                          </Button>
                        </DrawerClose>
                      ))}
                    </div>
                  </div>
                </DrawerContent>
              </Drawer>
            )}
            
            <SettingsDrawer wpm={wpm} onWpmChange={handleWpmChange} />
          </div>
        </div>
      </header>

      {/* Main reader */}
      <main className="flex-1 flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="w-full max-w-4xl">
            <RSVPReader
              words={words}
              wpm={wpm}
              isPlaying={isPlaying}
              currentIndex={currentIndex}
              onIndexChange={setCurrentIndex}
              onComplete={handleComplete}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="w-full border-t border-border/50 bg-background/80 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-6 space-y-6">
            {/* Progress scrubber */}
            <ProgressScrubber
              currentIndex={currentIndex}
              totalWords={words.length}
              wpm={wpm}
              onSeek={handleSeek}
            />

            {/* Control buttons */}
            <div className="flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={handleReset}
                disabled={currentIndex === 0}
                className="h-12 w-12"
              >
                <RotateCcw className="w-5 h-5" />
              </Button>

              <Button
                size="lg"
                onClick={handlePlayPause}
                disabled={currentIndex >= words.length}
                className="h-14 px-8 text-lg font-semibold"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-6 h-6 mr-2" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-6 h-6 mr-2" />
                    Play
                  </>
                )}
              </Button>

              <div className="hidden sm:flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleWpmDecrease}
                  disabled={wpm <= 200}
                  className="h-10 w-10"
                  title="Decrease speed (-20 WPM)"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <div className="px-3 py-2 bg-secondary/50 rounded-md min-w-[80px] text-center">
                  <div className="text-xs text-muted-foreground">WPM</div>
                  <div className="text-lg font-bold font-mono text-primary">{wpm}</div>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleWpmIncrease}
                  disabled={wpm >= 1000}
                  className="h-10 w-10"
                  title="Increase speed (+20 WPM)"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Keyboard shortcuts hint */}
            <div className="text-center text-xs text-muted-foreground font-mono">
              <span className="hidden md:inline">
                Space: Play/Pause • +/-: Adjust Speed • R: Reset • ← →: Navigate • Esc: Stop
              </span>
              <span className="hidden sm:inline md:hidden">
                Space: Play/Pause • +/-: Speed • R: Reset
              </span>
              <span className="sm:hidden">
                Space: Play/Pause • +/-: Speed
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
