// Server-side transcription of a recorded MMI answer, so AI feedback works in
// every browser (live browser transcripts only exist in Chrome/Edge).
// Uses OpenAI's speech-to-text API. Requires OPENAI_API_KEY.
import 'server-only';
import { schoolPhrase, type Edition, type Station } from './content';

const API_URL = 'https://api.openai.com/v1/audio/transcriptions';
const DEFAULT_MODEL = 'gpt-transcribe';
const MAX_BYTES = 25 * 1024 * 1024; // API upload limit

// Terms students are likely to say that generic speech models often mangle.
const KEYWORDS: Record<Edition, string[]> = {
  nz: ['Hauora', 'hauora Māori', 'Māori', 'Pasifika', 'whānau', 'iwi', 'hapū', 'Te Tiriti o Waitangi', 'tino rangatiratanga', 'rongoā', 'tikanga', 'manaakitanga', 'kaumātua', 'marae', 'Te Whatu Ora', 'Health New Zealand', 'Pharmac', 'ACC', 'GP'],
  au: ['Aboriginal', 'Torres Strait Islander', 'Closing the Gap', 'Medicare', 'bulk billing', 'PBS', 'NDIS', 'Aboriginal Community Controlled Health Organisation', 'ACCHO', 'GP', 'AHPRA', 'Country'],
  uk: ['NHS', 'GMC', 'Good medical practice', 'Gillick', 'Fraser guidelines', 'Mental Capacity Act', 'DVLA', 'PALS', 'duty of candour', 'physician associate', 'MMR', 'foundation doctor', 'GP', 'A&E'],
};

// Dentistry terms, added for every edition.
const DENTAL_KEYWORDS: Record<Edition, string[]> = {
  nz: ['Dental Council', 'oral health therapist', 'fluoridation', 'Te Whatu Ora'],
  au: ['Dental Board of Australia', 'oral health therapist', 'Child Dental Benefits Schedule', 'fluoridation'],
  uk: ['GDC', 'General Dental Council', 'BDA', 'UDA', 'dental therapist', 'dental hygienist', 'fluoridation'],
};

export function transcriptionConfigured(): boolean {
  return !!process.env.OPENAI_API_KEY;
}

/**
 * MMI_TRANSCRIBE: 'auto' (default) transcribes only when the browser's live
 * transcript is missing or clearly incomplete (Safari, Firefox, mic glitches);
 * 'always' transcribes every spoken answer; 'off' never does.
 */
export function needsServerTranscript(browserWords: number, durationS: number): boolean {
  const mode = process.env.MMI_TRANSCRIBE || 'auto';
  if (mode === 'off') return false;
  if (mode === 'always') return true;
  const expected = (durationS / 60) * 110; // a slow but steady speaker
  return browserWords < Math.max(12, expected * 0.4);
}

export function transcriptionModel(): string {
  return process.env.MMI_TRANSCRIBE_MODEL || DEFAULT_MODEL;
}

export async function transcribe(media: Blob, mime: string, edition: Edition, station: Pick<Station, 'title' | 'question' | 'courses'>, test = 'Multiple Mini Interview'): Promise<string> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error('not_configured');
  if (media.size > MAX_BYTES) throw new Error('too_large');

  const model = transcriptionModel();
  const ext = mime.includes('mp4') ? 'mp4' : mime.includes('ogg') ? 'ogg' : 'webm';
  const form = new FormData();
  form.append('model', model);
  form.append('file', new File([media], `answer.${ext}`, { type: mime.split(';')[0] }));
  form.append('prompt', `A ${schoolPhrase(station)} applicant answering a ${test} question, titled "${station.title}". ${station.question}`.slice(0, 600));
  // keywords[] / languages[] are gpt-transcribe fields; older models use `language`.
  if (model === 'gpt-transcribe') {
    for (const k of [...KEYWORDS[edition], ...DENTAL_KEYWORDS[edition]]) form.append('keywords[]', k);
    form.append('languages[]', 'en');
  } else {
    form.append('language', 'en');
  }

  const res = await fetch(API_URL, { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: form });
  if (!res.ok) throw new Error(`openai_${res.status}`);
  const data = (await res.json()) as { text?: string };
  return (data.text ?? '').trim();
}
