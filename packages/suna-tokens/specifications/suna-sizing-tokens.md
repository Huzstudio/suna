# Suna Design System --- Sizing & Dimension Tokens

Payhuz • Taslak v1.0

4 px temel ölçek, 40 px varsayılan kontrol, 44 px önerilen dokunma hedefi. Ölçüler aksi belirtilmedikçe CSS px cinsindedir.

## 1. Primitive Size Tokens

  Token       PX     REM
  ----------- ------ --------
  size/0      0      0
  size/0.25   1      0.0625
  size/0.5    2      0.125
  size/1      4      0.25
  size/1.5    6      0.375
  size/2      8      0.5
  size/2.5    10     0.625
  size/3      12     0.75
  size/3.5    14     0.875
  size/4      16     1
  size/4.5    18     1.125
  size/5      20     1.25
  size/6      24     1.5
  size/7      28     1.75
  size/8      32     2
  size/9      36     2.25
  size/10     40     2.5
  size/11     44     2.75
  size/12     48     3
  size/13     52     3.25
  size/14     56     3.5
  size/15     60     3.75
  size/16     64     4
  size/18     72     4.5
  size/20     80     5
  size/22     88     5.5
  size/24     96     6
  size/28     112    7
  size/32     128    8
  size/36     144    9
  size/40     160    10
  size/48     192    12
  size/56     224    14
  size/64     256    16
  size/72     288    18
  size/80     320    20
  size/96     384    24
  size/100    400    25
  size/120    480    30
  size/128    512    32
  size/160    640    40
  size/192    768    48
  size/200    800    50
  size/256    1024   64

## 2. Intrinsic Size Tokens

  Token                 Value
  --------------------- -------------
  size/auto             auto
  size/full             100%
  size/half             50%
  size/min-content      min-content
  size/max-content      max-content
  size/fit-content      fit-content
  size/screen-width     100vw
  size/screen-height    100vh
  size/dynamic-height   100dvh
  size/small-height     100svh
  size/large-height     100lvh
  size/unbounded        none

## 3. Semantic Control Sizes

  Token         Height   Font   Icon
  ------------- -------- ------ ------
  control/2xs   24       12     12
  control/xs    28       12     14
  control/sm    32       12     16
  control/md    40       14     18
  control/lg    48       16     20
  control/xl    56       16     24

## 4. Button Dimensions

  Token                SM   MD   LG   XL
  -------------------- ---- ---- ---- -----
  button/height        32   40   48   56
  button/min-width     64   80   96   112
  button/padding-x     12   16   20   24
  button/padding-y     6    8    12   16
  button/icon-size     16   18   20   24
  button/gap           6    8    8    12
  button/font-size     12   14   16   16
  button/radius        8    12   12   16
  icon-button/width    32   40   48   56
  icon-button/height   32   40   48   56

## 5. Input & Form Dimensions

  Token              SM   MD   LG   XL
  ------------------ ---- ---- ---- ----
  input/height       32   40   48   56
  input/padding-x    12   12   16   20
  input/padding-y    6    8    12   16
  input/icon-size    16   18   20   24
  input/font-size    12   14   16   16
  input/icon-gap     6    8    8    12
  input/label-gap    6    8    8    8
  input/helper-gap   4    6    8    8
  input/radius       8    12   12   16

## Textarea

  Token                    Value
  ------------------------ -------
  textarea/min-height/sm   80
  textarea/min-height/md   112
  textarea/min-height/lg   160
  textarea/min-height/xl   224
  textarea/padding-x       12
  textarea/padding-y       12
  textarea/width           100%
  textarea/radius          12

## 6. Icon Size Tokens

  Token      Size
  ---------- ------
  icon/2xs   10
  icon/xs    12
  icon/sm    14
  icon/md    16
  icon/lg    18
  icon/xl    20
  icon/2xl   24
  icon/3xl   28
  icon/4xl   32
  icon/5xl   40
  icon/6xl   48
  icon/7xl   64

