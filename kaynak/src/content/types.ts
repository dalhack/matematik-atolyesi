// İçerik modeli — öğretim içeriği uygulama kodundan ayrıdır (src/content/*.json).
// Metinlerde matematik $...$ içinde KaTeX ile yazılır.

export type Dim =
  | 'kavram'      // Kavramsal anlayış
  | 'gerekce'     // Matematiksel gerekçelendirme
  | 'ilkAdim'     // İlk adımı belirleme
  | 'islem'       // İşlem doğruluğu
  | 'hataFark'    // Hata farkındalığı
  | 'transfer'    // Bilgi transferi
  | 'kontrol';    // Sonucu kontrol edebilme

export type ErrorType =
  | 'kavramsal' | 'kuralYanlis' | 'baslangic' | 'islem' | 'isaret'
  | 'okuma' | 'eksik' | 'kontrolYok' | 'yanlisGerekce';

export type Theme = 'paten' | 'binicilik' | 'manga' | 'arkadaslar' | 'notr';

export interface Option {
  id: string;
  text: string;
  correct?: boolean;
  /** Bu seçenek seçilirse olası hata türü (yalnızca ipucu; kesin teşhis değil) */
  errorType?: ErrorType;
  /** Seçeneğe özel geri bildirim — hatanın bölgesini gösterir, cevabı vermez */
  feedback?: string;
}

interface ItemBase {
  id: string;
  skill: string;
  dims: Dim[];
  difficulty: 1 | 2 | 3;
  prompt: string;
  /** Aşamalı ipuçları: [1] dikkat edilecek bilgi, [2] kavram, [3] ilk adım yönlendirme, [4] ilk adımı göster. Seviye 5 = solution */
  hints: string[];
  solution: string;
  /** İsteğe bağlı gerekçe alt sorusu: doğru cevap + yanlış gerekçe ayrımı için */
  reason?: { prompt: string; options: Option[] };
  /** Kalite kontrol için: sayısal doğrulama ifadesi (testler bunu bağımsız olarak hesaplar) */
  qc?: { expr: string; equals: string }[];
  /** Soruya eşlik eden çizim (grafik, koordinat düzlemi, cisim…) */
  figure?: FigureSpec;
}

export type FigureSpec =
  | { kind: 'bar' | 'line'; labels: string[]; series: { name?: string; values: number[] }[]; unit?: string; yMax?: number; title?: string }
  | { kind: 'pie'; labels: string[]; values: number[]; showPercent?: boolean; title?: string }
  | { kind: 'coord'; range: [number, number, number, number]; grid?: boolean; axes?: boolean;
      points?: { x: number; y: number; label?: string }[];
      segments?: { a: [number, number]; b: [number, number]; label?: string; dashed?: boolean }[];
      polygons?: { pts: [number, number][]; label?: string; tone?: 'a' | 'b' | 'c'; dashed?: boolean }[];
      lines?: { m: number; b: number; label?: string }[];
      labels?: { x: number; y: number; text: string }[] }
  | { kind: 'solid'; shape: 'cylinder' | 'prism' | 'cube' | 'pyramid' | 'cone' | 'triprism'; labels?: Record<string, string> };

export interface MCItem extends ItemBase { type: 'mc'; options: Option[] }
export interface InputItem extends ItemBase {
  type: 'input';
  answer: string;
  /** 'num' (varsayılan): sayı/kök motoru; 'alg': cebirsel ifade (değişkenli); 'text': kelime/kısa ifade (büyük-küçük harf ve noktalama önemsiz) */
  answerKind?: 'num' | 'alg' | 'text';
  /** 'text' cevaplarda kabul edilen diğer yazımlar */
  accept?: string[];
  /** Cebirsel cevapta istenen biçim */
  form?: 'factored' | 'expanded';
  /** Soru en sade biçimi istiyorsa true: eşdeğer ama sade olmayan cevap "eksik" sayılır */
  requireSimplest?: boolean;
  /** Bilinen yaygın yanlış cevaplar → hata türü ve hatanın bölgesini gösteren geri bildirim */
  traps?: { answer: string; errorType: ErrorType; feedback: string }[];
  unit?: string;
}
export interface BetweenItem extends ItemBase { type: 'between'; radicand: number }
export interface OrderItem extends ItemBase { type: 'order'; values: string[] /* doğru sıra: küçükten büyüğe (sayısal) ya da verilen sıra (metin) */; textual?: boolean; orderLabel?: string }
export interface FirstStepItem extends ItemBase {
  type: 'firststep';
  /** Planlayıcı için: verilenler, istenen, gereksiz bilgi */
  given: string[]; asked: string; noise?: string[]; concept: string;
  options: Option[];
}
export interface DetectiveItem extends ItemBase {
  type: 'detective';
  steps: string[];
  wrongStep: number; // 0 tabanlı
  errorType: ErrorType;
  explanation: string;
  fixed: string;
}
export type Item = MCItem | InputItem | BetweenItem | OrderItem | FirstStepItem | DetectiveItem;

