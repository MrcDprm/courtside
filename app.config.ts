import type { ConfigContext, ExpoConfig } from 'expo/config';

// app.json hocanın uygulamasıdır ve olduğu gibi kalır. APP_VARIANT=demo verilince aynı koddan ayrı
// kimlikli bir uygulama çıkar; değişkeni eas.json'daki demo profili verir. Karar: docs/decisions/001-demo-surumu.md
const DEMO_KIMLIGI = 'com.miracdeprem.courtside.demo';

// Ana uygulamanın metinleri ileride eklenebilecek vuruş videosunu da anlatır. Demoyu deneyen kişi bu
// metinleri görür; yalnızca bugün var olan özellikler yazılır.
const DEMO_IZINLERI: Record<string, Record<string, string>> = {
  'expo-image-picker': {
    photosPermission: 'Sporcu ve profil fotoğrafı seçmek için fotoğraflarına erişir.',
    cameraPermission: 'Sporcu ve profil fotoğrafı çekmek için kamerayı kullanır.',
  },
  'expo-media-library': {
    photosPermission: 'Sporcu ve profil fotoğrafı seçmek için fotoğraflarına erişir.',
    savePhotosPermission: "Gelişim karnesini Fotoğraflar'a kaydetmek için kullanır.",
  },
};

export default ({ config }: ConfigContext): ExpoConfig => {
  const ana = config as ExpoConfig;
  if (process.env.APP_VARIANT !== 'demo') return ana;
  return {
    ...ana,
    name: 'Courtside Demo',
    scheme: 'courtside-demo',
    ios: { ...ana.ios, bundleIdentifier: DEMO_KIMLIGI },
    plugins: ana.plugins?.map((p) => {
      if (!Array.isArray(p) || typeof p[0] !== 'string') return p;
      const izinler = DEMO_IZINLERI[p[0]];
      return izinler ? [p[0], { ...p[1], ...izinler }] : p;
    }),
  };
};
