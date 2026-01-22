"use client";

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Settings } from "lucide-react";
import { useState } from "react";

interface SettingsDrawerProps {
  wpm: number;
  onWpmChange: (wpm: number) => void;
}

export function SettingsDrawer({ wpm, onWpmChange }: SettingsDrawerProps) {
  const [localWpm, setLocalWpm] = useState(wpm);

  const handleWpmChange = (values: number[]) => {
    setLocalWpm(values[0]);
    onWpmChange(values[0]);
  };

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Settings className="h-5 w-5" />
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle className="text-2xl font-bold text-primary">
              Reading Settings
            </DrawerTitle>
            <DrawerDescription>
              Adjust your reading speed and preferences
            </DrawerDescription>
          </DrawerHeader>
          
          <div className="p-4 pb-0 space-y-6">
            {/* WPM Slider */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">
                  Words Per Minute
                </label>
                <span className="text-2xl font-bold text-primary font-mono">
                  {localWpm}
                </span>
              </div>
              
              <Slider
                value={[localWpm]}
                onValueChange={handleWpmChange}
                min={200}
                max={1000}
                step={50}
                className="w-full"
              />
              
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>200 WPM</span>
                <span className="text-muted-foreground/60">Slow</span>
                <span className="text-muted-foreground/60">Average</span>
                <span className="text-muted-foreground/60">Fast</span>
                <span>1000 WPM</span>
              </div>
            </div>

            {/* Speed Presets */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Quick Presets</label>
              <div className="grid grid-cols-4 gap-2">
                {[250, 400, 600, 800].map((preset) => (
                  <Button
                    key={preset}
                    variant={localWpm === preset ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleWpmChange([preset])}
                    className="font-mono"
                  >
                    {preset}
                  </Button>
                ))}
              </div>
            </div>

            {/* Reading Level Indicator */}
            <div className="rounded-lg border border-border/50 p-4 bg-secondary/20">
              <div className="text-sm space-y-1">
                <div className="font-medium text-foreground">
                  {localWpm < 300 && "Comfortable Reading"}
                  {localWpm >= 300 && localWpm < 500 && "Average Speed"}
                  {localWpm >= 500 && localWpm < 700 && "Fast Reading"}
                  {localWpm >= 700 && "Speed Reading Pro"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {localWpm < 300 && "Perfect for learning and comprehension"}
                  {localWpm >= 300 && localWpm < 500 && "Typical reading pace"}
                  {localWpm >= 500 && localWpm < 700 && "Rapid reading mode"}
                  {localWpm >= 700 && "Expert level speed reading"}
                </div>
              </div>
            </div>
          </div>

          <DrawerFooter>
            <DrawerClose asChild>
              <Button variant="outline">Close</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
