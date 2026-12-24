# Suna --- Opacity & Transparency Tokens

Payhuz · Foundation 11/11 · Taslak. Primitive değerler temadan bağımsız, semantik eşleşmeler Light/Dark modlarına bağlıdır.

## 1. Primitive Opacity

  Token           Percentage   CSS    HEX Alpha
  --------------- ------------ ------ -----------
  `opacity/0`     0%           0.0    00
  `opacity/2`     2%           0.02   05
  `opacity/4`     4%           0.04   0A
  `opacity/5`     5%           0.05   0D
  `opacity/6`     6%           0.06   0F
  `opacity/8`     8%           0.08   14
  `opacity/10`    10%          0.1    1A
  `opacity/12`    12%          0.12   1F
  `opacity/15`    15%          0.15   26
  `opacity/16`    16%          0.16   29
  `opacity/18`    18%          0.18   2E
  `opacity/20`    20%          0.2    33
  `opacity/24`    24%          0.24   3D
  `opacity/25`    25%          0.25   40
  `opacity/28`    28%          0.28   47
  `opacity/30`    30%          0.3    4D
  `opacity/32`    32%          0.32   52
  `opacity/35`    35%          0.35   59
  `opacity/36`    36%          0.36   5C
  `opacity/40`    40%          0.4    66
  `opacity/42`    42%          0.42   6B
  `opacity/45`    45%          0.45   73
  `opacity/48`    48%          0.48   7A
  `opacity/50`    50%          0.5    80
  `opacity/55`    55%          0.55   8C
  `opacity/60`    60%          0.6    99
  `opacity/64`    64%          0.64   A3
  `opacity/65`    65%          0.65   A6
  `opacity/70`    70%          0.7    B3
  `opacity/75`    75%          0.75   BF
  `opacity/80`    80%          0.8    CC
  `opacity/85`    85%          0.85   D9
  `opacity/90`    90%          0.9    E6
  `opacity/95`    95%          0.95   F2
  `opacity/100`   100%         1.0    FF

35 token; 18, 28, 36 ve 42 önceki shadow sistemi için eklenmiştir.

## 2. Semantic Opacity

  Token                             Alias         Value
  --------------------------------- ------------- -------
  opacity/semantic/transparent      opacity/0     0.0
  opacity/semantic/barely-visible   opacity/4     0.04
  opacity/semantic/subtle           opacity/8     0.08
  opacity/semantic/soft             opacity/12    0.12
  opacity/semantic/muted            opacity/24    0.24
  opacity/semantic/faint            opacity/40    0.4
  opacity/semantic/medium           opacity/50    0.5
  opacity/semantic/disabled         opacity/50    0.5
  opacity/semantic/secondary        opacity/60    0.6
  opacity/semantic/strong           opacity/80    0.8
  opacity/semantic/almost-opaque    opacity/95    0.95
  opacity/semantic/opaque           opacity/100   1.0

## 3. Opacity vs. Alpha

Element opacity tüm alt içeriği etkiler; color alpha yalnızca ilgili rengi etkiler. Hover, pressed, backdrop, glass, shadow ve chart area için alpha; fade için element opacity; secondary text için semantic color kullanılır. Opacity \< 1 stacking context oluşturur.

## 4. Interactive State

  Token                              Light (%)   Dark (%)
  ---------------------------------- ----------- ----------
  `opacity/state/default`            0           0
  `opacity/state/hover`              4           8
  `opacity/state/pressed`            8           12
  `opacity/state/selected`           8           16
  `opacity/state/selected-hover`     12          20
  `opacity/state/selected-pressed`   16          24
  `opacity/state/focus`              0           0
  `opacity/state/disabled`           50          50
  `opacity/state/dragging`           80          80
  `opacity/state/readonly`           100         100
  `opacity/state/loading`            100         100

Focus görünürlüğü border ve focus ring ile sağlanır. Disabled ve dragging gerektiğinde element opacity kullanır.

## 5. State Layer Colors

  Token                 Light     Dark
  --------------------- --------- ---------
  state-layer/neutral   #171717   #FFFFFF
  state-layer/brand     #2563EB   #60A5FA
  state-layer/success   #15803D   #4ADE80
  state-layer/error     #B91C1C   #F87171
  state-layer/warning   #92400E   #FBBF24
  state-layer/info      #1D4ED8   #60A5FA
  state-layer/inverse   #FFFFFF   #171717

Mevcut Color Tokens foreground/brand aliasları kullanılır; yeni palet oluşturulmaz.

