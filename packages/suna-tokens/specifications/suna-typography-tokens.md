# Suna Design System — Typography Tokens

Payhuz için tipografi standardı. Light ve Dark modları aynı tipografi tokenlarını kullanır.

## 1. Font Family

| Token            | Font family      | Fallback   |
|------------------|------------------|------------|
| font/family/sans | Google Sans Flex | sans-serif |
| font/family/mono | Google Sans Code | monospace  |

Google Sans Flex: arayüz ve metinler. Google Sans Code: API anahtarları, işlem kimlikleri, kod, terminal ve loglar.

## 2. Font Size

| Token          | px  |
|----------------|-----|
| font/size/xs   | 10  |
| font/size/sm   | 12  |
| font/size/base | 14  |
| font/size/md   | 16  |
| font/size/lg   | 18  |
| font/size/xl   | 20  |
| font/size/2xl  | 24  |
| font/size/3xl  | 28  |
| font/size/4xl  | 32  |
| font/size/5xl  | 40  |
| font/size/6xl  | 48  |
| font/size/7xl  | 64  |

## 3. Font Weight

| Token                  | Weight |
|------------------------|--------|
| font/weight/thin       | 100    |
| font/weight/extralight | 200    |
| font/weight/light      | 300    |
| font/weight/regular    | 400    |
| font/weight/medium     | 500    |
| font/weight/semibold   | 600    |
| font/weight/bold       | 700    |
| font/weight/extrabold  | 800    |
| font/weight/black      | 900    |

Temel kullanım: 400 paragraf, 500 buton ve etiket, 600 başlık ve finansal değer, 700 vurgu.

## 4. Line Height

| Token               | Değer |
|---------------------|-------|
| line-height/none    | 100%  |
| line-height/tight   | 120%  |
| line-height/snug    | 130%  |
| line-height/normal  | 140%  |
| line-height/relaxed | 150%  |
| line-height/loose   | 175%  |
| line-height/double  | 200%  |

## 5. Letter Spacing

| Token                     | Figma | CSS     |
|---------------------------|-------|---------|
| letter-spacing/tighter    | -4%   | -0.04em |
| letter-spacing/tight      | -2%   | -0.02em |
| letter-spacing/snug       | -1%   | -0.01em |
| letter-spacing/normal     | 0%    | 0em     |
| letter-spacing/wide       | 1%    | 0.01em  |
| letter-spacing/wider      | 2%    | 0.02em  |
| letter-spacing/widest     | 5%    | 0.05em  |
| letter-spacing/display-lg | -3%   | -0.03em |

Ek -3% tokenı Display/LG stilindeki mevcut değeri karşılamak için eklenmiştir.

## 6. Semantic Text Styles

### Display

Font: Google Sans Flex

| Style      | Size (px) | Weight | Line height (px) | Letter spacing |
|------------|-----------|--------|------------------|----------------|
| Display/XL | 64        | 600    | 72               | -4%            |
| Display/LG | 48        | 600    | 56               | -3%            |
| Display/MD | 40        | 600    | 48               | -2%            |
| Display/SM | 32        | 600    | 40               | -2%            |

### Heading

Font: Google Sans Flex

| Style      | Size (px) | Weight | Line height (px) | Letter spacing |
|------------|-----------|--------|------------------|----------------|
| Heading/H1 | 32        | 600    | 40               | -2%            |
| Heading/H2 | 28        | 600    | 36               | -2%            |
| Heading/H3 | 24        | 600    | 32               | -1%            |
| Heading/H4 | 20        | 600    | 28               | -1%            |
| Heading/H5 | 18        | 600    | 24               | 0%             |
| Heading/H6 | 16        | 600    | 24               | 0%             |

### Body

Font: Google Sans Flex

| Style   | Size (px) | Weight | Line height (px) | Letter spacing |
|---------|-----------|--------|------------------|----------------|
| Body/LG | 18        | 400    | 28               | 0%             |
| Body/MD | 16        | 400    | 24               | 0%             |
| Body/SM | 14        | 400    | 20               | 0%             |
| Body/XS | 12        | 400    | 16               | 0%             |

