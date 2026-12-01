import * as LocalAuthentication from 'expo-local-authentication';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { degisiklikleriDinle } from '@/db/olay';
import { AYAR, ayar } from '@/db/veri';
import { Dugme } from '@/ui/bilesenler';
import { renk, yazi } from '@/ui/tema';

// Ayarlar'dan açılan Face ID kilidi. Uygulama açılırken ve bir dakikadan uzun arka planda
// kaldıktan sonra öne gelince ekranın tamamını kapatır.
const ARKA_PLAN_SINIRI = 60_000;

export async function kilitDestekleniyor(): Promise<boolean> {
  return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
}

export async function kimlikDogrula(): Promise<boolean> {
  const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'Courtside kilidini aç', cancelLabel: 'Vazgeç', fallbackLabel: 'Telefon şifresini kullan' });
  return r.success;
}

export function KilitPerdesi() {
  const db = useSQLiteContext();
  const [acik, setAcik] = useState<boolean | null>(null);
  const [kilitli, setKilitli] = useState(false);
  const arkayaGecis = useRef<number | null>(null);
  const ilkOkuma = useRef(true);

  const ayariOku = useCallback(async () => {
    const a = (await ayar(db, AYAR.kilit)) === '1';
    // Uygulama açılırken kilit açıksa perde hemen iner; ayar kapatılınca perde kalkar.
    if (ilkOkuma.current && a) setKilitli(true);
    if (!a) setKilitli(false);
    ilkOkuma.current = false;
    setAcik(a);
  }, [db]);

  useEffect(() => {
    void ayariOku();
    return degisiklikleriDinle(() => void ayariOku());
  }, [ayariOku]);

  useEffect(() => {
    const abonelik = AppState.addEventListener('change', (durum) => {
      if (durum === 'background') arkayaGecis.current = Date.now();
      if (durum === 'active' && acik && arkayaGecis.current && Date.now() - arkayaGecis.current > ARKA_PLAN_SINIRI) setKilitli(true);
    });
    return () => abonelik.remove();
  }, [acik]);

  const ac = useCallback(async () => {
    if (await kimlikDogrula()) setKilitli(false);
  }, []);

  useEffect(() => {
    if (kilitli) void ac();
  }, [kilitli, ac]);

  if (!kilitli) return null;
  return (
    <View style={st.perde} accessibilityViewIsModal>
      <Text style={st.baslik}>Courtside kilitli</Text>
      <Text style={st.alt}>Devam etmek için Face ID ile kilidi aç.</Text>
      <Dugme yazi="Kilidi aç" onPress={() => void ac()} stil={{ alignSelf: 'stretch', marginTop: 24 }} />
    </View>
  );
}

const st = StyleSheet.create({
  perde: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: renk.kort, alignItems: 'center', justifyContent: 'center', padding: 32, zIndex: 100 },
  baslik: { fontFamily: yazi.baslik, fontSize: 26, color: '#fff' },
  alt: { fontFamily: yazi.normal, fontSize: 16, color: 'rgba(255,255,255,0.9)', marginTop: 8, textAlign: 'center' },
});