## 6. Disabled & Read-only

  Token                         \%
  ----------------------------- -----
  opacity/disabled/default      50
  opacity/disabled/icon         40
  opacity/disabled/decoration   40
  opacity/disabled/image        50
  opacity/readonly/content      100
  opacity/readonly/icon         100

Disabled renkleri ile fallback opacity birlikte uygulanmaz. Read-only finansal veriler tamamen okunabilir kalır.

## 7. Overlay & Backdrop

  Token                           Light (%)   Dark (%)
  ------------------------------- ----------- ----------
  `opacity/backdrop/subtle`       16          24
  `opacity/backdrop/drawer`       32          48
  `opacity/backdrop/modal`        48          60
  `opacity/backdrop/dialog`       48          60
  `opacity/backdrop/command`      40          50
  `opacity/backdrop/critical`     60          80
  `opacity/backdrop/image`        40          40
  `opacity/backdrop/fullscreen`   80          90

Siyah backdrop, opak modal içeriği. Nested backdrop birleşimini Overlay Manager kontrol eder.

## 8. Surface Transparency

  Token                        \%
  ---------------------------- -----
  opacity/surface/subtle       60
  opacity/surface/soft         70
  opacity/surface/medium       80
  opacity/surface/strong       90
  opacity/surface/solid-like   95
  opacity/surface/opaque       100

Dashboard kartları, tablolar, inputlar ve finansal modallar opaktır.

## 9. Backdrop Blur

  Token       px
  ----------- ----
  blur/none   0
  blur/2xs    2
  blur/xs     4
  blur/sm     8
  blur/md     12
  blur/lg     16
  blur/xl     24
  blur/2xl    32
  blur/3xl    48
  blur/4xl    64

Gerektiğinde varsayılan blur 12 px; yoğun efektlerden kaçınılır.

## 10. Glass Surface Presets

  Preset           Light %   Dark %   Blur px
  ---------------- --------- -------- ---------
  glass/subtle     60        70       8
  glass/default    80        85       12
  glass/strong     90        90       16
  glass/header     90        95       12
  glass/floating   80        85       24
  glass/overlay    70        80       32

Örnek: `background: rgb(255 255 255 / .8); backdrop-filter: blur(12px);` Blur güvenlik mekanizması değildir.

## 11. Shadow Transparency

  --------------------------------------------------------------------------------
  Shadow         Light primary   Light secondary   Dark primary   Dark secondary
  -------------- --------------- ----------------- -------------- ----------------
  none           0               ---               0              ---

  2xs            4               ---               16             ---

  xs             6               ---               20             ---

  sm             6               4                 24             12

  md             8               4                 30             16

  lg             10              4                 36             20

  xl             12              6                 42             24

  2xl            18              6                 48             28
  --------------------------------------------------------------------------------

  Token                         Light (%)   Dark (%)
  ----------------------------- ----------- ----------
  `opacity/shadow/inner/none`   0           0
  `opacity/shadow/inner/xs`     4           16
  `opacity/shadow/inner/sm`     6           24
  `opacity/shadow/inner/md`     8           32

## 12. Chart & Data Visualization

  Token                             Light (%)   Dark (%)
  --------------------------------- ----------- ----------
  `opacity/chart/line`              100         100
  `opacity/chart/bar`               100         100
  `opacity/chart/area`              12          16
  `opacity/chart/area-secondary`    8           12
  `opacity/chart/grid`              8           12
  `opacity/chart/grid-strong`       16          20
  `opacity/chart/axis`              24          32
  `opacity/chart/crosshair`         40          50
  `opacity/chart/hover`             8           12
  `opacity/chart/inactive-series`   24          32
  `opacity/chart/selection`         16          20
  `opacity/chart/forecast`          50          60
  `opacity/chart/confidence-band`   12          16
  `opacity/chart/point`             100         100

Kritik seriler renk, çizgi biçimi, etiket ve legend ile de ayırt edilir.

## 13. Loading & Skeleton

  Token                             Light (%)   Dark (%)
  --------------------------------- ----------- ----------
  `opacity/skeleton/base`           8           12
  `opacity/skeleton/highlight`      16          24
  `opacity/loading/pulse-min`       40          40
  `opacity/loading/pulse-max`       100         100
  `opacity/loading/content`         60          60
  `opacity/loading/spinner`         100         100
  `opacity/loading/spinner-track`   16          24
  `opacity/loading/overlay`         60          70
  `opacity/progress/track`          12          16
  `opacity/progress/indicator`      100         100