Her boyut için Regular (400), Medium (500), Semibold (600), Bold (700) varyantları oluşturulabilir.

### Label

Font: Google Sans Flex

| Style    | Size (px) | Weight | Line height (px) | Letter spacing |
|----------|-----------|--------|------------------|----------------|
| Label/LG | 16        | 500    | 24               | 0%             |
| Label/MD | 14        | 500    | 20               | 0%             |
| Label/SM | 12        | 500    | 16               | 0%             |
| Label/XS | 10        | 500    | 14               | 1%             |

### Caption

Font: Google Sans Flex

| Style      | Size (px) | Weight | Line height (px) | Letter spacing |
|------------|-----------|--------|------------------|----------------|
| Caption/LG | 14        | 400    | 20               | 0%             |
| Caption/MD | 12        | 400    | 16               | 0%             |
| Caption/SM | 10        | 400    | 14               | 1%             |

### Code

Font: Google Sans Code

| Style   | Size (px) | Weight | Line height (px) | Letter spacing |
|---------|-----------|--------|------------------|----------------|
| Code/LG | 16        | 400    | 24               | 0%             |
| Code/MD | 14        | 400    | 20               | 0%             |
| Code/SM | 12        | 400    | 18               | 0%             |
| Code/XS | 10        | 400    | 14               | 0%             |

## 7. OpenType Features

| Token                     | OpenType |
|---------------------------|----------|
| font/feature/tabular      | tnum     |
| font/feature/proportional | pnum     |
| font/feature/lining       | lnum     |
| font/feature/slashed-zero | zero     |
| font/feature/ligatures    | liga     |
| font/feature/kerning      | kern     |

Finansal tablolarda `font-variant-numeric: tabular-nums lining-nums;` kullanılması önerilir. Font desteği doğrulanmalıdır.

## 8. Variable Font Axes

| Axis | Açıklama        |
|------|-----------------|
| wght | Ağırlık         |
| wdth | Genişlik        |
| opsz | Optik boyut     |
| GRAD | Görsel yoğunluk |
| ROND | Yuvarlaklık     |
| slnt | Eğim            |

Ağırlık dışındaki eksenler varsayılan değerlerinde bırakılmalıdır. Bu liste aday eksenleri gösterir; gerçek font dosyasındaki destek ve aralıklar doğrulanmamıştır.

## 9. Figma Organizasyonu

``` text
Typography
├── Primitives
│   ├── Font Family
│   ├── Font Size
│   ├── Font Weight
│   ├── Line Height
│   ├── Letter Spacing
│   ├── Font Features
│   └── Variable Axes
└── Text Styles
    ├── Display
    ├── Heading
    ├── Body
    ├── Label
    ├── Caption
    └── Code
```

Primitive değerleri Figma Variables, birleşik stilleri Figma Text Styles olarak tanımla. Desteklenmeyen özellikleri kod tarafında uygula.

## 10. Temel Standartlar

| Özellik             | Standart                                  |
|---------------------|-------------------------------------------|
| Primary font        | Google Sans Flex                          |
| Monospace           | Google Sans Code                          |
| Default size        | 14 px                                     |
| Default weight      | 400                                       |
| Default line height | 20 px                                     |
| Button weight       | 500                                       |
| Heading weight      | 600                                       |
| Minimum size        | 10 px (yalnızca kritik olmayan etiketler) |
| Maximum size        | 64 px                                     |
| Modes               | Default                                   |

## 11. Uygulama ve doğrulama

- Uzun metinlerde 16 px kullan.
- Web tarafında font boyutlarını rem, letter spacing değerlerini em ile ifade et.
- 10 px boyutunu kritik bilgilerde kullanma.
- Türkçe karakterleri, para birimi simgelerini, rakam hizalamasını ve metin büyütmeyi gerçek ekranlarda test et.
- Font eksenleri, ağırlık aralıkları ve OpenType özellikleri henüz doğrulanmadı.
- Code stillerinde önceki tabloda belirtilmeyen letter spacing için 0% varsayıldı.
- Semantic line height değerleri piksel cinsinden bağımsız stil değerleridir; primitive yüzdelerle birebir eşleşmeleri zorunlu değildir.
