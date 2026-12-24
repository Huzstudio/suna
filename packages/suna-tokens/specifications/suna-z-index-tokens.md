# Suna --- Z-index & Layering Tokens

Payhuz Design System · Taslak

Shadow görsel derinliği, z-index katman sırasını belirler. İki sistem
bağımsızdır.

## 1. Primitive Z-index Tokens

| Token \| Value \|

| --- \| --- \|

| `z-index/auto` \| auto \|

| `z-index/negative` \| -1 \|

| `z-index/base` \| 0 \|

| `z-index/1` \| 10 \|

| `z-index/2` \| 20 \|

| `z-index/3` \| 30 \|

| `z-index/4` \| 40 \|

| `z-index/5` \| 50 \|

| `z-index/6` \| 60 \|

| `z-index/7` \| 70 \|

| `z-index/8` \| 80 \|

| `z-index/9` \| 90 \|

| `z-index/10` \| 100 \|

| `z-index/11` \| 110 \|

| `z-index/12` \| 120 \|

| `z-index/13` \| 130 \|

| `z-index/14` \| 140 \|

| `z-index/15` \| 150 \|

## 2. Semantic Layer Tokens

| Token \| Value \|

| --- \| --- \|

| `layer/background` \| -1 \|

| `layer/base` \| 0 \|

| `layer/raised` \| 10 \|

| `layer/sticky` \| 20 \|

| `layer/navigation` \| 30 \|

| `layer/dropdown` \| 40 \|

| `layer/popover` \| 50 \|

| `layer/overlay` \| 60 \|

| `layer/drawer` \| 70 \|

| `layer/modal` \| 80 \|

| `layer/dialog` \| 90 \|

| `layer/command` \| 100 \|

| `layer/toast` \| 110 \|

| `layer/tooltip` \| 120 \|

| `layer/drag` \| 130 \|

| `layer/critical` \| 140 \|

| `layer/system` \| 150 \|

System, uygulama içi en yüksek normal CSS katmanıdır; tarayıcı Top Layer
değildir.

## 3. Layer Groups

| Group \| Min \| Max \|

| --- \| --- \| --- \|

| Foundation \| -1 \| 10 \|

| Structure \| 20 \| 30 \|

| Floating \| 40 \| 50 \|

| Overlay \| 60 \| 100 \|

| Feedback & System \| 110 \| 150 \|

## 4. Layering Playground

Statik örnek: Navigation 30 → Dropdown 40 → Popover 50 → Backdrop 60 →
Drawer 70 → Modal 80 → Toast 110 → Tooltip 120. Modal açıldığında arka
plan floating bileşenleri kapatılır veya pasifleştirilir.

## 5. Local Z-index Tokens

| Token \| Value \|

| --- \| --- \|

| `layer/local/behind` \| -1 \|

| `layer/local/base` \| 0 \|

| `layer/local/above` \| 1 \|

| `layer/local/active` \| 2 \|

| `layer/local/foreground` \| 3 \|

| `layer/local/top` \| 4 \|

Bileşen kökünde `position: relative; isolation: isolate;` kullanılır.
Avatar stack 0--3, switch track 0 ve thumb 1.

## 6. Component Z-index Tokens

| Component \| Z-index \| Alias \|

| --- \| --- \| --- \|

| Canvas \| -1 \| background \|

| Page \| 0 \| base \|

| Card/Default \| 0 \| base \|

| Card/Raised \| 10 \| raised \|

| Card/Hover \| 0 \| base \|

| Button \| 0 \| local/base \|

| Input \| 0 \| local/base \|

| Input/Icon \| 1 \| local/above \|

| Checkbox/Indicator \| 1 \| local/above \|

| Radio/Indicator \| 1 \| local/above \|

| Switch/Track \| 0 \| local/base \|

| Switch/Thumb \| 1 \| local/above \|

| Slider/Thumb \| 2 \| local/active \|

| Avatar/Stack \| 0 \| local/base \|

| Badge/Indicator \| 1 \| local/above \|

| Tabs/Indicator \| 1 \| local/above \|

| Segmented-Control/Thumb \| 1 \| local/above \|

| Table/Header/Sticky \| 20 \| sticky \|

| Table/Column/Sticky \| 20 \| sticky \|

| Table/Corner/Sticky \| 21 \| sticky + 1 \|

| Table/Row/Selected \| 0 \| local/base \|

| Header/Sticky \| 20 \| sticky \|

| Footer/Sticky \| 20 \| sticky \|

| Sidebar \| 30 \| navigation \|

| Navbar \| 30 \| navigation \|

| Mobile/Navigation \| 30 \| navigation \|

| Dropdown \| 40 \| dropdown \|

| Select/Menu \| 40 \| dropdown \|

| Context-Menu \| 40 \| dropdown \|

| Autocomplete \| 40 \| dropdown \|

| Popover \| 50 \| popover \|

| Date-Picker \| 50 \| popover \|

