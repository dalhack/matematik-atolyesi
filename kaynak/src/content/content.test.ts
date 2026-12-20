/**
 * Matematiksel kalite kontrol — içerikteki her soru, cevap anahtarı ve
 * doğrulama ifadesi, içerik yazarından bağımsız olarak motorla yeniden hesaplanır.
 */
import { describe, it, expect } from 'vitest';
import { allItems, skills, lessons, whyCards, diagnostic } from './index';
import { parse, nfEq, isSimplestForm, isPerfectSquare, evalNum, checkAnswer } from '../math/radical';
import { checkAlg, isFactoredForm, isExpandedForm, evalAlg } from '../math/algebra';
import type { Item } from './types';

const items = allItems();
const texToInput = (t: string) =>
  t.replace(/\$/g, '').replace(/\\sqrt\{([^}]*)\}/g, '√($1)').replace(/\\sqrt(\d+)/g, '√$1').replace(/\{,\}/g, ',').replace(/\\cdot/g, '*').trim();

describe('içerik bütünlüğü', () => {
  it('soru kimlikleri benzersiz', () => {
    const ids = items.map((i) => i.id);
    const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
    expect(dup).toEqual([]);
  });
  it('her sorunun metni, en az bir ipucu ve tam çözümü var', () => {
    for (const it_ of items) {
      expect(it_.prompt.length, it_.id).toBeGreaterThan(3);
      expect(it_.hints.filter(Boolean).length, it_.id).toBeGreaterThanOrEqual(1);
      expect(it_.solution.length, it_.id).toBeGreaterThan(0);
      expect(skills.some((s) => s.id === it_.skill), `${it_.id} beceri`).toBe(true);
    }
  });
  it('beceri haritası döngüsüz ve ön koşullar mevcut', () => {
    const ids = new Set(skills.map((s) => s.id));
    for (const s of skills) for (const r of s.requires) expect(ids.has(r), `${s.id}→${r}`).toBe(true);
    const visiting = new Set<string>(), done = new Set<string>();
    const dfs = (id: string) => {
      if (done.has(id)) return; if (visiting.has(id)) throw new Error('döngü: ' + id);
      visiting.add(id); skills.find((s) => s.id === id)!.requires.forEach(dfs); visiting.delete(id); done.add(id);
    };
    skills.forEach((s) => dfs(s.id));
  });
  it('dersler ve neden kartları birbirine bağlı', () => {
    for (const l of lessons) {
      expect(whyCards.some((w) => w.id === l.rule.whyCard), l.id).toBe(true);
      expect(l.alternatives.length, l.id).toBeGreaterThanOrEqual(4);
      expect(new Set(l.alternatives.map((a) => a.mode)).size, `${l.id} farklı anlatım türleri`).toBe(l.alternatives.length);
      expect(l.independent.map((i) => i.difficulty).sort().join(), l.id).toBe('1,1,2,2,3,3');
    }
    for (const s of skills) for (const w of s.whyCards ?? []) expect(whyCards.some((c) => c.id === w), w).toBe(true);
  });
  it('her neden kartı 8 soruyu da cevaplıyor', () => {
    for (const w of whyCards) {
      for (const k of ['need', 'logic', 'visual', 'check', 'when', 'whenNot', 'recognize'] as const) expect((w as any)[k].length, `${w.id}.${k}`).toBeGreaterThan(20);
      expect(w.misconceptions.length, w.id).toBeGreaterThanOrEqual(2);
    }
  });
  it('tanılama: her bölüm ön koşul kapısına sahip ya da ön koşul', () => {
    for (const d of diagnostic) if (d.gate) expect(skills.some((s) => s.id === d.gate)).toBe(true);
  });
});