## Icon Stroke

  Token                 Value
  --------------------- -------
  icon/stroke/thin      1
  icon/stroke/light     1.25
  icon/stroke/regular   1.5
  icon/stroke/medium    1.75
  icon/stroke/bold      2

## 7. Avatar Dimensions

  Token        Size   Initials font
  ------------ ------ ---------------
  avatar/2xs   16     10
  avatar/xs    20     10
  avatar/sm    24     12
  avatar/md    32     14
  avatar/lg    40     16
  avatar/xl    48     18
  avatar/2xl   56     20
  avatar/3xl   64     24
  avatar/4xl   80     28
  avatar/5xl   96     32
  avatar/6xl   128    40

## Avatar Status

  Token                  SM   MD   LG   XL
  ---------------------- ---- ---- ---- ----
  avatar/status-size     6    8    10   12
  avatar/status-border   1    2    2    2
  avatar/stack-overlap   6    8    10   12

## 8. Checkbox, Radio & Switch

  Token                  SM   MD   LG
  ---------------------- ---- ---- ----
  checkbox/size          16   20   24
  checkbox/icon-size     12   16   20
  checkbox/radius        4    4    4
  radio/size             16   20   24
  radio/indicator-size   8    12   16
  switch/width           28   36   44
  switch/height          16   20   24
  switch/thumb-size      12   16   20
  switch/inset           2    2    2
  control/label-gap      8    8    12

## 9. Badge & Chip

  Token             SM   MD   LG   XL
  ----------------- ---- ---- ---- ----
  badge/height      20   24   28   32
  badge/padding-x   6    8    10   12
  badge/font-size   10   12   14   14
  badge/icon-size   10   12   14   16
  badge/dot-size    4    6    6    8
  chip/height       20   24   28   32
  chip/padding-x    6    8    10   12
  chip/icon-size    10   12   14   16
  chip/gap          4    4    6    8

## 10. Table & Data Grid

  Token                     Compact   Default   Comfortable
  ------------------------- --------- --------- -------------
  table/row-min-height      36        44        56
  table/header-min-height   32        40        48
  table/cell-padding-x      12        16        20
  table/cell-padding-y      8         12        16
  table/font-size           12        14        14
  table/icon-size           14        16        18
  table/checkbox-size       16        20        24
  table/action-size         24        32        40
  table/footer-height       40        48        56

## Table Column Width

  Token                      Value
  -------------------------- -------
  table/column/checkbox      48
  table/column/icon          48
  table/column/actions       64
  table/column/status        128
  table/column/amount        144
  table/column/date          160
  table/column/id            192
  table/column/email         256
  table/column/description   320

## 11. Navigation & Dashboard

  Token                     Mobile   Tablet   Desktop
  ------------------------- -------- -------- ---------
  sidebar/width             0        64       256
  sidebar/collapsed-width   0        64       64
  sidebar/item-height       44       40       40
  sidebar/icon-size         20       20       20
  sidebar/item-radius       8        8        8
  sidebar/logo-height       24       24       28
  sidebar/padding           12       12       16
  header/height             56       64       64
  header/icon-size          20       20       20
  header/avatar-size        32       32       40
  footer/min-height         48       56       56
  navigation/item-height    44       40       40

## 12. Modal & Drawer

  Token                Mobile   Tablet   Desktop
  -------------------- -------- -------- ---------
  modal/width/sm       100%     400      400
  modal/width/md       100%     480      480
  modal/width/lg       100%     640      640
  modal/width/xl       100%     720      800
  modal/width/2xl      100%     100%     1024
  modal/max-height     100dvh   90dvh    90dvh
  modal/padding        16       24       24
  modal/radius         0        24       24
  modal/close-button   40       32       32

## Drawer

  Token                      Value
  -------------------------- --------
  drawer/width/xs            320
  drawer/width/sm            384
  drawer/width/md            400
  drawer/width/lg            480
  drawer/width/xl            640
  drawer/width/2xl           800
  drawer/width/full          100%
  drawer/height              100dvh
  drawer/header-height       64
  drawer/footer-min-height   72