| Color-Picker \| 50 \| popover \|

| Hover-Card \| 50 \| popover \|

| Backdrop \| 60 \| overlay \|

| Drawer \| 70 \| drawer \|

| Bottom-Sheet \| 70 \| drawer \|

| Modal/Backdrop \| 79 \| modal - 1 \|

| Modal \| 80 \| modal \|

| Dialog/Backdrop \| 89 \| dialog - 1 \|

| Dialog \| 90 \| dialog \|

| Alert-Dialog \| 90 \| dialog \|

| Command-Menu/Backdrop \| 99 \| command - 1 \|

| Command-Menu \| 100 \| command \|

| Search/Overlay \| 100 \| command \|

| Toast \| 110 \| toast \|

| Notification \| 110 \| toast \|

| Tooltip \| 120 \| tooltip \|

| Drag-Preview \| 130 \| drag \|

| Critical-Alert \| 140 \| critical \|

| Session-Expired \| 140 \| critical \|

| System/Overlay \| 150 \| system \|

## 7. Overlay & Backdrop Tokens

| Token \| Value \|

| --- \| --- \|

| `layer/backdrop/drawer` \| 60 \|

| `layer/backdrop/modal` \| 79 \|

| `layer/backdrop/dialog` \| 89 \|

| `layer/backdrop/command` \| 99 \|

| `layer/backdrop/critical` \| 139 \|

Backdrop rengi Color Tokens, şeffaflığı Opacity Tokens üzerinden
yönetilir.

## 8. Nested Overlay System

| Token \| Relative value \|

| --- \| --- \|

| `layer/scope/base` \| 0 \|

| `layer/scope/sticky` \| 5 \|

| `layer/scope/dropdown` \| 10 \|

| `layer/scope/popover` \| 20 \|

| `layer/scope/tooltip` \| 30 \|

Scope değerleri global değere eklenmez. Modal içindeki dropdown modal
kapsamındaki portalda yer alır. Nested modal ve dialog merkezi Overlay
Manager tarafından yönetilir; aynı kategoride son açılan üstte olur.
Portal clipping ve focus kapsamı test edilmelidir.

## 9. Shadow & Elevation Mapping

| Component \| Z-index \| Elevation \| Shadow \|

| --- \| --- \| --- \| --- \|

| Page \| 0 \| 0 \| none \|

| Button \| Local 0 \| 1 \| xs \|

| Raised Card \| 10 \| 2 \| sm \|

| Sticky Header \| 20 \| 2 \| sm \|

| Sidebar \| 30 \| 0 \| none \|

| Dropdown \| 40 \| 3 \| md \|

| Popover \| 50 \| 3 \| md \|

| Backdrop \| 60 \| 0 \| none \|

| Drawer \| 70 \| 5 \| xl \|

| Modal \| 80 \| 5 \| xl \|

| Dialog \| 90 \| 5 \| xl \|

| Command Menu \| 100 \| 6 \| 2xl \|

| Toast \| 110 \| 4 \| lg \|

| Tooltip \| 120 \| 2 \| sm \|

| Drag Preview \| 130 \| 4 \| lg \|

Button elevation 1 / xs eşleşmesi önceki shadow ölçeğinde elevation 1 /
2xs ile farklıdır; uygulama öncesi doğrulanmalıdır.

## 10. Stacking Context Rules

Parent stacking context içindeki child, yüksek z-index ile parent dışına
çıkamaz. Doğru portal kullanılmalıdır.

| CSS property \| Koşul \|

| --- \| --- \|

| position + z-index \| absolute/relative ve non-auto \|

| position: fixed \| Her zaman \|

| position: sticky \| Her zaman \|

| opacity \| 1 altında \|

| transform \| none dışında \|

| filter \| none dışında \|

| backdrop-filter \| none dışında \|

| isolation \| isolate \|

| contain \| layout veya paint \|

| will-change \| stacking context oluşturan özellik \|

| Flex / Grid item \| non-auto z-index \|

## 11. Portal Architecture

App Shell: -1--30; Overlay Root: 40--150. Portal root üzerinde gereksiz
transform, opacity veya z-index kullanılmaz. Native dialog.showModal()
ve Popover API Top Layer kullanır; normal CSS sırasından üsttedir.

``` html
<body>
  <div id="app-root"></div>
  <div id="overlay-root">
    <div id="floating-root"></div>
    <div id="modal-root"></div>
    <div id="toast-root"></div>
    <div id="system-root"></div>
  </div>
</body>
```

## 12. CSS Implementation