Shimmer 1500 ms linear; pulse 1000 ms ease-in-out. Reduced motion: statik gösterge ve erişilebilir yüklenme bildirimi.

## 14. Status Background

  Token                       Light (%)   Dark (%)
  --------------------------- ----------- ----------
  `opacity/status/subtle`     4           8
  `opacity/status/default`    8           16
  `opacity/status/strong`     12          24
  `opacity/status/emphasis`   16          32

Dinamik tint değerleri mevcut sabit status renklerinin yerine otomatik geçmez.

## 15. Component Opacity

  Component                 Light %   Dark %   Type
  ------------------------- --------- -------- ------------------
  Accordion/Header/Hover    4         8        Alpha
  Alert/Background          8         16       Alpha tint
  Avatar/Disabled           50        50       Element fallback
  Badge/Background          8         16       Alpha tint
  Button/Disabled           50        50       Element fallback
  Button/Ghost/Hover        4         8        Alpha
  Button/Ghost/Pressed      8         12       Alpha
  Button/Outline/Hover      4         8        Alpha
  Button/Primary            100       100      Element
  Calendar/Day/Disabled     50        50       Element fallback
  Calendar/Day/Hover        4         8        Alpha
  Card/Default              100       100      Element
  Card/Hover                4         8        Alpha
  Card/Selected             8         16       Alpha
  Checkbox/Disabled         50        50       Element fallback
  Chip/Hover                4         8        Alpha
  Chip/Selected             8         16       Alpha
  Command-Menu/Backdrop     40        50       Alpha
  Critical-Alert/Backdrop   60        80       Alpha
  Dialog/Backdrop           48        60       Alpha
  Drag-Preview              80        80       Element
  Drawer/Backdrop           32        48       Alpha
  Drawer/Surface            100       100      Alpha
  Dropdown/Item/Disabled    50        50       Element fallback
  Dropdown/Item/Hover       4         8        Alpha
  Dropdown/Item/Selected    8         16       Alpha
  File-Upload/Drag-Over     8         16       Alpha
  Header/Glass              90        95       Alpha
  Icon-Button/Disabled      50        50       Element fallback
  Icon-Button/Hover         4         8        Alpha
  Input/Default             100       100      Element
  Input/Disabled            50        50       Element fallback
  Input/Placeholder         100       100      Semantic color
  Input/Readonly            100       100      Element
  Modal/Backdrop            48        60       Alpha
  Modal/Surface             100       100      Alpha
  Popover/Surface           100       100      Alpha
  Progress/Track            12        16       Alpha
  Radio/Disabled            50        50       Element fallback
  Scrollbar/Thumb           24        32       Alpha
  Scrollbar/Thumb/Hover     40        48       Alpha
  Select/Disabled           50        50       Element fallback
  Sidebar/Item/Active       8         16       Alpha
  Sidebar/Item/Hover        4         8        Alpha
  Skeleton/Base             8         12       Alpha
  Skeleton/Highlight        16        24       Alpha
  Slider/Disabled           50        50       Element fallback
  Slider/Track              16        24       Alpha
  Switch/Disabled           50        50       Element fallback
  Table/Row/Dragging        80        80       Element
  Table/Row/Hover           4         8        Alpha
  Table/Row/Selected        8         16       Alpha
  Tabs/Item/Disabled        50        50       Element fallback
  Tabs/Item/Hover           4         8        Alpha
  Textarea/Disabled         50        50       Element fallback
  Toast/Surface             100       100      Alpha
  Tooltip/Surface           100       100      Alpha

Gerçek eşleşme sayısı: 57. Önceki yanıttaki 58 sayısı listeyle uyuşmuyordu.

## 16. Motion Opacity

  Token                         From           To             ms
  ----------------------------- -------------- -------------- ------
  opacity/motion/fade-in        0              1              300
  opacity/motion/fade-out       1              0              200
  opacity/motion/scale-in       0              1              300
  opacity/motion/scale-out      1              0              200
  opacity/motion/slide-in       0              1              300
  opacity/motion/slide-out      1              0              200
  opacity/motion/backdrop-in    0              Target alpha   200
  opacity/motion/backdrop-out   Target alpha   0              200
  opacity/motion/pulse          1              0.4 → 1        1000
  opacity/motion/stagger-in     0              1              250

Opacity 0 tek başına focus veya pointer etkileşimini engellemez.

## 17. Composition Rules

