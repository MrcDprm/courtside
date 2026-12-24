import type { SQLiteDatabase } from 'expo-sqlite';
import { TABLO_SIRASI } from '@/domain/yedek-semasi';
import { degisti } from './olay';
import { fotograflariSil, ornekVeriyiYaz } from './ornek-veri';
import { varsayilanMetrikleriEkle } from './sema';
import { ayar } from './veri';

const ISARET = 'demo_yuklendi';

async function isaretle(tx: SQLiteDatabase): Promise<void> {
  await tx.runAsync("INSERT INTO settings (key, value) VALUES (?, '1')", ISARET);
}

/**
 * İlk açılışta örnek veriyi yükler. İşaret aynı işlemde yazılır: yükleme yarıda kesilirse hiçbir kayıt
 * kalmaz ve sonraki açılışta baştan denenir. Kullanıcı bütün sporcuları silse de veri kendiliğinden geri gelmez.
 */
export async function demoyuHazirla(db: SQLiteDatabase): Promise<void> {
  if (await ayar(db, ISARET)) return;
  const r = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM athletes');
  if (r && r.n > 0) return;
  await db.withExclusiveTransactionAsync(async (tx) => {
    await ornekVeriyiYaz(tx);
    await isaretle(tx);
  });
}

/** Metrikler ve ayarlar dahil her şeyi siler, örnek veriyi bugünün tarihine göre yeniden kurar. */
export async function demoyuSifirla(db: SQLiteDatabase): Promise<void> {
  await db.withExclusiveTransactionAsync(async (tx) => {
    for (const tablo of [...TABLO_SIRASI].reverse()) await tx.runAsync(`DELETE FROM ${tablo}`);
    await tx.runAsync('INSERT INTO coach (id) VALUES (1)');
    await varsayilanMetrikleriEkle(tx);
    await ornekVeriyiYaz(tx);
    await isaretle(tx);
  });
  fotograflariSil();
  degisti();
}
