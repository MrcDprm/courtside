import * as Updates from 'expo-updates';
import { AppState } from 'react-native';

// EAS Update ile gönderilen düzeltmeler uygulama öne geldiğinde kontrol edilir; yeni sürüm
// varsa indirilip hemen uygulanır. Varsayılan davranışta güncelleme ancak ikinci açılışta
// görünürdü. Kontrol en fazla yarım saatte bir yapılır.
const ARALIK = 30 * 60_000;
let sonKontrol = 0;
let calisiyor = false;

async function kontrolEt(): Promise<void> {
  if (__DEV__ || !Updates.isEnabled || calisiyor || Date.now() - sonKontrol < ARALIK) return;
  calisiyor = true;
  sonKontrol = Date.now();
  try {
    const kontrol = await Updates.checkForUpdateAsync();
    if (kontrol.isAvailable) {
      const sonuc = await Updates.fetchUpdateAsync();
      if (sonuc.isNew) await Updates.reloadAsync();
    }
  } catch {
    // İnternet yoksa uygulama eldeki sürümle devam eder, bir sonraki açılışta yeniden denenir.
  } finally {
    calisiyor = false;
  }
}

export function guncellemeDenetiminiBaslat(): () => void {
  void kontrolEt();
  const abonelik = AppState.addEventListener('change', (durum) => {
    if (durum === 'active') void kontrolEt();
  });
  return () => abonelik.remove();
}