İç içe element opacity: 0.8 × 0.5 = 0.4. Aynı renk backdrop birleşimi: alpha = 1 − (1 − a)(1 − b). İki %48 backdrop yaklaşık %73 karartma üretir.

## 18. Color Alpha Examples

`#2563EB` + %12 = `#2563EB1F` = `rgba(37, 99, 235, 0.12)`. HEX8 alpha = round(alpha × 255). Token ölçeği dışındaki değerler yeni token kararı gerektirir. Önizlemeler statik örneklere dönüştürülmüştür.

## 19. Accessibility

Normal metin 4.5:1, büyük metin ve gerekli non-text contrast 3:1. Kontrast gerçek birleşik arka plan üzerinde ölçülür. Kritik finansal veri, read-only içerik ve focus tam görünür kalır. Status renk + metin veya ikon ile iletilir. Reduced transparency için opak alternatif, forced colors için sistem renkleri, reduced motion için statik yüklenme göstergesi sağlanır.

## 20. CSS Implementation

``` css
:root {
  --opacity-0: 0.0;
  --opacity-2: 0.02;
  --opacity-4: 0.04;
  --opacity-5: 0.05;
  --opacity-6: 0.06;
  --opacity-8: 0.08;
  --opacity-10: 0.1;
  --opacity-12: 0.12;
  --opacity-15: 0.15;
  --opacity-16: 0.16;
  --opacity-18: 0.18;
  --opacity-20: 0.2;
  --opacity-24: 0.24;
  --opacity-25: 0.25;
  --opacity-28: 0.28;
  --opacity-30: 0.3;
  --opacity-32: 0.32;
  --opacity-35: 0.35;
  --opacity-36: 0.36;
  --opacity-40: 0.4;
  --opacity-42: 0.42;
  --opacity-45: 0.45;
  --opacity-48: 0.48;
  --opacity-50: 0.5;
  --opacity-55: 0.55;
  --opacity-60: 0.6;
  --opacity-64: 0.64;
  --opacity-65: 0.65;
  --opacity-70: 0.7;
  --opacity-75: 0.75;
  --opacity-80: 0.8;
  --opacity-85: 0.85;
  --opacity-90: 0.9;
  --opacity-95: 0.95;
  --opacity-100: 1.0;
  --surface-rgb: 255 255 255;
  --state-neutral-rgb: 23 23 23;
  --opacity-disabled: var(--opacity-50);
  --opacity-hover: var(--opacity-4);
  --opacity-pressed: var(--opacity-8);
  --opacity-selected: var(--opacity-8);
  --opacity-backdrop-subtle: var(--opacity-16);
  --opacity-backdrop-drawer: var(--opacity-32);
  --opacity-backdrop-modal: var(--opacity-48);
  --opacity-backdrop-dialog: var(--opacity-48);
  --opacity-backdrop-command: var(--opacity-40);
  --opacity-backdrop-critical: var(--opacity-60);
  --opacity-backdrop-image: var(--opacity-40);
  --opacity-backdrop-fullscreen: var(--opacity-80);
  --opacity-glass-header: .90;
  --blur-glass-header: 12px;
  --opacity-skeleton-base: .08;
  --opacity-skeleton-highlight: .16;
  --opacity-pulse-min: .4;
  --opacity-pulse-max: 1;
}
[data-theme="dark"] {
  --surface-rgb: 23 23 23;
  --state-neutral-rgb: 255 255 255;
  --opacity-hover: .08;
  --opacity-pressed: .12;
  --opacity-selected: .16;
  --opacity-backdrop-subtle: var(--opacity-24);
  --opacity-backdrop-drawer: var(--opacity-48);
  --opacity-backdrop-modal: var(--opacity-60);
  --opacity-backdrop-dialog: var(--opacity-60);
  --opacity-backdrop-command: var(--opacity-50);
  --opacity-backdrop-critical: var(--opacity-80);
  --opacity-backdrop-image: var(--opacity-40);
  --opacity-backdrop-fullscreen: var(--opacity-90);
  --opacity-glass-header: .95;
  --opacity-skeleton-base: .12;
  --opacity-skeleton-highlight: .24;
}
.interactive-item:hover { background-color: rgb(var(--state-neutral-rgb) / var(--opacity-hover)); }
.interactive-item:active { background-color: rgb(var(--state-neutral-rgb) / var(--opacity-pressed)); }
.modal-backdrop { background-color: rgb(0 0 0 / var(--opacity-backdrop-modal)); z-index: var(--layer-backdrop-modal); }
.modal { opacity: 1; z-index: var(--layer-modal); }
.opacity-disabled:disabled { opacity: var(--opacity-disabled); }
.glass-header { background-color: rgb(var(--surface-rgb)); }
@supports (backdrop-filter: blur(12px)) {
 .glass-header { background-color: rgb(var(--surface-rgb) / var(--opacity-glass-header)); backdrop-filter: blur(var(--blur-glass-header)); }
}
@media (prefers-reduced-transparency: reduce) {
 .glass-header, .glass-surface { background-color: rgb(var(--surface-rgb)); backdrop-filter: none; }
}
[data-transparency="reduced"] .glass-header, [data-transparency="reduced"] .glass-surface { background-color: rgb(var(--surface-rgb)); backdrop-filter: none; }
@media (prefers-reduced-motion: reduce) { .skeleton, .loading-pulse { animation: none; } }
@media (forced-colors: active) {
 .glass-header, .glass-surface { background: Canvas; backdrop-filter: none; }
 .opacity-disabled:disabled { opacity: 1; color: GrayText; }
}
```

