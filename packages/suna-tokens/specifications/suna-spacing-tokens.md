# Suna Design System --- Spacing Tokens

Payhuz için 4 px tabanlı spacing sistemi. Tüm değerler aksi belirtilmedikçe px cinsindedir. REM hesaplamaları 16 px kök font boyutuna dayanır.

## 1. Primitive Spacing

  Token            px    rem
  ---------------- ----- --------
  `spacing/0`      0     0
  `spacing/0.25`   1     0.0625
  `spacing/0.5`    2     0.125
  `spacing/1`      4     0.25
  `spacing/1.5`    6     0.375
  `spacing/2`      8     0.5
  `spacing/2.5`    10    0.625
  `spacing/3`      12    0.75
  `spacing/3.5`    14    0.875
  `spacing/4`      16    1
  `spacing/5`      20    1.25
  `spacing/6`      24    1.5
  `spacing/7`      28    1.75
  `spacing/8`      32    2
  `spacing/9`      36    2.25
  `spacing/10`     40    2.5
  `spacing/12`     48    3
  `spacing/14`     56    3.5
  `spacing/16`     64    4
  `spacing/18`     72    4.5
  `spacing/20`     80    5
  `spacing/24`     96    6
  `spacing/28`     112   7
  `spacing/32`     128   8
  `spacing/40`     160   10
  `spacing/48`     192   12
  `spacing/64`     256   16

## 2. Semantic Spacing

  Token          px    Primitive alias
  -------------- ----- -----------------
  `space/none`   0     `spacing/0`
  `space/3xs`    2     `spacing/0.5`
  `space/2xs`    4     `spacing/1`
  `space/xs`     8     `spacing/2`
  `space/sm`     12    `spacing/3`
  `space/md`     16    `spacing/4`
  `space/lg`     24    `spacing/6`
  `space/xl`     32    `spacing/8`
  `space/2xl`    48    `spacing/12`
  `space/3xl`    64    `spacing/16`
  `space/4xl`    96    `spacing/24`
  `space/5xl`    128   `spacing/32`

## 3. Component Spacing

## Button

  Token                Small   Medium   Large
  -------------------- ------- -------- -------
  `button/padding-x`   12      16       20
  `button/padding-y`   6       8        12
  `button/icon-gap`    6       8        8

## Input

  Token                Small   Medium   Large
  -------------------- ------- -------- -------
  `input/padding-x`    12      12       16
  `input/padding-y`    6       8        12
  `input/icon-gap`     6       8        8
  `input/label-gap`    6       8        8
  `input/helper-gap`   4       6        8

## Card

  Token                     px
  ------------------------- ----
  `card/padding/compact`    16
  `card/padding/default`    24
  `card/padding/spacious`   32
  `card/header-gap`         8
  `card/content-gap`        16
  `card/footer-gap`         24
  `card/grid-gap`           24

## Diğer bileşenler

  Token                       px
  --------------------------- ----
  `badge/padding-x`           8
  `badge/padding-y`           4
  `badge/icon-gap`            4
  `checkbox/gap`              8
  `radio/gap`                 8
  `switch/gap`                8
  `tooltip/padding-x`         12
  `tooltip/padding-y`         8
  `tooltip/offset`            8
  `dropdown/padding`          4
  `dropdown/item-padding-x`   12
  `dropdown/item-padding-y`   8
  `dropdown/item-gap`         8
  `dropdown/offset`           4
  `modal/padding`             24
  `modal/header-gap`          8
  `modal/content-gap`         24
  `modal/footer-gap`          12
  `toast/padding`             16
  `toast/icon-gap`            12
  `toast/stack-gap`           8
  `tabs/gap`                  24
  `tabs/padding-x`            12
  `tabs/padding-y`            12
  `avatar/stack-overlap`      8
  `breadcrumb/gap`            8
  `pagination/gap`            4
  `accordion/padding`         16
  `accordion/content-gap`     12
  `separator/margin`          16
  `empty-state/padding`       48
  `empty-state/gap`           16

## 4. Table Spacing

  Token                      Compact   Default   Comfortable
  -------------------------- --------- --------- -------------
  `table/cell-padding-x`     12        16        20
  `table/cell-padding-y`     8         12        16
  `table/header-padding-x`   12        16        20
  `table/header-padding-y`   8         12        16
  `table/cell-gap`           8         8         12
  `table/action-gap`         4         8         8

## 5. Layout Spacing

  Token                          Mobile   Tablet   Desktop
  ------------------------------ -------- -------- ---------
  `layout/page-padding`          16       24       32
  `layout/section-gap`           24       32       40
  `layout/grid-gap`              16       20       24
  `layout/header-padding-x`      16       24       32
  `layout/header-padding-y`      12       16       16
  `layout/sidebar-padding`       12       12       16
  `layout/sidebar-item-gap`      4        4        4
  `layout/sidebar-section-gap`   24       24       24
  `layout/content-gap`           16       24       24

## 6. Stack & Inline Spacing

  Stack token   Inline token   px
  ------------- -------------- ----
  `stack/2xs`   `inline/2xs`   4
  `stack/xs`    `inline/xs`    8
  `stack/sm`    `inline/sm`    12
  `stack/md`    `inline/md`    16
  `stack/lg`    `inline/lg`    24
  `stack/xl`    `inline/xl`    32
  `stack/2xl`   `inline/2xl`   48
  `stack/3xl`   `inline/3xl`   64

## 7. Figma Variables organizasyonu

``` text
Spacing
├── Primitives / spacing
├── Semantic / space, stack, inline
├── Layout / page, section, grid, header, sidebar
└── Components / button, input, card, table, badge, modal, dropdown, ...
```

Primitives ve Semantic: Default mode. Layout: Mobile, Tablet, Desktop. Component tokenları primitive veya semantic alias kullanır. Table density: Compact, Default, Comfortable. Light ve Dark aynı spacing değerlerini kullanır.

## 8. Suna Spacing standartları

  Özellik                  Standart
  ------------------------ ----------
  Base unit                4 px
  Micro spacing            1--2 px
  Default gap              16 px
  Default card padding     24 px
  Desktop page padding     32 px
  Mobile page padding      16 px
  Minimum                  0 px
  Maximum                  256 px
  Primitive token sayısı   27
  Theme bağımlılığı        Yok

## 9. Uygulama notları

-   Stack dikey, inline yatay boşluğu ifade eder.
-   Component değerleri doğrudan sabit sayı yerine alias olarak uygulanmalıdır.
-   Avatar overlap değeri pozitif büyüklüktür; uygulamada negatif margin kullanılabilir.
-   Responsive breakpoint eşikleri henüz belirlenmedi.
-   Button ve input yükseklikleri, dokunmatik hedefler Sizing aşamasında kesinleştirilecektir.
-   Değerler gerçek ekranlarda henüz test edilmedi.
