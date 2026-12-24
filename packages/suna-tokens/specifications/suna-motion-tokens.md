# Suna Design System — Motion & Animation Tokens

Taslak • Payhuz • Varsayılan süre: 200 ms. Hareket geri bildirim ve
devamlılık sağlamalı, finansal işlem durumunu yanıltmamalıdır.

## Duration

| Token                     | Değer   |
|---------------------------|---------|
| `motion/duration/none`    | 0 ms    |
| `motion/duration/instant` | 50 ms   |
| `motion/duration/2xs`     | 75 ms   |
| `motion/duration/xs`      | 100 ms  |
| `motion/duration/sm`      | 150 ms  |
| `motion/duration/md`      | 200 ms  |
| `motion/duration/lg`      | 250 ms  |
| `motion/duration/xl`      | 300 ms  |
| `motion/duration/2xl`     | 400 ms  |
| `motion/duration/3xl`     | 500 ms  |
| `motion/duration/4xl`     | 700 ms  |
| `motion/duration/5xl`     | 1000 ms |

## Easing

| Token                       | Değer               |
|-----------------------------|---------------------|
| `motion/easing/linear`      | 0, 0, 1, 1          |
| `motion/easing/ease`        | 0.25, 0.1, 0.25, 1  |
| `motion/easing/ease-in`     | 0.42, 0, 1, 1       |
| `motion/easing/ease-out`    | 0, 0, 0.58, 1       |
| `motion/easing/ease-in-out` | 0.42, 0, 0.58, 1    |
| `motion/easing/standard`    | 0.2, 0, 0, 1        |
| `motion/easing/emphasized`  | 0.2, 0, 0, 1        |
| `motion/easing/enter`       | 0, 0, 0.2, 1        |
| `motion/easing/exit`        | 0.4, 0, 1, 1        |
| `motion/easing/spring`      | 0.34, 1.56, 0.64, 1 |

Easing değerleri cubic-bezier parametreleridir. Standard ve emphasized
ayrı semantik rollerdir; spring eğrisi fizik tabanlı değildir.

## Delay

| Token               | Değer   |
|---------------------|---------|
| `motion/delay/none` | 0 ms    |
| `motion/delay/2xs`  | 25 ms   |
| `motion/delay/xs`   | 50 ms   |
| `motion/delay/sm`   | 75 ms   |
| `motion/delay/md`   | 100 ms  |
| `motion/delay/lg`   | 150 ms  |
| `motion/delay/xl`   | 200 ms  |
| `motion/delay/2xl`  | 300 ms  |
| `motion/delay/3xl`  | 500 ms  |
| `motion/delay/4xl`  | 1000 ms |

## Scale

| Token                  | Değer |
|------------------------|-------|
| `motion/scale/2xs`     | 0.90  |
| `motion/scale/xs`      | 0.95  |
| `motion/scale/sm`      | 0.98  |
| `motion/scale/default` | 1.00  |
| `motion/scale/lg`      | 1.02  |
| `motion/scale/xl`      | 1.05  |
| `motion/scale/2xl`     | 1.10  |

## Translate

| Token                   | Değer |
|-------------------------|-------|
| `motion/translate/none` | 0px   |
| `motion/translate/2xs`  | 2px   |
| `motion/translate/xs`   | 4px   |
| `motion/translate/sm`   | 8px   |
| `motion/translate/md`   | 12px  |
| `motion/translate/lg`   | 16px  |
| `motion/translate/xl`   | 24px  |
| `motion/translate/2xl`  | 32px  |
| `motion/translate/3xl`  | 48px  |
| `motion/translate/4xl`  | 64px  |
| `motion/translate/full` | 100%  |

## Rotate

| Token               | Değer |
|---------------------|-------|
| `motion/rotate/0`   | 0°    |
| `motion/rotate/15`  | 15°   |
| `motion/rotate/30`  | 30°   |
| `motion/rotate/45`  | 45°   |
| `motion/rotate/90`  | 90°   |
| `motion/rotate/180` | 180°  |
| `motion/rotate/270` | 270°  |
| `motion/rotate/360` | 360°  |

Negatif hareketlerde negatif karşılıklar kullanılır. Varsayılan delay
sıfırdır.

## Semantic motion