Reduced transparency medya sorgusu desteği değişebilir; manuel seçenek sağlanabilir.

## 21. TypeScript Implementation

``` typescript
export const opacity = {
  0: 0.0,
  2: 0.02,
  4: 0.04,
  5: 0.05,
  6: 0.06,
  8: 0.08,
  10: 0.1,
  12: 0.12,
  15: 0.15,
  16: 0.16,
  18: 0.18,
  20: 0.2,
  24: 0.24,
  25: 0.25,
  28: 0.28,
  30: 0.3,
  32: 0.32,
  35: 0.35,
  36: 0.36,
  40: 0.4,
  42: 0.42,
  45: 0.45,
  48: 0.48,
  50: 0.5,
  55: 0.55,
  60: 0.6,
  64: 0.64,
  65: 0.65,
  70: 0.7,
  75: 0.75,
  80: 0.8,
  85: 0.85,
  90: 0.9,
  95: 0.95,
  100: 1.0,
} as const;
export type OpacityToken = keyof typeof opacity;
export function withAlpha(hex: string, token: OpacityToken): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error("Expected a six-digit HEX color");
  const alpha = Math.round(opacity[token] * 255).toString(16).padStart(2, "0");
  return `${hex}${alpha}`.toUpperCase();
}
// withAlpha("#2563EB", 12) => #2563EB1F
// withAlpha("#000000", 48) => #0000007A
// withAlpha("#FFFFFF", 90) => #FFFFFFE6
```

## 22. Figma Variables

  Collection          Type             Modes
  ------------------- ---------------- -------------
  Primitive Opacity   Number           Default
  Semantic Opacity    Number           Default
  State Opacity       Number           Light, Dark
  State Layer         Color            Light, Dark
  Disabled            Number           Default
  Backdrop            Number           Light, Dark
  Surface             Number           Default
  Blur                Number           Default
  Glass               Number / Color   Light, Dark
  Shadow              Number           Light, Dark
  Chart               Number           Light, Dark
  Loading             Number           Light, Dark
  Status              Number           Light, Dark
  Motion              Number           Default
  Components          Number / Color   Light, Dark

Opacity/Primitives, Semantic, State, State-Layer, Disabled, Backdrop, Surface, Blur, Glass, Shadow/Outer, Shadow/Inner, Chart, Loading, Skeleton, Status, Motion, Components. Normalize 0--1; Figma property binding doğrulanmalıdır. Dinamik alpha renkleri üretim aşamasında hesaplanır.

## 23. Suna Standards

35 primitive, 12 semantic, 11 state, 7 state layer, 6 disabled/readonly, 8 backdrop, 6 surface, 10 blur, 6 glass, 14 chart, 10 loading, 4 status, 57 component, 10 motion. Default 100%; hover 4/8%; pressed 8/12%; disabled fallback 50%; modal backdrop 48/60%; glass blur 12px; chart area 12/16%. Responsive bağımlılığı yok.

Foundation 11/11 tanımlandı. Sonraki aşama: tek kaynaklı JSON/alias/CSS/TypeScript mimarisi, Figma Variables & Styles, component library, patterns, Suna UI, documentation ve QA.

Not: Önceki değerler korunmuştur; component sayısı gerçek listeye göre düzeltilmiştir. İnteraktif örnekler statiktir. Kontrast, tarayıcı performansı, Figma binding ve bileşen testleri yapılmamıştır.
