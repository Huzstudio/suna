# Suna Design System --- Breakpoints & Responsive Tokens

Payhuz · Mobile First · Responsive & Adaptive Layout

## 1. Primitive breakpoints

  Token                px   rem Kullanım
  ---------------- ------ ----- ---------------
  breakpoint/xs         0     0 Mobile
  breakpoint/sm       480    30 Large mobile
  breakpoint/md       640    40 Small tablet
  breakpoint/lg       768    48 Tablet
  breakpoint/xl      1024    64 Small desktop
  breakpoint/2xl     1280    80 Desktop
  breakpoint/3xl     1536    96 Large desktop
  breakpoint/4xl     1920   120 Wide desktop

REM referansı 16 px.

## 2. Semantic modes

  Token                Aralık
  -------------------- --------------
  responsive/mobile    0--767 px
  responsive/tablet    768--1023 px
  responsive/desktop   1024 px+

Üst sınırlar tam sayı gösterimidir; CSS mobile-first min-width sorguları kullanır.

## 3. Grid

  Token               Mobile    Tablet   Desktop
  ---------------- --------- --------- ---------
  grid/columns             4         8        12
  grid/gutter             16        20        24
  grid/margin             16        24        32
  grid/alignment     Stretch   Stretch   Stretch

  Column span           Mobile   Tablet   Desktop
  ------------------- -------- -------- ---------
  Full width                 4        8        12
  Half width                 4        4         6
  One third                  4        4         4
  One quarter                4        4         3
  Main content               4        8         8
  Secondary content          4        8         4

## 4. Containers

  Token              Max width Kullanım
  ---------------- ----------- -----------------
  container/2xs         320 px Küçük formlar
  container/xs          400 px Login
  container/sm          480 px Register
  container/md          640 px Settings form
  container/lg          768 px Settings page
  container/xl         1024 px Content page
  container/2xl        1280 px Standard layout
  container/3xl        1440 px Dashboard
  container/4xl        1536 px Large dashboard
  container/5xl        1920 px Wide dashboard
  container/full          100% Fluid layout

Dashboard ve veri tablolarında full, formlarda sınırlı genişlik tercih edilir.

## 5. Responsive spacing

  Token                          Mobile   Tablet   Desktop
  ---------------------------- -------- -------- ---------
  layout/page-padding                16       24        32
  layout/section-gap                 24       32        40
  layout/grid-gap                    16       20        24
  layout/header-padding-x            16       24        32
  layout/header-padding-y            12       16        16
  layout/sidebar-padding             12       12        16
  layout/sidebar-item-gap             4        4         4
  layout/sidebar-section-gap         24       24        24
  layout/content-gap                 16       24        24

Değerler px cinsindendir.

## 6. Responsive typography

Google Sans Flex ve Google Sans Code korunur.

  Stil           Mobile   Tablet   Desktop
  ------------ -------- -------- ---------
  Display XL         40       48        64
  Display LG         32       40        48
  Display MD         28       32        40
  Display SM         24       28        32
  Heading H1         24       28        32
  Heading H2         20       24        28
  Heading H3         18       20        24
  Heading H4         18       18        20
  Heading H5         16       18        18
  Heading H6         16       16        16
  Body LG            18       18        18
  Body MD            16       16        16
  Body SM            14       14        14
  Body XS            12       12        12

Body, Label, Caption ve Code sabit; line-height ve letter-spacing mevcut typography ölçeğinden alınır. Dashboard breakpoint tabanlı, pazarlama sayfaları fluid typography kullanabilir.

``` css
font-size: clamp(2.5rem, 2.0714rem + 2.1429vw, 4rem);
```

## 7. Dashboard layout

  Token                           Mobile   Tablet   Desktop
  ----------------------------- -------- -------- ---------
  dashboard/sidebar-width              0       64       256
  dashboard/sidebar-collapsed          0       64        64
  dashboard/header-height             56       64        64
  dashboard/metric-columns             1        2         4
  dashboard/chart-columns              1        1         2
  dashboard/content-padding           16       24        32
  dashboard/content-gap               16       24        24
  dashboard/navigation-gap             4        4         4

1024--1279 px aralığında sidebar collapsed (64 px), metric grid iki sütundur. 1280 px itibarıyla expanded düzen uygulanır.