| Token                        | Duration (ms) | Easing     |
|------------------------------|---------------|------------|
| `motion/semantic/instant`    | 50            | standard   |
| `motion/semantic/press`      | 75            | standard   |
| `motion/semantic/micro`      | 100           | standard   |
| `motion/semantic/hover`      | 150           | standard   |
| `motion/semantic/standard`   | 200           | standard   |
| `motion/semantic/expand`     | 250           | standard   |
| `motion/semantic/enter`      | 300           | enter      |
| `motion/semantic/exit`       | 200           | exit       |
| `motion/semantic/emphasized` | 400           | emphasized |
| `motion/semantic/page`       | 300           | standard   |
| `motion/semantic/continuous` | 1000          | linear     |

## Animation presets

| Preset      | Başlangıç            | Bitiş                  | ms  |
|-------------|----------------------|------------------------|-----|
| fade-in     | opacity 0            | opacity 1              | 300 |
| fade-out    | opacity 1            | opacity 0              | 200 |
| scale-in    | scale .95, opacity 0 | scale 1, opacity 1     | 300 |
| scale-out   | scale 1, opacity 1   | scale .95, opacity 0   | 200 |
| slide-up    | Y +16px, opacity 0   | translate 0, opacity 1 | 300 |
| slide-down  | Y -16px, opacity 0   | translate 0, opacity 1 | 300 |
| slide-left  | X +16px, opacity 0   | translate 0, opacity 1 | 300 |
| slide-right | X -16px, opacity 0   | translate 0, opacity 1 | 300 |

Girişlerde enter, çıkışlarda exit easing kullanılır.

## Component motion

| Component         | Enter (ms) | Exit (ms) | Property          |
|-------------------|------------|-----------|-------------------|
| Button/Hover      | 150        | 150       | Color + shadow    |
| Button/Press      | 75         | 150       | Scale             |
| Icon-Button       | 100        | 100       | Color             |
| Input             | 150        | 150       | Border color      |
| Textarea          | 150        | 150       | Border color      |
| Checkbox          | 150        | 150       | Check + color     |
| Radio             | 150        | 150       | Scale + color     |
| Switch            | 200        | 200       | Translate + color |
| Select            | 200        | 150       | Fade + translate  |
| Dropdown          | 250        | 150       | Fade + translate  |
| Context-Menu      | 200        | 150       | Fade + scale      |
| Popover           | 250        | 200       | Fade + translate  |
| Tooltip           | 150        | 100       | Fade              |
| Modal             | 300        | 200       | Fade + scale      |
| Dialog            | 300        | 200       | Fade + scale      |
| Backdrop          | 200        | 200       | Opacity           |
| Drawer            | 400        | 300       | Translate         |
| Toast             | 300        | 200       | Fade + translate  |
| Alert             | 200        | 150       | Fade              |
| Accordion         | 250        | 200       | Height + opacity  |
| Tabs/Indicator    | 200        | 200       | Translate + width |
| Tabs/Content      | 150        | 100       | Fade              |
| Segmented-Control | 200        | 200       | Translate         |
| Sidebar/Collapse  | 250        | 250       | Width             |
| Sidebar/Item      | 150        | 150       | Color             |
| Card/Hover        | 200        | 150       | Shadow            |
| Card/Selection    | 150        | 150       | Border color      |
| Table/Row         | 100        | 100       | Color             |
| Pagination        | 150        | 150       | Color             |
| Calendar          | 200        | 150       | Fade              |
| Badge             | 100        | 100       | Color             |
| Chip              | 150        | 150       | Color             |
| Avatar            | 150        | 150       | Opacity           |
| Command-Menu      | 250        | 200       | Fade + scale      |
| Search            | 200        | 150       | Fade              |
| File-Upload       | 150        | 150       | Border color      |
| Progress          | 300        | 300       | Transform         |
| Slider            | 100        | 100       | Transform         |
| Skeleton          | 1500       | 1500      | Shimmer           |
| Spinner           | 1000       | 1000      | Rotate            |
| Page              | 300        | 200       | Fade              |
| Chart             | 500        | 200       | Data transition   |
| Drag-Preview      | 150        | 150       | Transform         |
| Notification      | 300        | 200       | Fade + translate  |

Enter/exit sürekli animasyonlarda döngü süresidir. Button: hover 150ms
standard, press 75ms standard scale .98, release 150ms standard scale 1,
focus 100ms standard outline color, disabled 0ms, loading 1000ms linear.
Modal giriş 300ms enter, çıkış 200ms exit, scale .95 → 1; backdrop
200ms.

## Loading & feedback

