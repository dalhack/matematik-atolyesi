import type { SubjectId } from './types';

export interface Subject { id: SubjectId; title: string; short: string; icon: string; lgs: number; color: string }
/** LGS'deki soru sayıları: Türkçe 20, Matematik 20, Fen 20, İnkılap 10, Din 10, İngilizce 10 */
export const subjects: Subject[] = [
  { id: 'turkce', title: 'Türkçe', short: 'Türkçe', icon: 'Aa', lgs: 20, color: '#c2410c' },
  { id: 'mat', title: 'Matematik', short: 'Matematik', icon: '√', lgs: 20, color: '#4f46e5' },
  { id: 'fen', title: 'Fen Bilimleri', short: 'Fen', icon: '⚛', lgs: 20, color: '#047857' },
  { id: 'inkilap', title: 'T.C. İnkılap Tarihi ve Atatürkçülük', short: 'İnkılap', icon: '☾', lgs: 10, color: '#b91c1c' },
  { id: 'din', title: 'Din Kültürü ve Ahlak Bilgisi', short: 'Din Kültürü', icon: '◈', lgs: 10, color: '#0e7490' },
  { id: 'ingilizce', title: 'İngilizce', short: 'İngilizce', icon: 'En', lgs: 10, color: '#7c3aed' },
];
export const subjectById = (id: SubjectId) => subjects.find((s) => s.id === id)!;