export type SubjectId = 'turkce' | 'mat' | 'fen' | 'inkilap' | 'din' | 'ingilizce';
export interface Unit { id: string; title: string; short: string; code: string; order: number; color?: string; subject?: SubjectId }
/** Eşleştirme oyunu için kavram çifti (terim ↔ anlam, olay ↔ tarih, kelime ↔ Türkçesi…) */
export interface Pair { a: string; b: string; skill?: string }

export interface Skill {
  id: string;
  unit?: string;
  title: string;
  short: string;
  kazanim: string;      // resmî kod
  kazanimText: string;
  requires: string[];
  prerequisite?: boolean; // önceki sınıflardan ön koşul
  note?: string;
  lessonId?: string;
  whyCards?: string[];
}

export interface WhyCard {
  id: string; rule: string; title: string;
  need: string; logic: string; visual: string; check: string;
  when: string; whenNot: string; recognize: string; misconceptions: string[];
  tool?: ToolId;
  subject?: SubjectId;
}

export type ToolId = 'squareArea' | 'numberLine' | 'factorPairs' | 'counterexample' | 'coefInside' | 'ebobEkok' | 'sciNotation' | 'identityArea' | 'linearGraph' | 'pythagoras' | 'spinner';

export interface AltExplanation { mode: 'gorsel' | 'analoji' | 'basitSayi' | 'adimAdim' | 'karsiOrnek' | 'simulasyon'; title: string; body: string; tool?: ToolId }

export interface WorkedStep { do: string; why: string }

export interface Lesson {
  id: string; skill: string; title: string; minutes: string;
  hook: Partial<Record<Theme, string>> & { notr: string };
  recall: Item[];
  explore?: { intro: string; tool: ToolId; tasks: string[]; check: Item };
  rule: { whyCard: string; summary: string };
  worked: { problem: string; steps: WorkedStep[]; check: string };
  together?: { problem: string; steps: (WorkedStep | { blank: InputItem })[] };
  firstStep: Item[];
  independent: Item[];
  detective: DetectiveItem;
  transfer: Item[];
  alternatives: AltExplanation[];
}

export interface Story { id: string; theme: Theme; skill: string; title: string; panels: { scene: string; text: string; math?: string }[]; question: Item }

export interface MicroLesson { errorType: ErrorType; title: string; body: string; tip: string; practice: Item }

/** Bir ünitenin içerik paketi (src/content/units/*.json) */
export interface UnitPack { unit: Unit; skills: Skill[]; whyCards: WhyCard[]; lessons: Lesson[]; items: Item[]; pairs?: Pair[] }

/** Hata defteri: Ela'nın sınav/denemede çözemediği sorulardan üretilen kişisel içerik (src/content/notebook.json) */
export interface NotebookEntry {
  id: string;
  date: string;            // YYYY-AA-GG
  source: string;          // ör. "Okul deneme sınavı 3 · Soru 14"
  skill: string;
  errorTypes: ErrorType[];
  summary: string;         // sorunun özü (özgün ifadeyle; yayınevi metni kopyalanmaz)
  figure?: FigureSpec;
  whatHappened: string;    // Ela'nın büyük olasılıkla nerede takıldığı (gözlem, teşhis değil)
  keyIdea: string;         // akılda kalacak tek fikir
  steps: WorkedStep[];     // adım adım çözüm
  answer: string;
  whyCard?: string;
  twins: Item[];           // aynı mantıkta özgün ikiz sorular (tekrar planına girer)
  origin?: 'ai';           // uygulamadan gönderilen fotoğraftan yapay zekâ ile üretildi
  confidence?: 'high' | 'medium' | 'low';
}
export interface PersonalCard {
  id: string; date: string; skill: string; title: string;
  basedOn: string[];       // dayandığı hata defteri kayıtları
  pattern: string;         // gözlenen örüntü
  body: string;            // Ela'ya özel anlatım
  checklist: string[];     // soru çözerken kendine soracağı kısa kontrol listesi
  practice: Item[];
}
export interface Notebook { entries: NotebookEntry[]; personal: PersonalCard[] }
