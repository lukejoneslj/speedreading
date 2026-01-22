/**
 * File Parser Utilities
 * Client-side parsers for different file types
 */

/**
 * Parse plain text or markdown file
 */
export async function parseTextFile(file: File): Promise<string> {
  return await file.text();
}

/**
 * Parse EPUB file (client-side)
 */
export async function parseEpubFile(file: File): Promise<string> {
  try {
    const ePub = (await import('epubjs')).default;
    
    const arrayBuffer = await file.arrayBuffer();
    const book = ePub(arrayBuffer);
    
    await book.ready;
    
    // Get spine items (chapters)
    const spine = book.spine;
    let fullText = '';
    
    // Extract text from each chapter
    // @ts-expect-error - epubjs types are incomplete
    for (const item of spine.spineItems) {
      try {
        await item.load(book.load.bind(book));
        const doc = item.document;
        if (doc && doc.body) {
          const text = doc.body.textContent || '';
          fullText += text + '\n\n';
        }
        item.unload();
      } catch (e) {
        console.error('Error loading spine item:', e);
      }
    }
    
    return fullText.trim();
  } catch (error) {
    console.error('Error parsing EPUB:', error);
    throw new Error('Failed to parse EPUB file');
  }
}

/**
 * Send file to server for PDF parsing
 */
export async function parsePdfFile(file: File): Promise<string> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch('/api/parse-pdf', {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error('Failed to parse PDF');
    }
    
    const data = await response.json();
    return data.text;
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to parse PDF file');
  }
}

/**
 * Send file to server for DOCX parsing
 */
export async function parseDocxFile(file: File): Promise<string> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch('/api/parse-docx', {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error('Failed to parse DOCX');
    }
    
    const data = await response.json();
    return data.text;
  } catch (error) {
    console.error('Error parsing DOCX:', error);
    throw new Error('Failed to parse DOCX file');
  }
}

/**
 * Parse any supported file type
 */
export async function parseFile(file: File): Promise<string> {
  const extension = file.name.split('.').pop()?.toLowerCase();
  
  switch (extension) {
    case 'txt':
    case 'md':
    case 'markdown':
      return await parseTextFile(file);
    
    case 'pdf':
      return await parsePdfFile(file);
    
    case 'docx':
    case 'doc':
      return await parseDocxFile(file);
    
    case 'epub':
      return await parseEpubFile(file);
    
    default:
      throw new Error(`Unsupported file type: ${extension}`);
  }
}

/**
 * Get supported file extensions
 */
export function getSupportedExtensions(): string[] {
  return ['txt', 'md', 'markdown', 'pdf', 'docx', 'doc', 'epub'];
}

/**
 * Get accept attribute for file input
 */
export function getAcceptString(): string {
  return '.txt,.md,.markdown,.pdf,.docx,.doc,.epub,text/plain,text/markdown,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/epub+zip';
}
