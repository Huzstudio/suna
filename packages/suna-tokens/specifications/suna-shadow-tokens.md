# Suna Design System --- Shadows & Elevation Tokens

Payhuz için minimalist gölge sistemi. Normal kartlarda border, yükseltilmiş yüzeylerde shadow kullanılır.

## 1. Primitive Shadows

Tüm katmanlarda X = 0 px, renk = `#000000`. Geometri iki temada aynıdır.

  ----------------------------------------------------------------------------------------------
  Token               Katman     Y (px)   Blur (px)   Spread (px)   Light opacity   Dark opacity
  --------------- ---------- ---------- ----------- ------------- --------------- --------------
  `shadow/none`          ---          0           0             0              0%             0%

  `shadow/2xs`             1          1           2             0              4%            16%

  `shadow/xs`              1          1           3             0              6%            20%

  `shadow/sm`              1          2           4            -1              6%            24%

  `shadow/sm`              2          1           2             0              4%            12%

  `shadow/md`              1          4           8            -2              8%            30%

  `shadow/md`              2          2           4            -2              4%            16%

  `shadow/lg`              1          8          16            -4             10%            36%

  `shadow/lg`              2          4           6            -2              4%            20%

  `shadow/xl`              1         16          32            -8             12%            42%

  `shadow/xl`              2          6          12            -4              6%            24%

  `shadow/2xl`             1         24          48           -12             18%            48%

  `shadow/2xl`             2          8          16            -4              6%            28%
  ----------------------------------------------------------------------------------------------

## 2. Light & Dark CSS

``` css
[data-theme="light"] {
  --shadow-none: none;
  --shadow-2xs: 0 1px 2px 0px rgba(0, 0, 0, 0.04);
  --shadow-xs: 0 1px 3px 0px rgba(0, 0, 0, 0.06);
  --shadow-sm: 0 2px 4px -1px rgba(0, 0, 0, 0.06), 0 1px 2px 0px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 4px 8px -2px rgba(0, 0, 0, 0.08), 0 2px 4px -2px rgba(0, 0, 0, 0.04);
  --shadow-lg: 0 8px 16px -4px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.04);
  --shadow-xl: 0 16px 32px -8px rgba(0, 0, 0, 0.12), 0 6px 12px -4px rgba(0, 0, 0, 0.06);
  --shadow-2xl: 0 24px 48px -12px rgba(0, 0, 0, 0.18), 0 8px 16px -4px rgba(0, 0, 0, 0.06);
}
[data-theme="dark"] {
  --shadow-none: none;
  --shadow-2xs: 0 1px 2px 0px rgba(0, 0, 0, 0.16);
  --shadow-xs: 0 1px 3px 0px rgba(0, 0, 0, 0.2);
  --shadow-sm: 0 2px 4px -1px rgba(0, 0, 0, 0.24), 0 1px 2px 0px rgba(0, 0, 0, 0.12);
  --shadow-md: 0 4px 8px -2px rgba(0, 0, 0, 0.3), 0 2px 4px -2px rgba(0, 0, 0, 0.16);
  --shadow-lg: 0 8px 16px -4px rgba(0, 0, 0, 0.36), 0 4px 6px -2px rgba(0, 0, 0, 0.2);
  --shadow-xl: 0 16px 32px -8px rgba(0, 0, 0, 0.42), 0 6px 12px -4px rgba(0, 0, 0, 0.24);
  --shadow-2xl: 0 24px 48px -12px rgba(0, 0, 0, 0.48), 0 8px 16px -4px rgba(0, 0, 0, 0.28);
}
```

Dark mode yüzey ve border kontrastı mevcut renk tokenlarıyla sağlanır.

## 3. Elevation

  Token           Shadow alias    Kullanım
  --------------- --------------- -----------------------------
  `elevation/0`   `shadow/none`   Canvas, temel yüzey
  `elevation/1`   `shadow/2xs`    Kontroller
  `elevation/2`   `shadow/sm`     Yükseltilmiş kartlar
  `elevation/3`   `shadow/md`     Dropdown, popover
  `elevation/4`   `shadow/lg`     Floating panel, toast
  `elevation/5`   `shadow/xl`     Modal, dialog, drawer
  `elevation/6`   `shadow/2xl`    Command menu, büyük overlay

Elevation görsel derinliktir; z-index bağımsızdır.

## 4. Semantic Shadows

  Token                        Alias
  ---------------------------- ---------------
  `shadow/semantic/flat`       `shadow/none`
  `shadow/semantic/subtle`     `shadow/2xs`
  `shadow/semantic/control`    `shadow/xs`
  `shadow/semantic/raised`     `shadow/sm`
  `shadow/semantic/floating`   `shadow/md`
  `shadow/semantic/overlay`    `shadow/lg`
  `shadow/semantic/dialog`     `shadow/xl`
  `shadow/semantic/topmost`    `shadow/2xl`

