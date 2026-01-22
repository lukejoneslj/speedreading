/**
 * Text Processing Utilities for RSVP Speed Reading
 * Handles word parsing, ORP calculation, and section detection
 */

export interface Word {
  text: string;
  orp: number; // Optimal Recognition Point (index of focal letter)
  isHeader: boolean;
  isPunctuation: boolean;
}

export interface Section {
  title: string;
  startIndex: number;
}

/**
 * Calculate the Optimal Recognition Point (ORP) for a word
 * ORP is typically at ~35-40% of the word length
 */
export function calculateORP(word: string): number {
  const length = word.length;
  
  if (length === 1) return 0;
  if (length === 2) return 0;
  if (length === 3) return 1;
  if (length === 4) return 1;
  
  // For longer words, use 35% position
  return Math.floor(length * 0.35);
}

/**
 * Check if a line is likely a header
 */
export function isHeader(line: string): boolean {
  const trimmed = line.trim();
  
  // Empty lines are not headers
  if (!trimmed) return false;
  
  // Check for markdown headers
  if (/^#{1,6}\s/.test(trimmed)) return true;
  
  // Check for all caps (common header style)
  if (trimmed.length > 3 && trimmed === trimmed.toUpperCase()) return true;
  
  // Check for numbered headers (e.g., "1. Introduction", "Chapter 1")
  if (/^(Chapter|\d+\.)\s/i.test(trimmed)) return true;
  
  return false;
}

/**
 * Parse text into an array of words with ORP data
 */
export function parseText(text: string): Word[] {
  if (!text) return [];
  
  const lines = text.split(/\n+/);
  const words: Word[] = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    const isHeaderLine = isHeader(trimmed);
    
    // Split line into words, preserving punctuation
    const tokens = trimmed.split(/\s+/);
    
    for (const token of tokens) {
      if (!token) continue;
      
      // Handle punctuation-only tokens
      if (/^[^\w]+$/.test(token)) {
        words.push({
          text: token,
          orp: 0,
          isHeader: false,
          isPunctuation: true,
        });
        continue;
      }
      
      words.push({
        text: token,
        orp: calculateORP(token),
        isHeader: isHeaderLine,
        isPunctuation: false,
      });
    }
  }
  
  return words;
}

/**
 * Extract sections from parsed text (for chapter/section navigation)
 */
export function extractSections(text: string): Section[] {
  const lines = text.split(/\n+/);
  const sections: Section[] = [];
  let wordCount = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;
    
    if (isHeader(trimmed)) {
      // Clean up markdown headers
      const title = trimmed.replace(/^#{1,6}\s*/, '').trim();
      sections.push({
        title,
        startIndex: wordCount,
      });
    }
    
    // Count words in this line
    const tokens = trimmed.split(/\s+/);
    wordCount += tokens.filter(t => t && !/^[^\w]+$/.test(t)).length;
  }
  
  return sections;
}

/**
 * Calculate reading time based on WPM
 */
export function calculateReadingTime(wordCount: number, wpm: number): number {
  return Math.ceil((wordCount / wpm) * 60); // Returns seconds
}

/**
 * Format seconds into mm:ss
 */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Clean text by removing excessive whitespace and normalizing
 */
export function cleanText(text: string): string {
  return text
    .replace(/\r\n/g, '\n') // Normalize line endings
    .replace(/\t/g, ' ') // Replace tabs with spaces
    .replace(/ +/g, ' ') // Collapse multiple spaces
    .replace(/\n{3,}/g, '\n\n') // Collapse excessive newlines
    .trim();
}