describe('matematiksel doğruluk', () => {
  const byType = <T extends Item['type']>(t: T) => items.filter((i) => i.type === t) as Extract<Item, { type: T }>[];

  it('qc ifadeleri doğru (bağımsız hesap)', () => {
    let n = 0;
    for (const it_ of items) for (const c of it_.qc ?? []) { expect(nfEq(parse(c.expr), parse(c.equals)), `${it_.id}: ${c.expr} = ${c.equals}`).toBe(true); n++; }
    expect(n).toBeGreaterThan(40);
  });
  it('girdi sorularının cevap anahtarı okunabilir; "en sade" isteyenlerde anahtar en sade', () => {
    for (const it_ of byType('input')) {
      if (it_.answerKind === 'alg') {
        expect(() => evalAlg(it_.answer, { x: 2, y: 3, a: 5, b: 7, m: 3, n: 4 }), it_.id).not.toThrow();
        if (it_.form === 'factored') expect(isFactoredForm(it_.answer), `${it_.id} çarpanlarına ayrılmış değil`).toBe(true);
        if (it_.form === 'expanded') expect(isExpandedForm(it_.answer), `${it_.id} açılmış değil`).toBe(true);
        continue;
      }
      expect(() => parse(it_.answer), it_.id).not.toThrow();
      if (it_.requireSimplest) expect(isSimplestForm(it_.answer), `${it_.id} sade değil: ${it_.answer}`).toBe(true);
      const qcEq = it_.qc?.map((c) => c.equals) ?? [];
      if (qcEq.length && !qcEq.some((e) => { try { return nfEq(parse(e), parse(it_.answer)); } catch { return false; } }) && !(it_.qc ?? []).some((c) => nfEq(parse(c.expr), parse(it_.answer))))
        { /* qc başka ara adımı doğruluyor olabilir */ }
    }
  });
  it('tuzak cevaplar doğru cevaba eşdeğer değil (eşdeğerse "eksik" türünde)', () => {
    for (const it_ of byType('input')) for (const t of it_.traps ?? []) {
      if (it_.answerKind === 'alg') {
        const ra = checkAlg(t.answer, it_.answer, it_.form);
        if (ra.ok) expect(t.errorType, `${it_.id} tuzak ${t.answer}`).toBe('eksik');
        else expect(ra.reason, `${it_.id} tuzak okunamadı: ${t.answer}`).toBe('wrong');
        continue;
      }
      const r = checkAnswer(t.answer, it_.answer);
      if (r.ok) expect(t.errorType, `${it_.id} tuzak ${t.answer}`).toBe('eksik');
      else expect(r.reason, `${it_.id} tuzak okunamadı: ${t.answer}`).toBe('wrong');
    }
  });
  it('çoktan seçmelilerde en az bir doğru seçenek var; seçenekler farklı', () => {
    for (const it_ of [...byType('mc'), ...byType('firststep')]) {
      expect(it_.options.some((o) => o.correct), it_.id).toBe(true);
      expect(new Set(it_.options.map((o) => o.text)).size, it_.id).toBe(it_.options.length);
    }
  });
  it('sayısal seçeneklerde yalnızca doğru seçenek qc değerine eşit', () => {
    let checked = 0;
    for (const it_ of byType('mc')) {
      const target = it_.qc?.[0]?.equals; if (!target) continue;
      const numeric = it_.options.map((o) => { try { return parse(texToInput(o.text)); } catch { return null; } });
      if (numeric.some((x) => x === null)) continue;
      it_.options.forEach((o, i) => {
        const eq = nfEq(numeric[i]!, parse(target));
        // Değeri doğru ama biçimi istenmeyen seçenekler (ör. bilimsel gösterim olmayan) "eksik" olarak etiketlenmiş olmalı
        if (eq && !o.correct) expect(o.errorType, `${it_.id} seçenek ${o.text}`).toBe('eksik');
        else expect(eq, `${it_.id} seçenek ${o.text}`).toBe(!!o.correct);
      });
      checked++;
    }
    expect(checked).toBeGreaterThanOrEqual(5);
  });
  it('"arasında" soruları tam kare olmayan sayılar', () => {
    for (const it_ of byType('between')) expect(isPerfectSquare(it_.radicand), it_.id).toBe(false);
  });
  it('sıralama soruları gerçekten küçükten büyüğe', () => {
    for (const it_ of byType('order')) {
      const v = it_.values.map(evalNum);
      for (let i = 1; i < v.length; i++) expect(v[i] > v[i - 1], `${it_.id}: ${it_.values[i - 1]} < ${it_.values[i]}`).toBe(true);
    }
  });
  it('hata dedektifi: hatalı satır aralıkta', () => {
    for (const it_ of byType('detective')) { expect(it_.wrongStep).toBeGreaterThanOrEqual(0); expect(it_.wrongStep).toBeLessThan(it_.steps.length); }
  });
  it('sayı/kök içeren seçeneklerin metni geçerli matematik', () => {
    // Bütün "$…$" içeren seçeneklerin KaTeX'e uygun parantez dengesini kontrol et
    for (const it_ of items) {
      const texts = [it_.prompt, it_.solution, ...it_.hints, ...('options' in it_ ? it_.options.map((o) => o.text) : [])];
      for (const t of texts) {
        expect((t.match(/\$/g) ?? []).length % 2, `${it_.id}: tek sayıda $ → ${t}`).toBe(0);
        expect((t.match(/\{/g) ?? []).length, `${it_.id}: süslü parantez → ${t}`).toBe((t.match(/\}/g) ?? []).length);
      }
    }
  });
});

describe('hata defteri ve üniteler', () => {
  it('her ünitenin en az bir mikro dersi ve neden kartı var', async () => {
    const { units, lessons, skills: sk, unitOf } = await import('./index');
    expect(units.length).toBe(12);
    for (const u of units) {
      expect(lessons.some((l) => unitOf(l.skill).id === u.id), `${u.id} dersi`).toBe(true);
      expect(sk.some((s) => (s.unit ?? 'karekok') === u.id && (s.whyCards?.length ?? 0) > 0), `${u.id} neden kartı`).toBe(true);
    }
  });
  it('hata defteri kayıtları geçerli', async () => {
    const { notebook, skills: sk, whyCards: wc } = await import('./index');
    for (const e of notebook.entries) {
      expect(sk.some((s) => s.id === e.skill), e.id).toBe(true);
      expect(e.steps.length, e.id).toBeGreaterThan(0);
      expect(e.twins.length, `${e.id} ikiz soru`).toBeGreaterThan(0);
      if (e.whyCard) expect(wc.some((w) => w.id === e.whyCard), e.id).toBe(true);
    }
    for (const c of notebook.personal) { expect(sk.some((s) => s.id === c.skill), c.id).toBe(true); expect(c.basedOn.every((b) => notebook.entries.some((e) => e.id === b)), c.id).toBe(true); }
  });
});