| Token                        | ms   | Easing      | Iteration |
|------------------------------|------|-------------|-----------|
| motion/loading/spinner       | 1000 | linear      | infinite  |
| motion/loading/pulse         | 1000 | ease-in-out | infinite  |
| motion/loading/shimmer       | 1500 | linear      | infinite  |
| motion/loading/indeterminate | 1500 | ease-in-out | infinite  |
| motion/feedback/success      | 300  | enter       | 1         |
| motion/feedback/error        | 200  | standard    | 1         |
| motion/feedback/progress     | 300  | standard    | 1         |

1500 ms loading sistemine özeldir. Success yalnızca gerçek işlem
başarısı doğrulandığında gösterilir.

## Stagger

| Token                 | Değer  |
|-----------------------|--------|
| `motion/stagger/none` | 0 ms   |
| `motion/stagger/xs`   | 25 ms  |
| `motion/stagger/sm`   | 50 ms  |
| `motion/stagger/md`   | 75 ms  |
| `motion/stagger/lg`   | 100 ms |

Varsayılan 50ms, toplam gecikme en fazla 300ms. Büyük tablolarda satır
bazlı stagger uygulanmaz.

## Spring physics

| Token                 | Stiffness | Damping | Mass |
|-----------------------|-----------|---------|------|
| motion/spring/gentle  | 120       | 20      | 1    |
| motion/spring/default | 260       | 28      | 1    |
| motion/spring/snappy  | 400       | 30      | 1    |
| motion/spring/bouncy  | 300       | 15      | 1    |
| motion/spring/stiff   | 500       | 40      | 1    |

## Reduced motion

| Özellik          | Default      | Reduced                 |
|------------------|--------------|-------------------------|
| Scale            | Aktif        | 1                       |
| Translate        | Aktif        | 0                       |
| Rotation         | Aktif        | Kapalı                  |
| Parallax         | İsteğe bağlı | Kapalı                  |
| Spring           | Aktif        | Kapalı                  |
| Stagger          | 50ms         | 0ms                     |
| Fade             | 200–300ms    | 0–100ms                 |
| Shimmer          | Aktif        | Statik                  |
| Spinner          | Aktif        | Statik durum göstergesi |
| Color transition | 150ms        | 0–100ms                 |

``` css
:root {
  --motion-duration-none: 0ms;
  --motion-duration-fast: 150ms;
  --motion-duration-default: 200ms;
  --motion-duration-slow: 300ms;
  --motion-easing-standard: cubic-bezier(0.2, 0, 0, 1);
  --motion-easing-enter: cubic-bezier(0, 0, 0.2, 1);
  --motion-easing-exit: cubic-bezier(0.4, 0, 1, 1);
  --motion-scale-pressed: 0.98;
  --motion-distance-enter: 16px;
  --motion-stagger-default: 50ms;
}
@media (prefers-reduced-motion: reduce) {
  :root {
    --motion-duration-fast: 0ms;
    --motion-duration-default: 0ms;
    --motion-duration-slow: 0ms;
    --motion-scale-pressed: 1;
    --motion-distance-enter: 0px;
    --motion-stagger-default: 0ms;
  }
  .motion-decorative, .motion-loading { animation: none; }
}
```

Durumlar metin ve ikonlarla anlaşılır kalmalıdır.

## Figma organizasyonu

``` text
Motion
├── Primitives (Duration, Easing, Delay, Scale, Translate, Rotate)
├── Semantic
├── Presets
├── Loading
├── Feedback
├── Stagger
├── Spring
├── Accessibility
└── Components
```

Duration, Delay, Scale, Translate, Rotate ve Spring: Number; Easing:
String; Semantic: Number/String, Default ve Reduced modları. Diğer
gruplar Default. Prototype özelliklerinin tamamı doğrudan variable
bağlamayı desteklemeyebilir; Smart Animate ayarları gerektiğinde manuel
eşleştirilir.

## Standartlar

12 duration, 10 easing, 10 delay, 7 scale, 11 translate, 8 rotate, 11
semantic, 8 preset, 44 component, 7 loading/feedback, 5 stagger ve 5
spring. Default 200ms standard; hover 150ms, press 75ms, modal
300/200ms. Tema bağımlılığı yoktur. Transform ve opacity önceliklidir;
transition: all kullanılmaz. Width, height ve shadow yalnızca
gerektiğinde animasyona dahil edilir. Değerler gerçek ekranlarda, Figma
prototiplerinde ve cihazlarda henüz test edilmemiştir.
