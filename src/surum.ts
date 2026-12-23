import * as Updates from 'expo-updates';

// Demo olup olmadığı, derlemenin içine gömülen güncelleme kanalından okunur. Kanal EAS Update ile
// değişmez: yanlış kanala giden bir güncelleme bile hocanın uygulamasını demoya çeviremez.
// Geliştirmede kanal boş olduğu için Metro EXPO_PUBLIC_DEMO=1 ile başlatılır.
export const DEMO = Updates.channel === 'demo' || (__DEV__ && process.env.EXPO_PUBLIC_DEMO === '1');

/** iPhone Ayarlar'da ve ana ekranda görünen ad. */
export const UYGULAMA_ADI = DEMO ? 'Courtside Demo' : 'Courtside';

/** Ayrı ad, iki sürümün aynı klasörü paylaştığı Expo Go'da verilerin karışmasını önler. */
export const VERITABANI = DEMO ? 'courtside-demo.db' : 'courtside.db';