## 5. Component Shadows

  Component token                              Shadow alias
  -------------------------------------------- ---------------
  `shadow/component/button/primary`            `shadow/xs`
  `shadow/component/button/secondary`          `shadow/2xs`
  `shadow/component/button/ghost`              `shadow/none`
  `shadow/component/button/outline`            `shadow/none`
  `shadow/component/button/destructive`        `shadow/xs`
  `shadow/component/button/disabled`           `shadow/none`
  `shadow/component/button/pressed`            `shadow/none`
  `shadow/component/icon-button`               `shadow/none`
  `shadow/component/input`                     `shadow/none`
  `shadow/component/textarea`                  `shadow/none`
  `shadow/component/select`                    `shadow/none`
  `shadow/component/checkbox`                  `shadow/none`
  `shadow/component/radio`                     `shadow/none`
  `shadow/component/switch/track`              `shadow/none`
  `shadow/component/switch/thumb`              `shadow/xs`
  `shadow/component/card/default`              `shadow/none`
  `shadow/component/card/raised`               `shadow/sm`
  `shadow/component/card/hover`                `shadow/md`
  `shadow/component/table`                     `shadow/none`
  `shadow/component/sidebar`                   `shadow/none`
  `shadow/component/header`                    `shadow/none`
  `shadow/component/header/sticky`             `shadow/sm`
  `shadow/component/dropdown`                  `shadow/md`
  `shadow/component/popover`                   `shadow/md`
  `shadow/component/tooltip`                   `shadow/sm`
  `shadow/component/context-menu`              `shadow/md`
  `shadow/component/modal`                     `shadow/xl`
  `shadow/component/dialog`                    `shadow/xl`
  `shadow/component/drawer`                    `shadow/xl`
  `shadow/component/toast`                     `shadow/lg`
  `shadow/component/alert`                     `shadow/none`
  `shadow/component/tabs`                      `shadow/none`
  `shadow/component/segmented-control/thumb`   `shadow/xs`
  `shadow/component/accordion`                 `shadow/none`
  `shadow/component/avatar`                    `shadow/none`
  `shadow/component/badge`                     `shadow/none`
  `shadow/component/skeleton`                  `shadow/none`
  `shadow/component/progress`                  `shadow/none`
  `shadow/component/slider/thumb`              `shadow/sm`
  `shadow/component/calendar`                  `shadow/md`
  `shadow/component/command-menu`              `shadow/2xl`
  `shadow/component/floating-action`           `shadow/lg`
  `shadow/component/floating-panel`            `shadow/lg`
  `shadow/component/code/block`                `shadow/none`
  `shadow/component/file-upload`               `shadow/none`
  `shadow/component/drag-preview`              `shadow/lg`

## 6. Inner Shadows

  -------------------------------------------------------------------------------------------------
  Token                   Light CSS                            Dark CSS
  ----------------------- ------------------------------------ ------------------------------------
  `shadow/inner/none`     `none`                               `none`

  `shadow/inner/xs`       `inset 0 1px 2px rgba(0,0,0,0.04)`   `inset 0 1px 2px rgba(0,0,0,0.16)`

  `shadow/inner/sm`       `inset 0 2px 4px rgba(0,0,0,0.06)`   `inset 0 2px 4px rgba(0,0,0,0.24)`

  `shadow/inner/md`       `inset 0 4px 8px rgba(0,0,0,0.08)`   `inset 0 4px 8px rgba(0,0,0,0.32)`
  -------------------------------------------------------------------------------------------------

## 7. Focus & Interaction

  Token                           Değer
  ------------------------------- ---------------------------
  `shadow/interaction/default`    `shadow/xs`
  `shadow/interaction/hover`      `shadow/sm`
  `shadow/interaction/pressed`    `shadow/none`
  `shadow/interaction/disabled`   `shadow/none`
  `shadow/focus/width`            2 px
  `shadow/focus/offset`           2 px
  `shadow/focus/color`            `border/focus`
  `shadow/focus/error`            `status/error/foreground`

Klavye navigasyonu için `:focus-visible` korunmalıdır. Focus ring dekoratif gölgelerden bağımsızdır.

## 8. Shadow Playground referansı

Varsayılan örnek: X 0, Y 8, Blur 16, Spread -4 px, opacity %10, radius 16 px. Bu örnek tek katmanlıdır; tam `shadow/lg` iki katmanlıdır.

## 9. Figma organizasyonu

``` text
Shadows
├── Primitives
├── Semantic
├── Elevation
├── Inner
├── Interaction
├── Focus
└── Components
```

Birleşik gölgeler Effect Styles olarak oluşturulur. Desteklenen renk ve sayısal değerler Variables üzerinden beslenir. Light ve Dark için uygun effect stilleri veya desteklenen mode bağlantıları kullanılır. Component tokenları primitive/semantic alias eşleşmelerini takip eder.

## 10. Standartlar

  Özellik                    Standart
  -------------------------- -------------
  Primitive shadows          8
  Semantic shadows           8
  Elevation levels           7
  Component shadows          46
  Inner shadows              4
  Dekoratif shadow katmanı   Maksimum 2
  Shadow color               `#000000`
  Default card               None
  Default button             XS
  Default dropdown           MD
  Default modal              XL
  Theme modes                Light, Dark
  Responsive bağımlılığı     Yok

**Doğrulama notu:** Gölge değerleri gerçek Payhuz ekranlarında ve Figma--CSS eşleşmesinde henüz test edilmedi. Inner shadow değerleri önceki yaklaşık HEX gösterimi yerine kesin opacity değerleriyle ifade edilmiştir. Hover örneğinde tek katman yerine tam `shadow/sm` tokenı esas alınır.
