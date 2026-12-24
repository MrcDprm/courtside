import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const kanal = vi.hoisted(() => ({ ad: null as string | null }));
vi.mock('expo-updates', () => ({ get channel() { return kanal.ad; } }));
vi.mock('expo-secure-store', () => ({ getItemAsync: async () => null, setItemAsync: async () => undefined, deleteItemAsync: async () => undefined }));
vi.mock('react-native-url-polyfill/auto', () => ({}));

describe('demo kimliği', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal('__DEV__', false);
    vi.stubEnv('EXPO_PUBLIC_SUPABASE_URL', 'https://ornek.supabase.co');
    vi.stubEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY', 'ornek');
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('demo kanalında ortam değişkenleri dolu olsa bile yedek istemcisi kurulmaz', async () => {
    kanal.ad = 'demo';
    expect((await import('./surum')).DEMO).toBe(true);
    expect((await import('./yedek/supabase')).supabase).toBeNull();
  });

  it('hocanın uygulaması demo değişkeniyle paketlenmiş bir güncelleme alsa da demoya dönmez', async () => {
    kanal.ad = 'preview';
    vi.stubEnv('EXPO_PUBLIC_DEMO', '1');
    vi.stubEnv('APP_VARIANT', 'demo');
    const s = await import('./surum');
    expect([s.DEMO, s.VERITABANI, s.UYGULAMA_ADI]).toEqual([false, 'courtside.db', 'Courtside']);
    expect((await import('./yedek/supabase')).supabase).not.toBeNull();
  });
});