## 13. Floating Components

  Token                       Value
  --------------------------- -------
  dropdown/min-width          160
  dropdown/default-width      224
  dropdown/max-width          320
  dropdown/max-height         384
  dropdown/item-height/sm     28
  dropdown/item-height/md     36
  dropdown/item-height/lg     44
  dropdown/padding            4
  popover/width/sm            224
  popover/width/md            320
  popover/width/lg            400
  popover/width/xl            480
  tooltip/max-width           256
  tooltip/min-height          28
  tooltip/arrow-size          6
  context-menu/min-width      192
  command-menu/width          640
  command-menu/max-height     480
  command-menu/input-height   56
  command-menu/item-height    44
  date-picker/width           320
  date-picker/day-size        36

## 14. Toast & Alert

  Token              SM    MD    LG
  ------------------ ----- ----- -----
  toast/width        280   360   480
  toast/min-height   48    64    80
  toast/icon-size    16    20    24
  toast/padding      12    16    20
  toast/close-size   24    28    32
  alert/min-height   40    56    72
  alert/icon-size    16    20    24
  alert/padding      12    16    20

## 15. Progress & Loading

  Token             2XS   XS   SM   MD    LG   XL
  ----------------- ----- ---- ---- ----- ---- ----
  progress/height   2     4    6    8     12   16
  spinner/size      12    16   20   24    32   48
  spinner/stroke    1.5   2    2    2.5   3    4

## Slider

  Token                 SM   MD   LG
  --------------------- ---- ---- ----
  slider/track-height   4    6    8
  slider/thumb-size     12   16   20
  slider/hit-height     32   40   48

## Skeleton

  Token              Value
  ------------------ -------
  skeleton/text/xs   10
  skeleton/text/sm   12
  skeleton/text/md   14
  skeleton/text/lg   16
  skeleton/heading   24
  skeleton/avatar    40
  skeleton/button    40
  skeleton/card      128

## 16. Card & Chart

  Token                     Value
  ------------------------- -------
  card/min-height/compact   80
  card/min-height/default   128
  card/min-height/large     192
  card/padding/compact      16
  card/padding/default      24
  card/padding/spacious     32
  metric-card/min-height    128
  metric-card/icon-size     40
  chart/height/xs           128
  chart/height/sm           192
  chart/height/md           256
  chart/height/lg           320
  chart/height/xl           400
  chart/height/2xl          480
  chart/legend-icon         8
  chart/axis-font-size      12
  chart/line-width          2

## 17. Additional Components

  Token                        Value
  ---------------------------- -------
  tabs/height/sm               32
  tabs/height/md               40
  tabs/height/lg               48
  tabs/indicator-height        2
  segmented-control/height     40
  segmented-control/inset      4
  accordion/header-height      48
  pagination/item-size/sm      28
  pagination/item-size/md      36
  pagination/item-size/lg      44
  breadcrumb/item-height       24
  breadcrumb/icon-size         14
  kbd/min-height               20
  kbd/min-width                20
  file-upload/min-height       160
  file-upload/icon-size        32
  empty-state/min-height       240
  empty-state/icon-size        48
  empty-state/max-width        400
  scrollbar/width/sm           4
  scrollbar/width/md           6
  scrollbar/width/lg           8
  scrollbar/thumb-min-height   32
  separator/thickness          1
  code-block/min-height        80
  code-block/max-height        480
  floating-action/size         56
  resizable-handle/width       4
  resizable-handle/hit-width   12

## 18. Touch Target & Accessibility

  Token                Value
  -------------------- -------
  target/minimum       24
  target/default       44
  target/comfortable   48
  target/large         56
  target/gap           8

WCAG 2.2 AA hedef boyutu 24 × 24 CSS px (istisnalar dahil); Suna mobil hedefi 44 × 44 px. Görsel boyut ile hit area ayrıdır. Mobil input fontu en az 16 px önerilir.

