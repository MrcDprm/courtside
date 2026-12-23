/// <reference types="node" />
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demoyuHazirla, demoyuSifirla } from './demo';
import { veritabaniniHazirla } from './sema';

vi.mock('expo-crypto', () => ({ randomUUID: () => crypto.randomUUID() }));
vi.mock('expo-file-system', () => ({ Paths: { document: '' }, Directory: class { exists = false; } }));
vi.mock('./olay', () => ({ degisti: () => undefined }));

/** expo-sqlite arayüzünün kullanılan kısmı, Node'un kendi SQLite'ı üzerinde. */
function veritabaniAc() {
  const ham = new DatabaseSync(':memory:');
  const db = {
    execAsync: async (sql: string) => ham.exec(sql),
    runAsync: async (sql: string, ...d: SQLInputValue[]) => ham.prepare(sql).run(...d),
    getAllAsync: async (sql: string, ...d: SQLInputValue[]) => ham.prepare(sql).all(...d),
    getFirstAsync: async (sql: string, ...d: SQLInputValue[]) => ham.prepare(sql).get(...d) ?? null,
    withExclusiveTransactionAsync: async (is: (tx: unknown) => Promise<void>) => {
      ham.exec('BEGIN EXCLUSIVE');
      try {
        await is(db);
        ham.exec('COMMIT');
      } catch (e) {
        ham.exec('ROLLBACK');
        throw e;
      }
    },
  };
  const say = (tablo: string) => (ham.prepare(`SELECT COUNT(*) AS n FROM ${tablo}`).get() as { n: number }).n;
  return { ham, db: db as unknown as SQLiteDatabase, say };
}

describe('demo verisi', () => {
  let v: ReturnType<typeof veritabaniAc>;
  beforeEach(async () => {
    v = veritabaniAc();
    await veritabaniniHazirla(v.db);
  });
  afterEach(() => vi.useRealTimers());

  it('ilk açılışta her ekranı dolduracak veriyi yükler', async () => {
    await demoyuHazirla(v.db);
    for (const t of ['athletes', 'payments', 'lesson_templates', 'lessons', 'attendance', 'evaluations', 'tournaments']) {
      expect(v.say(t), t).toBeGreaterThan(0);
    }
    expect(v.ham.prepare('SELECT name FROM coach WHERE id = 1').get()).toEqual({ name: 'Onur Aksoy' });
  });

  it('ayın başında açılınca aynı sporcuya aynı ayın aidatı iki kez yazılmaz', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2027, 0, 5, 12) });
    await demoyuHazirla(v.db);
    expect(v.ham.prepare('SELECT athlete_id, note FROM payments GROUP BY athlete_id, note HAVING COUNT(*) > 1').all()).toEqual([]);
  });

  it('sonraki açılışlarda yeniden yüklemez, silinen sporcular geri gelmez', async () => {
    await demoyuHazirla(v.db);
    v.ham.exec('DELETE FROM athletes');
    await demoyuHazirla(v.db);
    expect(v.say('athletes')).toBe(0);
  });

  it('içinde kayıt olan veritabanına dokunmaz', async () => {
    v.ham.exec("INSERT INTO athletes (id, first_name, last_name, created_at) VALUES ('x', 'Gerçek', 'Kayıt', '2026-12-01')");
    await demoyuHazirla(v.db);
    expect(v.say('athletes')).toBe(1);
  });

  it('yükleme yarıda kesilirse iz bırakmaz ve sonraki açılışta tamamlanır', async () => {
    const asil = v.db.runAsync;
    let n = 0;
    v.db.runAsync = (async (...a: Parameters<typeof asil>) => {
      if (++n === 50) throw new Error('kesildi');
      return asil(...a);
    }) as typeof asil;
    await expect(demoyuHazirla(v.db)).rejects.toThrow('kesildi');
    expect(v.say('athletes')).toBe(0);
    v.db.runAsync = asil;
    await demoyuHazirla(v.db);
    expect(v.say('athletes')).toBeGreaterThan(0);
  });

  it('sıfırlama kullanıcının kayıtlarını, metriklerini ve ayarlarını ilk haline döndürür', async () => {
    await demoyuHazirla(v.db);
    const ilk = { s: v.say('athletes'), m: v.say('metrics'), o: v.say('payments') };
    v.ham.exec(`INSERT INTO athletes (id, first_name, last_name, created_at) VALUES ('x', 'Yeni', 'Kayıt', '2026-12-01');
      DELETE FROM metrics WHERE sort > 2; UPDATE coach SET name = 'Başka';
      INSERT INTO settings (key, value) VALUES ('face_id_kilidi', '1');`);
    await demoyuSifirla(v.db);
    expect({ s: v.say('athletes'), m: v.say('metrics'), o: v.say('payments') }).toEqual(ilk);
    expect(v.ham.prepare('SELECT name FROM coach').all()).toEqual([{ name: 'Onur Aksoy' }]);
    expect(v.ham.prepare('SELECT key FROM settings').all()).toEqual([{ key: 'demo_yuklendi' }]);
    await demoyuSifirla(v.db);
    expect(v.say('athletes')).toBe(ilk.s);
  });
});
