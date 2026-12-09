import { validCourseName } from './classValidation';
/** Conservative OCR candidates: retain source wording; never invent courses or grades. */
export function scheduleCandidates(text: string): string[] {
  const subject = /algebra|geometry|calculus|statistics|math|biology|chemistry|physics|science|english|literature|composition|history|government|economics|geography|psychology|spanish|french|german|latin|chinese|japanese|italian|art|music|drawing|orchestra|band|choir|engineering|programming|computer|physical education|health|seminar|research|business|cybersecurity|networking/i;
  return [...new Set(text.split(/\n/).map(line => line.trim().replace(/^\d+[.)\s]+/, '').replace(/\s{2,}.*$/, '').trim()).filter(line => validCourseName(line) && subject.test(line) && !/teacher|student name|school name|counselor/i.test(line)))].slice(0, 30);
}
export async function readSchedulePhoto(file: File, onProgress: (value: number) => void) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Choose a JPG, PNG, or WebP photo.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Choose a photo smaller than 10 MB.');
  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker('eng', 1, { logger: event => { if (event.status === 'recognizing text') onProgress(Math.round(event.progress * 100)); } });
  try {
    const result = await worker.recognize(file);
    if (result.data.confidence < 35) throw new Error('This photo is too unclear. Try a sharper, straight-on photo or add classes manually.');
    const names = scheduleCandidates(result.data.text);
    if (!names.length) throw new Error('No clear course names found. Try a closer photo or add classes manually.');
    return names;
  } finally { await worker.terminate(); }
}