## 19. Component Sizing --- statik örnekler

MD button: min-height 40px, padding 8px 16px, radius 12px, font 14px, icon 18px. MD input: min-height 40px, padding 8px 12px, radius 12px. MD icon-button: 40 × 40px. MD avatar: 32 × 32px, initials 14px, full radius. Light/dark boyutları aynıdır.

## 20. CSS Implementation

``` css
:root {
  --control-height-2xs: 24px;
  --control-height-xs: 28px;
  --control-height-sm: 32px;
  --control-height-md: 40px;
  --control-height-lg: 48px;
  --control-height-xl: 56px;
  --control-height-2xl: 64px;
  --icon-size-lg: 18px;
  --icon-stroke-default: 1.5px;
  --sidebar-width: 256px;
  --header-height: 64px;
  --target-default: 44px;
}
*, *::before, *::after { box-sizing: border-box; }
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--control-height-md);
  min-width: 80px;
  padding: 8px 16px;
  gap: 8px;
  border-radius: 12px;
  font-size: 14px;
}
.icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--control-height-md);
  min-height: var(--control-height-md);
  padding: 0;
}
.icon-button svg { width: var(--icon-size-lg); height: var(--icon-size-lg); flex-shrink: 0; }
@media (pointer: coarse) {
  .button, .icon-button { min-height: var(--target-default); min-width: var(--target-default); }
}
```

## 21. Figma Variables

-   Sizing/Primitives/Numeric: Number, Default; Intrinsic: String, Default.
-   Semantic/Control, Touch-Target; Icon/Size, Stroke; Avatar/Size, Status, Stack: Number, Default.
-   Components: Number, Default; SM/MD/LG/XL component variants.
-   Data-Display/Table: Number, Compact/Default/Comfortable; Column, Card, Chart: Number, Default.
-   Layout/Sidebar, Header, Footer, Navigation: Number, Mobile/Tablet/Desktop.
-   Overlay/Modal, Drawer, Dropdown, Popover, Tooltip: Number/String, responsive modes where applicable.
-   Feedback/Toast, Alert, Progress, Spinner, Skeleton: Number, Default.

Intrinsic CSS değerleri Figma'da Hug Contents, Fill Container ve Auto Layout ile karşılanır.

## 22. Uygulama standartları ve doğrulama

44 numeric primitive, 12 intrinsic, 7 control, 12 icon, 5 stroke, 11 avatar ve 3 density modu. Varsayılan kontrol 40px, ikon 18px (stroke 1.5), avatar 32px, tablo satırı minimum 44px, sidebar 256/64px, header 64px, modal 480px, toast 360px.

-   Yükseklikler minimumdur; metin, border ve padding nedeniyle büyümeye izin verilir. Durum değişimleri boyutu değiştirmemeli. Select, combobox, date picker, password, search ve number input temel input ölçülerini paylaşır.
-   1024--1279px sidebar collapsed 64px; 1280px ve üzeri 256px. Mobil sidebar drawer, tablet drawer 400px, desktop 480px. Modal ve floating bileşenler viewport ile sınırlandırılır. Toast safe area dikkate alınır.
-   Badge radius 6px, chip 8px; avatar full radius. Skeleton gerçek içeriği taklit eder. Kart genişliği responsive grid tarafından yönetilir. Kritik finansal veriler kesilmez.
-   Production CSS padding, radius, font ve size değerlerini merkezi token kaynağından almalıdır. Noktalı primitive isimleri CSS değişkenlerine dönüştürülürken güvenli adlandırma gerekir.
-   Önceki taslaktaki ölçüler korunmuştur. İnteraktif önizlemeler statik örneklere dönüştürülmüştür. Metric-card icon tokenı 40px iken önceki önizleme 32px idi; token tablosu esas alınmıştır. Font metrikleri, Figma Auto Layout, hit area ve tarayıcı davranışları henüz test edilmemiştir.
