import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export async function extractTextFromFile(file: File): Promise<{
  text: string;
  sourceType: 'pdf' | 'txt' | 'markdown';
  pageCount?: number;
}> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
    const buffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
    const pdf = await loadingTask.promise;
    const pages: string[] = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageLines: string[] = [];
      let lastY: number | null = null;
      let currentLine = '';

      for (const item of textContent.items) {
        if (!('str' in item)) continue;
        const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) {
          if (currentLine.trim()) pageLines.push(currentLine.trim());
          currentLine = item.str;
        } else {
          currentLine += (currentLine && !currentLine.endsWith(' ') ? ' ' : '') + item.str;
        }
        lastY = y;
      }
      if (currentLine.trim()) pageLines.push(currentLine.trim());
      pages.push(pageLines.join('\n'));
    }

    const fullText = pages.join('\n\n').trim();
    if (!fullText) {
      throw new Error(
        'Aus der PDF-Datei konnte kein auslesbarer Text extrahiert werden (eventuell handelt es sich um einen reinen Bild-Scan).'
      );
    }

    return {
      text: fullText,
      sourceType: 'pdf',
      pageCount: pdf.numPages,
    };
  }

  const text = (await file.text()).trim();
  if (!text) {
    throw new Error('Die hochgeladene Datei ist leer.');
  }

  return {
    text,
    sourceType: lower.endsWith('.md') || lower.endsWith('.markdown') ? 'markdown' : 'txt',
  };
}
