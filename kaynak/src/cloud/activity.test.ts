import { describe, it, expect } from 'vitest';
import { screenKey, deviceLabel } from './activity';
describe('etkinlik kaydı', () => {
  it('ekran anahtarı', () => {
    expect(screenKey({ name: 'home' } as any)).toBe('home');
    expect(screenKey({ name: 'lesson', id: 'LF1' } as any)).toBe('lesson:LF1');
    expect(screenKey({ name: 'mix', subject: 'fen' } as any)).toBe('mix:fen');
  });
  it('cihaz etiketi', () => {
    expect(deviceLabel('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)')).toBe('iPhone');
    expect(deviceLabel('Mozilla/5.0 (Macintosh; Intel Mac OS X)')).toBe('Mac');
  });
});
