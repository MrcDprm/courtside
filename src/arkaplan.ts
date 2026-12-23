import * as BackgroundTask from 'expo-background-task';
import * as SQLite from 'expo-sqlite';
import * as TaskManager from 'expo-task-manager';
import { bildirimleriKur } from '@/bildirim';
import { veritabaniniHazirla } from '@/db/sema';
import { VERITABANI } from '@/surum';

// iOS uygulamayı ara ara arka planda uyandırır; bu görev bildirim planını yeniden kurar.
// Hoca uygulamayı iki haftadan uzun süre açmasa da sabah özetleri ve hatırlatmalar devam eder.
// Görev tanımı modülün en üstünde olmalı: iOS uygulamayı yalnızca görev için başlattığında da çalışır.
const GOREV = 'courtside-bildirim-plani';

TaskManager.defineTask(GOREV, async () => {
  try {
    const db = await SQLite.openDatabaseAsync(VERITABANI);
    await veritabaniniHazirla(db);
    await bildirimleriKur(db);
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

export async function arkaplanGoreviniKaydet(): Promise<void> {
  try {
    const durum = await BackgroundTask.getStatusAsync();
    if (durum !== BackgroundTask.BackgroundTaskStatus.Available) return;
    if (await TaskManager.isTaskRegisteredAsync(GOREV)) return;
    // Dakika cinsinden en kısa aralık; iOS gerçek zamanı pil ve kullanım durumuna göre kendisi seçer.
    await BackgroundTask.registerTaskAsync(GOREV, { minimumInterval: 12 * 60 });
  } catch {
    // Expo Go arka plan görevini desteklemez; derlenmiş uygulamada çalışır.
  }
}
