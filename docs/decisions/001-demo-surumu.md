# 001: Ayrı demo sürümü

Durum: öneri, 2026-12-23. PR merge edilince onaylanmış sayılır.

## Sorun

Uygulamayı görmek isteyen birine kendi iPhone'unda deneyebileceği, dolu görünen bir sürüm gerekiyor. Hocanın uygulaması, güncelleme kanalı ve buluttaki yedeği bundan hiç etkilenmemeli. Mağaza ve TestFlight kullanılmıyor, kurulum ad hoc.

## Seçenekler

1. **Hocanın derlemesini vermek.** Ek iş yok. Bedeli: boş açılır, hocanın kanalından güncelleme alır ve onun yedek hesabının giriş ekranını gösterir.
2. **Ayrı repo ya da dal.** Tam ayrım. Bedeli: aynı kod iki yerde bakım ister.
3. **Aynı koddan ikinci uygulama.** Kimlik, ad ve kanal derleme profilinden gelir. Bedeli: kodda birkaç demo koşulu.

## Seçilen yol ve nedeni

Üçüncü seçenek.

- **Kimlik:** `app.config.ts`, `APP_VARIANT=demo` iken adı Courtside Demo, bundle id'yi `com.miracdeprem.courtside.demo` yapar. Değişken yokken `app.json` olduğu gibi döner.
- **Kanal:** `eas.json` içindeki `demo` profili `demo` kanalını kullanır. Hocanın kanalı `preview` olarak kalır.
- **Demo koşulu:** `src/surum.ts` demoyu derlemeye gömülü kanaldan anlar. Ortam değişkeni kullanılsaydı yanlış hazırlanmış bir güncelleme hocanın uygulamasını demoya çevirebilirdi; gömülü kanal güncellemeyle değişmez.
- **Yedek:** Demoda Supabase istemcisi kurulmaz. Demo profili ayrıca değişken tanımlı olmayan `development` ortamını kullandığı için adres ve anahtar pakete girmez.
- **Veri:** Örnek veri ilk açılışta tek işlemde yüklenir. Demoyu sıfırla düğmesi metrikler ve ayarlar dahil her şeyi ilk haline döndürür.

## Bedeli

- Her demo derlemesi aylık iOS derleme kotasından bir hak kullanır.
- Demoya güncelleme gönderirken kanal ve ortam birlikte yazılır: `eas update --channel demo --environment development`.
- Yedek ve geri yükleme demoda denenemez.
