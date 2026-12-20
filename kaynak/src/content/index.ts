import skillsJson from './skills.json';
import whyJson from './whycards.json';
import lessonsJson from './lessons.json';
import diagJson from './diagnostic.json';
import workshopJson from './workshop.json';
import detectiveJson from './detective.json';
import lgsJson from './lgs.json';
import storiesJson from './stories.json';
import microJson from './microlessons.json';
import notebookJson from './notebook.json';
import fixesJson from './fixes.json';
import type { Skill, WhyCard, Lesson, Item, FirstStepItem, DetectiveItem, Story, MicroLesson, ErrorType, Unit, UnitPack, Notebook, NotebookEntry, SubjectId, Pair } from './types';
export { subjects, subjectById } from './subjects';

// Ünite paketleri: src/content/units/*.json (her ünite kendi dosyasında; uygulama koduna dokunmadan eklenir)
const packs = Object.values(import.meta.glob('./units/*.json', { eager: true, import: 'default' })) as UnitPack[];

const karekokUnit: Unit = { id: 'karekok', title: 'Kareköklü İfadeler', short: 'Kareköklü ifadeler', code: 'M.8.1.3', order: 3, subject: 'mat' };
const SUBJECT_ORDER: SubjectId[] = ['turkce', 'mat', 'fen', 'inkilap', 'din', 'ingilizce'];
const subj = (u: Unit): SubjectId => u.subject ?? 'mat';
export const units: Unit[] = [karekokUnit, ...packs.map((p) => ({ ...p.unit, subject: subj(p.unit) }))]
  .sort((a, b) => SUBJECT_ORDER.indexOf(subj(a)) - SUBJECT_ORDER.indexOf(subj(b)) || a.order - b.order);
const unitRank = (u: Unit) => SUBJECT_ORDER.indexOf(subj(u)) * 100 + u.order;
export const unitById = (id: string): Unit => units.find((u) => u.id === id) ?? { id, title: id, short: id, code: '', order: 99, subject: 'mat' };
export const unitsOf = (sid: SubjectId) => units.filter((u) => subj(u) === sid);
export const pairs: Pair[] = packs.flatMap((p) => (p.pairs ?? []).map((x) => ({ ...x, unit: p.unit.id }))) as (Pair & { unit: string })[];

const packSkills = packs.flatMap((p) => p.skills);
// Ünite sırasına göre: önce ünite sırası, sonra dosyadaki sıra
export const skills: Skill[] = [...(skillsJson as Skill[]), ...packSkills]
  .map((s, i) => ({ s, i }))
  .sort((a, b) => (unitRank(unitById(a.s.unit ?? 'karekok')) - unitRank(unitById(b.s.unit ?? 'karekok'))) || a.i - b.i)
  .map((x) => x.s);
export const whyCards: WhyCard[] = [...(whyJson as WhyCard[]).map((w) => ({ ...w, subject: 'mat' as SubjectId })), ...packs.flatMap((p) => p.whyCards.map((w) => ({ ...w, subject: subj(p.unit) })))];
export const lessons = [...(lessonsJson as unknown as Lesson[]), ...packs.flatMap((p) => p.lessons)]
  .sort((a, b) => unitRank(unitById(skillById(a.skill).unit ?? 'karekok')) - unitRank(unitById(skillById(b.skill).unit ?? 'karekok')));
export const diagnostic = diagJson as unknown as { section: string; gate?: string; item: Item }[];
export const workshop = workshopJson as unknown as FirstStepItem[];
export const detectives = detectiveJson as unknown as DetectiveItem[];
/** LGS bölümü: kareköklü LGS soruları + ünitelerdeki zor (3) sorular */
const unitItems = packs.flatMap((p) => p.items);
export const lgsItems = [...(lgsJson as unknown as Item[]), ...unitItems.filter((i) => i.difficulty === 3)];
export const unitPracticeItems = unitItems;
export const stories = storiesJson as unknown as Story[];
export const microLessons = microJson as unknown as MicroLesson[];
export const notebook: Notebook = { entries: [...(notebookJson as unknown as Notebook).entries], personal: [...(notebookJson as unknown as Notebook).personal] };
/** Uygulama içinde (yapay zekâ ile) oluşan hata defteri kayıtlarını içerik havuzuna ekler: tekrar, analiz ve ebeveyn raporu bunları da görür. */
export function registerNotebookEntries(entries: NotebookEntry[]) {
  for (const e of entries) if (!notebook.entries.some((x) => x.id === e.id)) notebook.entries.push(e);
}

export function skillById(id: string): Skill { return [...(skillsJson as Skill[]), ...packSkills].find((s) => s.id === id)!; }
export const whyById = (id: string) => whyCards.find((w) => w.id === id);
export const lessonById = (id: string) => lessons.find((l) => l.id === id);
export const unitOf = (skillId: string) => unitById(skillById(skillId)?.unit ?? 'karekok');
export const subjectOf = (skillId: string): SubjectId => subj(unitOf(skillId));
export const skillsOf = (sid: SubjectId) => skills.filter((s) => subjectOf(s.id) === sid);

/** Tüm soruların düz listesi (tekrar havuzu ve kalite kontrol için) */
export function allItems(): Item[] {
  const out: Item[] = [];
  for (const l of lessons) {
    out.push(...l.recall, ...l.firstStep, ...l.independent, l.detective, ...l.transfer);
    if (l.explore) out.push(l.explore.check);
    for (const s of l.together?.steps ?? []) if ('blank' in s) out.push(s.blank);
  }
  out.push(...diagnostic.map((d) => d.item), ...workshop, ...detectives, ...(lgsJson as unknown as Item[]), ...unitItems, ...stories.map((s) => s.question), ...microLessons.map((m) => m.practice));
  out.push(...notebook.entries.flatMap((e) => e.twins), ...notebook.personal.flatMap((p) => p.practice));
  return out;
}

export const errorTypeLabel: Record<ErrorType, string> = {
  kavramsal: 'Kavramsal karışıklık',
  kuralYanlis: 'Kuralın yanlış uygulanması',
  baslangic: 'Uygun olmayan başlangıç',
  islem: 'İşlem hatası',
  isaret: 'İşaret hatası',
  okuma: 'Soruyu yanlış okuma',
  eksik: 'Eksik çözüm',
  kontrolYok: 'Sonucu kontrol etmeme',
  yanlisGerekce: 'Doğru sonuç, yanlış gerekçe',
};

export const dimLabel = {
  kavram: 'Kavramsal anlayış',
  gerekce: 'Gerekçelendirme',
  ilkAdim: 'İlk adımı belirleme',
  islem: 'İşlem doğruluğu',
  hataFark: 'Hata farkındalığı',
  transfer: 'Bilgi transferi',
  kontrol: 'Sonucu kontrol',
} as const;

/** Gece güncellemelerinde düzeltilen sorular (cihazda 'hata bildirildi' diye gizlenenler yeniden açılır) ve sürüm notları */
export const fixes = fixesJson as { version: string; fixedItems: string[]; changelog: { version: string; date: string; notes: string }[] };