## 8. Responsive components

  Component             Mobile                Tablet             Desktop
  --------------------- --------------------- ------------------ ------------------
  Sidebar               Drawer                Icon rail          Expanded (1280+)
  Navigation            Drawer                Compact            Full
  Header                Compact               Standard           Standard
  Breadcrumb            Truncated             Standard           Full
  Modal                 Full screen           Centered           Centered
  Drawer                Full width            400 px             480 px
  Dropdown              Fit viewport          Anchored           Anchored
  Tooltip               Touch alternatifli    Standard           Standard
  Toast                 Bottom full width     Bottom center      Bottom right
  Table                 Scroll / priority     Scroll / compact   Full
  Pagination            Compact               Standard           Full
  Tabs                  Scrollable            Scrollable         Standard
  Search                Full-screen overlay   Expandable         Inline
  Command menu          Full screen           Centered           Centered
  Filter panel          Bottom sheet          Drawer             Inline / drawer
  Form layout           1 column              1--2 columns       2 columns
  Button group          Stack / wrap          Inline             Inline
  Card grid             1 column              2 columns          3--4 columns
  Chart grid            1 column              1 column           2 columns
  Settings navigation   Drawer                Compact            Sidebar

## 9. Modal sizes

  Token              Mobile   Tablet   Desktop
  ------------------ -------- -------- ---------
  modal/width/sm     100%     400 px   400 px
  modal/width/md     100%     480 px   480 px
  modal/width/lg     100%     640 px   640 px
  modal/width/xl     100%     720 px   800 px
  modal/width/2xl    100%     100%     1024 px
  modal/max-height   100dvh   90dvh    90dvh
  modal/padding      16 px    24 px    24 px
  modal/radius       0 px     24 px    24 px

Tablet modal genişliği viewport ve dış boşluklarla sınırlandırılır. Küçük onay dialogları mobilde centered olabilir.

## 10. Container queries

  Token                   Min width
  --------------------- -----------
  query/container/xs         240 px
  query/container/sm         320 px
  query/container/md         480 px
  query/container/lg         640 px
  query/container/xl         768 px
  query/container/2xl       1024 px

``` css
.payment-card-container { container-type: inline-size; }
.payment-card { display: flex; flex-direction: column; gap: 16px; }
@container (min-width: 480px) {
  .payment-card { flex-direction: row; align-items: center; }
}
```

Örnek kartta 640 px itibarıyla ek detaylar gösterilebilir.

## 11. Aspect ratios

  Token              CSS aspect-ratio
  ------------------ ------------------
  aspect/square      1 / 1
  aspect/portrait    3 / 4
  aspect/photo       4 / 3
  aspect/landscape   3 / 2
  aspect/wide        16 / 9
  aspect/ultrawide   21 / 9
  aspect/card        8 / 5
  aspect/vertical    9 / 16
  aspect/banner      3 / 1
  aspect/auto        auto

## 12. Visibility

  Token                       Mobile   Tablet   Desktop
  --------------------------- -------- -------- ---------
  visibility/mobile-only      Show     Hide     Hide
  visibility/tablet-only      Hide     Show     Hide
  visibility/desktop-only     Hide     Hide     Show
  visibility/mobile-tablet    Show     Show     Hide
  visibility/tablet-desktop   Hide     Show     Show
  visibility/all              Show     Show     Show
  visibility/none             Hide     Hide     Hide

Kritik finansal veriler ve aksiyonlar küçük ekranlarda alternatif görünümde erişilebilir kalmalıdır.

## 13. Device frames

  Frame                Width   Height
  ------------------ ------- --------
  Mobile XS              320      568
  Mobile SM              360      800
  Mobile Default         390      844
  Mobile LG              430      932
  Tablet Portrait        768     1024
  Tablet Large           834     1194
  Tablet Landscape      1024      768
  Laptop SM             1280      800
  Laptop Default        1440      900
  Desktop LG            1536      960
  Desktop Full HD       1920     1080
  Desktop QHD           2560     1440
  Desktop 4K            3840     2160

Ana tasarım frameleri 390×844, 768×1024 ve 1440×900. Diğerleri CSS pikseli cinsinden test frameleridir, cihaz breakpointleri değildir.