``` css
:root {
  --layer-background: -1;
  --layer-base: 0;
  --layer-raised: 10;
  --layer-sticky: 20;
  --layer-navigation: 30;
  --layer-dropdown: 40;
  --layer-popover: 50;
  --layer-overlay: 60;
  --layer-drawer: 70;
  --layer-modal: 80;
  --layer-dialog: 90;
  --layer-command: 100;
  --layer-toast: 110;
  --layer-tooltip: 120;
  --layer-drag: 130;
  --layer-critical: 140;
  --layer-system: 150;
  --layer-backdrop-drawer: var(--layer-overlay);
  --layer-backdrop-modal: calc(var(--layer-modal) - 1);
  --layer-backdrop-dialog: calc(var(--layer-dialog) - 1);
  --layer-backdrop-command: calc(var(--layer-command) - 1);
  --layer-backdrop-critical: calc(var(--layer-critical) - 1);
  --layer-local-behind: -1;
  --layer-local-base: 0;
  --layer-local-above: 1;
  --layer-local-active: 2;
  --layer-local-foreground: 3;
  --layer-local-top: 4;
  --layer-scope-base: 0;
  --layer-scope-sticky: 5;
  --layer-scope-dropdown: 10;
  --layer-scope-popover: 20;
  --layer-scope-tooltip: 30;
}
.sticky-header { position: sticky; top: 0; z-index: var(--layer-sticky); }
.modal-backdrop { position: fixed; inset: 0; z-index: var(--layer-backdrop-modal); }
.modal { position: fixed; z-index: var(--layer-modal); isolation: isolate; }
.modal .dropdown { position: absolute; z-index: var(--layer-scope-dropdown); }
.toast-viewport { position: fixed; z-index: var(--layer-toast); }
```

## 13. TypeScript Implementation

``` typescript
export const layers = {
  background: -1,
  base: 0,
  raised: 10,
  sticky: 20,
  navigation: 30,
  dropdown: 40,
  popover: 50,
  overlay: 60,
  drawer: 70,
  modal: 80,
  dialog: 90,
  command: 100,
  toast: 110,
  tooltip: 120,
  drag: 130,
  critical: 140,
  system: 150,
} as const;

export const localLayers = {
  behind: -1,
  base: 0,
  above: 1,
  active: 2,
  foreground: 3,
  top: 4,
} as const;

export const scopeLayers = {
  base: 0,
  sticky: 5,
  dropdown: 10,
  popover: 20,
  tooltip: 30,
} as const;
export type Layer = keyof typeof layers;
export const getLayer = (layer: Layer): number => layers[layer];
```

CSS ve TypeScript tek token kaynağından üretilir.

## 14. Responsive Layering

| Component \| Mobile \| Tablet \| Desktop \|

| --- \| --- \| --- \| --- \|

| Sidebar \| Drawer 70 \| Navigation 30 \| Navigation 30 \|

| Header \| Sticky 20 \| Sticky 20 \| Sticky 20 \|

| Search \| Command 100 \| Popover 50 \| Popover 50 \|

| Filter Panel \| Drawer 70 \| Drawer 70 \| Base 0 / Drawer 70 \|

| Modal \| 80 \| 80 \| 80 \|

| Toast \| 110 \| 110 \| 110 \|

| Navigation \| 30 \| 30 \| 30 \|

Primitive değerler sabit; component alias değişir.

## 15. Accessibility & Interaction

| Özellik \| Standart \|

| --- \| --- \|

| Modal focus \| Focus trap \|

| Modal kapanışı \| Focus restoration \|

| Arka plan \| Inert \|

| Escape \| En üst kapatılabilir overlay \|

| Tab \| Aktif modal kapsamı \|

| Toast \| ARIA live region \|

| Tooltip \| Hover ve keyboard focus \|

| Screen reader \| Aktif overlay semantiği \|

| Body scroll \| Gerektiğinde lock \|

| Nested overlays \| Merkezi stack \|

| Backdrop click \| Bileşen politikası \|

Finansal işlem sonucu yanıltıcı gösterilmez; kapanış davranışı işlem
durumuna bağlıdır.

## 16. Figma Variables

Z-index / Primitives, Semantic, Local, Scope, Backdrop, Components. Tüm
modlar Default; auto String, diğerleri Number. Figma Variables katman
sırasını otomatik değiştirmez; Layers paneli kullanılır.

## 17. Suna Layering Standartları

| Özellik \| Değer \|

| --- \| --- \|

| Primitive \| 18 \|

| Semantic \| 17 \|

| Groups \| 5 \|

| Local \| 6 \|

| Scope \| 5 \|

| Backdrop \| 5 \|

| Components \| 52 \|

| Global range \| -1--150 \|

| Increment \| 10 \|

| Default \| auto \|

| Theme \| Bağımsız \|

| Responsive \| Component alias \|

| Portal \| Centralized \|

| Stacking \| Scoped isolation \|

Hardcoded z-index ve 9999 kullanılmaz. Global/local ayrılır. Shadow
bağımsızdır. Nested overlay kendi kapsamında çalışır. Erişilebilirlik
görsel sıradan bağımsızdır.

**Doğrulama:** React, native Top Layer, eşzamanlı modallar, focus ve
portal clipping henüz test edilmedi. Statik dokümantasyon interaktif
önizlemenin yerine geçer.
