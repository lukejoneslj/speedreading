/**
 * File Parser Utilities
 * Client-side parsers for different file types
 */

/**
 * Parse plain text or markdown file
 */
export async function parseTextFile(file: File): Promise<string> {
  try {
    const text = await file.text();
    console.log(`Parsed text file: ${text.length} characters`);
    return text;
  } catch (error) {
    console.error('Error parsing text file:', error);
    throw new Error(`Failed to parse text file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Parse EPUB file (client-side)
 */
export async function parseEpubFile(file: File): Promise<string> {
  try {
    console.log('Starting EPUB parsing...');
    const ePub = (await import('epubjs')).default;
    
    const arrayBuffer = await file.arrayBuffer();
    const book = ePub(arrayBuffer);
    
    await book.ready;
    console.log('EPUB book loaded');
    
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
    
    console.log(`Extracted ${fullText.length} characters from EPUB`);
    return fullText.trim();
  } catch (error) {
    console.error('Error parsing EPUB:', error);
    throw new Error(`Failed to parse EPUB file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Parse PDF file (client-side using pdfjs-dist)
 */
export async function parsePdfFile(file: File): Promise<string> {
  try {
    // Use the legacy build which doesn't have node dependencies
    const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
    
    // Use jsDelivr CDN for reliable access to the worker file
    const workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/legacy/build/pdf.worker.min.mjs`;
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;
    
    console.log('Loading PDF with worker:', workerSrc);
    
    // Convert file to array buffer
    const arrayBuffer = await file.arrayBuffer();
    
    // Load PDF document
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    console.log(`PDF loaded successfully. Pages: ${pdf.numPages}`);
    
    let fullText = '';
    
    // Extract text from each page
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ');
      fullText += pageText + '\n\n';
    }
    
    console.log(`Extracted ${fullText.length} characters from PDF`);
    
    return fullText.trim();
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error(`Failed to parse PDF file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Parse DOCX file (client-side using mammoth)
 */
export async function parseDocxFile(file: File): Promise<string> {
  try {
    console.log('Starting DOCX parsing...');
    // Dynamically import mammoth
    const mammoth = await import('mammoth');
    
    // Convert file to array buffer
    const arrayBuffer = await file.arrayBuffer();
    
    // Extract text from DOCX
    const result = await mammoth.extractRawText({ arrayBuffer });
    
    console.log(`Extracted ${result.value.length} characters from DOCX`);
    return result.value;
  } catch (error) {
    console.error('Error parsing DOCX:', error);
    throw new Error(`Failed to parse DOCX file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Parse any supported file type
 */
export async function parseFile(file: File): Promise<string> {
  console.log(`Parsing file: ${file.name} (${file.size} bytes)`);
  
  const extension = file.name.split('.').pop()?.toLowerCase();
  console.log(`File extension: ${extension}`);
  
  if (!extension) {
    throw new Error('File has no extension');
  }
  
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
      throw new Error(`Unsupported file type: .${extension}`);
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