## 14. Accessibility

  Özellik                      Standart
  ---------------------------- ------------------------------
  Minimum hedef viewport       320 CSS px
  Önerilen touch target        44 × 44 px
  WCAG 2.2 AA minimum target   24 × 24 px, istisnalar dahil
  Touch target gap             Önerilen 8 px
  Body text                    14--16 px
  Mobile input text            En az 16 px önerilir
  Text zoom                    %200 desteği
  Reflow                       320 CSS px
  Orientation                  Portrait & landscape
  Hover-only interactions      Yasak
  Safe area                    Desteklenmeli

``` css
.safe-area-bottom { padding-bottom: max(16px, env(safe-area-inset-bottom, 0px)); }
@media (pointer: coarse) {
  .interactive-control { min-height: 44px; min-width: 44px; }
}
@media (hover: hover) {
  .interactive-control:hover { /* Hover styles */ }
}
```

## 15. CSS implementation

Media query eşikleri build aşamasında tokenlardan üretilir; CSS custom properties doğrudan media query eşiklerinde kullanılamaz.

``` css
:root {
  --grid-columns: 4;
  --grid-gutter: 16px;
  --page-padding: 16px;
  --section-gap: 24px;
  --sidebar-width: 0px;
  --header-height: 56px;
  --metric-columns: 1;
  --chart-columns: 1;
}
@media (min-width: 768px) {
  :root {
    --grid-columns: 8;
    --grid-gutter: 20px;
    --page-padding: 24px;
    --section-gap: 32px;
    --sidebar-width: 64px;
    --header-height: 64px;
    --metric-columns: 2;
  }
}
@media (min-width: 1024px) {
  :root {
    --grid-columns: 12;
    --grid-gutter: 24px;
    --page-padding: 32px;
    --section-gap: 40px;
    --chart-columns: 2;
  }
}
@media (min-width: 1280px) {
  :root { --sidebar-width: 256px; --metric-columns: 4; }
}
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(var(--grid-columns), minmax(0, 1fr));
  gap: var(--grid-gutter);
}
.metric-grid {
  display: grid;
  grid-template-columns: repeat(var(--metric-columns), minmax(0, 1fr));
  gap: var(--grid-gutter);
}
```

## 16. Figma organization

``` text
Responsive
├── Primitives
│   ├── Breakpoint
│   ├── Container
│   ├── Container-Query
│   └── Aspect-Ratio
├── Semantic (mobile, tablet, desktop)
├── Grid (columns, gutter, margin)
├── Layout (page, section, header, sidebar)
├── Typography
├── Dashboard
├── Components (modal, drawer, table, navigation, ...)
├── Visibility
├── Device-Frames
└── Accessibility
```

  Collection          Variable type      Modes
  ------------------- ------------------ -------------------------
  Breakpoints         Number             Default
  Containers          Number / String    Default
  Container Queries   Number             Default
  Aspect Ratios       Number / String    Default
  Grid                Number             Mobile, Tablet, Desktop
  Layout              Number             Mobile, Tablet, Desktop
  Typography          Number             Mobile, Tablet, Desktop
  Dashboard           Number             Mobile, Tablet, Desktop
  Components          Number / Boolean   Mobile, Tablet, Desktop
  Visibility          Boolean            Mobile, Tablet, Desktop

Figma mode değişiklikleri otomatik media query davranışı göstermeyebilir. 1024--1279 px collapsed desktop component variant ile yönetilir.

## 17. Standards

8 primitive breakpoint, 3 semantic mode, 11 container, 6 container query, 10 aspect ratio, 7 visibility, 13 device frame, 20 responsive component. Grid 4/8/12; sidebar expanded 256 px, collapsed 64 px. Mobile First; Grid + Flexbox; Container Queries; tema bağımlılığı yok.

## Durum ve doğrulama

Önceki taslak değerleri korunmuştur. İnteraktif önizlemeler statik tablolar ve CSS örnekleriyle temsil edilmiştir. Sidebar, header ve modal ölçüleri Sizing aşamasında kesinleştirilecektir. Gerçek Payhuz ekranlarında responsive davranış ve erişilebilirlik henüz test edilmemiştir.
