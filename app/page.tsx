"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { Upload, Zap, BookOpen, FileText } from "lucide-react";
import { parseFile, getAcceptString, getSupportedExtensions } from "@/lib/file-parsers";
import { cleanText } from "@/lib/text-processor";

export default function HomePage() {
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleTextSubmit = () => {
    if (!text.trim()) {
      setError("Please enter some text to read");
      return;
    }

    const cleanedText = cleanText(text);
    localStorage.setItem("speedread-text", cleanedText);
    router.push("/reader");
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError("");

    try {
      const extractedText = await parseFile(file);
      const cleanedText = cleanText(extractedText);
      
      if (!cleanedText) {
        throw new Error("No text could be extracted from the file");
      }

      localStorage.setItem("speedread-text", cleanedText);
      router.push("/reader");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process file");
    } finally {
      setIsLoading(false);
    }
  };

  const supportedExtensions = getSupportedExtensions();

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-secondary/20 pointer-events-none" />
      
      {/* Geometric pattern overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `repeating-linear-gradient(
            45deg,
            hsl(var(--primary)) 0px,
            hsl(var(--primary)) 1px,
            transparent 1px,
            transparent 20px
          )`
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col">
        {/* Header */}
        <header className="w-full p-6 md:p-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3"
          >
            <Zap className="w-8 h-8 text-primary" />
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Speed<span className="text-primary">Read</span>
            </h1>
          </motion.div>
        </header>

        {/* Main content */}
        <main className="flex-1 flex items-center justify-center px-4 py-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="w-full max-w-2xl space-y-8"
          >
            {/* Hero section */}
            <div className="text-center space-y-4 mb-12">
              <h2 className="text-4xl md:text-6xl font-bold leading-tight">
                Read at the
                <br />
                <span className="text-primary">Speed of Thought</span>
              </h2>
              <p className="text-lg md:text-xl text-muted-foreground max-w-lg mx-auto">
                Experience RSVP speed reading with optimal recognition point technology.
                Train your brain to read faster.
              </p>
            </div>

            {/* Text input */}
            <div className="space-y-4">
              <div className="relative">
                <Textarea
                  placeholder="Paste your text here to start speed reading..."
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    setError("");
                  }}
                  className="min-h-[200px] resize-none text-base border-primary/20 focus:border-primary bg-secondary/30 backdrop-blur-sm"
                />
                <BookOpen className="absolute top-3 right-3 w-5 h-5 text-muted-foreground/40" />
              </div>
              
              <Button
                onClick={handleTextSubmit}
                disabled={!text.trim() || isLoading}
                className="w-full h-12 text-lg font-semibold"
                size="lg"
              >
                <Zap className="w-5 h-5 mr-2" />
                Start Reading
              </Button>
            </div>

            {/* Divider */}
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border/50" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-4 text-sm text-muted-foreground bg-background">
                  or upload a file
                </span>
              </div>
            </div>

            {/* File upload */}
            <div className="space-y-4">
              <div className="relative">
                <Input
                  type="file"
                  accept={getAcceptString()}
                  onChange={handleFileUpload}
                  disabled={isLoading}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload">
                  <Button
                    variant="outline"
                    className="w-full h-12 cursor-pointer border-primary/20 hover:border-primary/40 hover:bg-primary/5"
                    size="lg"
                    disabled={isLoading}
                    asChild
                  >
                    <span>
                      {isLoading ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-5 h-5 mr-2 border-2 border-primary border-t-transparent rounded-full"
                          />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Upload className="w-5 h-5 mr-2" />
                          Upload Document
                        </>
                      )}
                    </span>
                  </Button>
                </label>
              </div>

              <div className="flex flex-wrap gap-2 justify-center">
                {supportedExtensions.map((ext) => (
                  <span
                    key={ext}
                    className="px-3 py-1 text-xs font-mono bg-secondary/50 text-muted-foreground rounded-full border border-border/30"
                  >
                    .{ext}
                  </span>
                ))}
              </div>
            </div>

            {/* Error message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm"
              >
                {error}
              </motion.div>
            )}
          </motion.div>
        </main>

        {/* Footer */}
        <footer className="w-full p-6 text-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground"
          >
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>Multiple formats supported</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              <span>200-1000+ WPM</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span>ORP Technology</span>
            </div>
          </motion.div>
        </footer>
      </div>
    </div>
  );
}
