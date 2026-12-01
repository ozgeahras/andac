# bekçi

**bekçi** (isim, yazılım): Gerçek ve ölçülmüş tek bir hatadan doğan kalıcı
denetim. O hatanın tarihini ve hikâyesini kendi metninde taşır; o hata yeniden
mümkün olduğu gün, değişikliği kim yaparsa yapsın kırmızı yanar.

Terim ve fikir: **Özge Ahras**, 30 Kasım 2026.
Uygulama: WomanLeagues Mühendislik. ([English README](README.md))

## Neden

Test neyin doğru kalması gerektiğini söyler. Bekçi bunun nedenini de söyler:
hangi gün ne bozuldu, okur ne gördü, ne kadar, kırmızı yanarsa ne yapılmalı.
Bir yıl sonra herkes unutmuş olsa da dosya hatırlar. Kodu değiştirenler yapay
zekâ ajanları olduğunda bu daha da önemli: ajanlar oturumdan oturuma unutur,
dosya unutmaz.

Bekçinin üç özelliği var:

1. **Bir olaydan doğar.** Gerçekten yaşanmış ve sayıyla ölçülmüş tek bir
   hata. Olay yoksa bekçi de yok: "ne olur ne olmaz" diye yazılan denetim
   sıradan bir testtir.
2. **Hikâyesini taşır.** Tarih, ne bozulduğu, ölçülen sayı, neden olduğu ve
   kırmızı yanınca ne yapılacağı en üstte yazar.
3. **Sonuca bakar.** Kişiyi değil ürünü denetler: sayfayı, veriyi, paketi.
   Değişikliği insan da yapsa, yapay zekâ da yapsa aynı kurala takılır.

*Hook* bir aktörü iş yapmadan önce durdurur. *Bekçi* değişiklikten sonra ürünü
denetler. Sıradan *test* kodun yazarının istediğini yaptığını sınar; bekçi ise
geçmişi olan bir testtir.

## Nasıl yazılır

Önce hikâye, sonra denetim:

```ts
/**
 * 5 Kasım 2026: lig sayfaları 7,40 MB JSON taşıyordu; tek bir import'u
 * taşımak bunu 4,79 MB'a indirdi. Sayfalar hiç göstermedikleri sporcu
 * kütüğünü yüklüyordu.
 *
 * Bu sayfalar kütüğü yeniden yüklerse kırmızı yanar. Yanarsa kütükten
 * yazılan küçük dosyayı oku.
 */
it('lig sayfaları sporcu kütüğünü yüklemez', () => {
  // derlenmiş çıktı üzerinde denetim
});
```

Kurallar: tarih commit'in değil olayın tarihidir. Her sayı sayılmıştır.
Denetim ürünü okur, bir fonksiyonun çağrılıp çağrılmadığına bakmaz. Kırmızı
yanan bekçi susturulmaz, düzeltilir; gevşetmek gerekirse bunun da kendi tarihli
satırı olur. Bir bekçi hikâyesi okunmadan silinmez.

## Kurulum

```sh
npm install --save-dev @ozgeahras/bekci
```

Node 18.17 ya da üstü. Çalışma anında bağımlılığı yok; lint kuralları için
ESLint 9 isteğe bağlı.

## Türler ve yardımcılar

```js
import { withStory, ratchet, quiet } from '@ozgeahras/bekci';

const meta = {
  born: '30 Kasım 2026',
  story: 'Kütükte 31 satır yalnız kullanamadığımız bir kaynağa dayanıyordu.',
};
```

- **Düz bekçi.** Hata yeniden mümkün olduğu an kırmızı yanar.
  `withStory(meta, denetim)` herhangi bir denetimi sarar; denetim düşünce hata
  mesajı hikâyeyle başlar, asıl hata `cause` içinde kalır.
- **Mandallı bekçi.** Yalnız azalabilen bir sayı.
  `ratchet(meta, { actual, ceiling })` sayı tavanın üstüne çıkınca hata verir.
  Sayı tavanın altına inince de hata verir ve tavanı indirmeni ister: yüksekte
  bırakılan tavan, sayının fark edilmeden geri tırmanmasına izin verir.
  `strict: false` bunu kapatır.
- **Sessiz bekçi.** Okunmuş, bilinen bir boşluk belirli bir güne kadar gri
  görünür, o günden sonra yeniden kırmızı yanar ki biri tekrar baksın.
  `quiet(meta, { until: '15 Aralık 2026' })` o güne kadar
  `{ quiet: true, daysLeft }` döner, sonra hata verir.

Yardımcılar yalnız hata fırlattığı için Vitest, Jest, Mocha ve `node:test` ile
çalışır.

## Lint kuralları

```js
// eslint.config.js
import bekci from '@ozgeahras/bekci/eslint';

export default [
  { files: ['**/*.bekci.test.{js,ts}'], ...bekci.configs.recommended },
];
```

- `bekci/story-first`: dosyadaki ilk testin üstündeki yorumlar bir tarih,
  en az 12 kelime ve tarihten başka ölçülmüş bir sayı taşımalı. Seçenekler:
  `scope: 'test'` (her test kendi hikâyesini taşır), `minWords`,
  `requireNumber`, `testNames`. `describe` içinde, `it`'in hemen üstündeki
  hikâye de sayılır.
- `bekci/dated-skip`: `it.skip`, `test.skip`, `it.skipIf(...)`, `it.todo`,
  `xit` ve benzerlerinin hemen üstünde tarihli bir yorum olmalı.

Kuralları her teste değil, bekçi olan dosyalara uygula: sıradan bir testin
anlatacak geçmişi yoktur.

## Testlerinin kaçı neden var olduğunu hatırlıyor?

```sh
npx @ozgeahras/bekci count            # bu klasör
npx @ozgeahras/bekci count src --undated
npx @ozgeahras/bekci count --json
```

İlk 60 satırında 2000 ve sonrasından bir tarih geçen test dosyası sayılır. Bu
bir okuma, hüküm değil: tarih bir test verisinde de durabilir, hikâye dosyanın
daha aşağısında da.

## Doğduğu yerde ölçüldü

WomanLeagues kod tabanında (`main`, 30 Kasım 2026):

- 965 test dosyası var; `bekci count` bunların 746'sında (%77) ilk 60 satırda
  tarihli bir hikâye okuyor.
- CI, 28 Şubat-25 Kasım 2026 arası: 298 kırmızı koşu. Test adımında düşen ve
  kaydı hâlâ okunabilen 52 koşunun 42'sinde (%81) kırmızı yanan dosyalardan en
  az biri tarihli bir bekçiydi. Bu koşular 36 ayrı dalda, hepsi değişiklik
  `main`'e girmeden önce oldu. Bu bir üst sınır: bazen kırmızı yanan, o dalda
  yazılmakta olan bekçinin kendisiydi.
- `bekci/story-first` varsayılan ayarlarıyla 965 dosyanın 403'ünü geçiriyor,
  ölçülmüş sayı şartı kapatılınca 585'ini. Kural pratikten bilerek daha sıkı:
  tanımın istediğini istiyor.

## Claude Code

Paket bir Claude Code becerisi (`skills/bekci/SKILL.md`) ve eklenti tanımı
(`.claude-plugin/plugin.json`) taşır. Beceri açıkken Claude gerçek bir hatayı
düzeltince bekçisini yazar, kırmızı yandığını kanıtlar ve kırmızı yanan bir
bekçiye dokunmadan önce hikâyesini okur. Tek bir projede kullanmak için
`skills/bekci` klasörünü o projenin `.claude/skills/` klasörüne kopyala.

## Lisans

MIT © 2026 Özge Ahras
