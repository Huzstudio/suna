# Suna Design System — Radius Tokens

Payhuz için radius standardı. Ana yüzey radius değeri 16 px. Light ve
dark modları aynı tokenları kullanır.

## 1. Primitive Radius

| Token         |   PX |      REM |
|---------------|-----:|---------:|
| `radius/none` |    0 |        0 |
| `radius/2xs`  |    2 |    0.125 |
| `radius/xs`   |    4 |     0.25 |
| `radius/sm`   |    6 |    0.375 |
| `radius/md`   |    8 |      0.5 |
| `radius/lg`   |   12 |     0.75 |
| `radius/xl`   |   16 |        1 |
| `radius/2xl`  |   20 |     1.25 |
| `radius/3xl`  |   24 |      1.5 |
| `radius/4xl`  |   32 |        2 |
| `radius/5xl`  |   40 |      2.5 |
| `radius/6xl`  |   48 |        3 |
| `radius/full` | 9999 | 624.9375 |

REM değerleri 16 px kök font boyutuna göre hesaplanmıştır. Full radius
için CSS tarafında 9999px kullanılabilir.

## 2. Semantic Radius

| Token                       | Alias         |   PX |
|-----------------------------|---------------|-----:|
| `radius/semantic/sharp`     | `radius/none` |    0 |
| `radius/semantic/subtle`    | `radius/xs`   |    4 |
| `radius/semantic/compact`   | `radius/md`   |    8 |
| `radius/semantic/control`   | `radius/lg`   |   12 |
| `radius/semantic/surface`   | `radius/xl`   |   16 |
| `radius/semantic/overlay`   | `radius/3xl`  |   24 |
| `radius/semantic/container` | `radius/4xl`  |   32 |
| `radius/semantic/pill`      | `radius/full` | 9999 |

## 3. Component Radius

| Component token                    | Primitive alias |   PX |
|------------------------------------|-----------------|-----:|
| `radius/component/button/sm`       | `radius/md`     |    8 |
| `radius/component/button/md`       | `radius/lg`     |   12 |
| `radius/component/button/lg`       | `radius/lg`     |   12 |
| `radius/component/button/xl`       | `radius/xl`     |   16 |
| `radius/component/input/sm`        | `radius/md`     |    8 |
| `radius/component/input/md`        | `radius/lg`     |   12 |
| `radius/component/input/lg`        | `radius/lg`     |   12 |
| `radius/component/input/xl`        | `radius/xl`     |   16 |
| `radius/component/textarea`        | `radius/lg`     |   12 |
| `radius/component/select`          | `radius/lg`     |   12 |
| `radius/component/checkbox`        | `radius/xs`     |    4 |
| `radius/component/radio`           | `radius/full`   | 9999 |
| `radius/component/switch/track`    | `radius/full`   | 9999 |
| `radius/component/switch/thumb`    | `radius/full`   | 9999 |
| `radius/component/badge/default`   | `radius/sm`     |    6 |
| `radius/component/badge/pill`      | `radius/full`   | 9999 |
| `radius/component/chip`            | `radius/md`     |    8 |
| `radius/component/card/compact`    | `radius/lg`     |   12 |
| `radius/component/card/default`    | `radius/xl`     |   16 |
| `radius/component/card/large`      | `radius/3xl`    |   24 |
| `radius/component/table`           | `radius/xl`     |   16 |
| `radius/component/table/row`       | `radius/none`   |    0 |
| `radius/component/sidebar`         | `radius/xl`     |   16 |
| `radius/component/sidebar/item`    | `radius/md`     |    8 |
| `radius/component/dropdown`        | `radius/lg`     |   12 |
| `radius/component/dropdown/item`   | `radius/md`     |    8 |
| `radius/component/popover`         | `radius/xl`     |   16 |
| `radius/component/tooltip`         | `radius/md`     |    8 |
| `radius/component/modal`           | `radius/3xl`    |   24 |
| `radius/component/dialog`          | `radius/3xl`    |   24 |
| `radius/component/drawer`          | `radius/3xl`    |   24 |
| `radius/component/toast`           | `radius/lg`     |   12 |
| `radius/component/alert`           | `radius/lg`     |   12 |
| `radius/component/tabs/container`  | `radius/lg`     |   12 |
| `radius/component/tabs/item`       | `radius/md`     |    8 |
| `radius/component/accordion`       | `radius/lg`     |   12 |
| `radius/component/avatar`          | `radius/full`   | 9999 |
| `radius/component/avatar/square`   | `radius/lg`     |   12 |
| `radius/component/skeleton`        | `radius/md`     |    8 |
| `radius/component/progress`        | `radius/full`   | 9999 |
| `radius/component/slider/track`    | `radius/full`   | 9999 |
| `radius/component/slider/thumb`    | `radius/full`   | 9999 |
| `radius/component/pagination/item` | `radius/md`     |    8 |
| `radius/component/calendar`        | `radius/xl`     |   16 |
| `radius/component/calendar/day`    | `radius/md`     |    8 |
| `radius/component/code/block`      | `radius/lg`     |   12 |
| `radius/component/code/inline`     | `radius/xs`     |    4 |
| `radius/component/image`           | `radius/xl`     |   16 |
| `radius/component/empty-state`     | `radius/xl`     |   16 |
| `radius/component/scrollbar`       | `radius/full`   | 9999 |
| `radius/component/kbd`             | `radius/xs`     |    4 |
| `radius/component/command-menu`    | `radius/xl`     |   16 |
| `radius/component/file-upload`     | `radius/xl`     |   16 |
| `radius/component/search`          | `radius/lg`     |   12 |

Button için isteğe bağlı pill varyantı: `radius/full` (9999 px).
Önizleme yükseklikleri: SM 32, MD 36, LG 44, XL 48 px; pill 40 px.
Bunlar kesin sizing tokenları değildir.

## 4. Nested Radius

`inner-radius = max(0, outer-radius - inset)` Örnek: dış radius 24 px,
inset 8 px, iç radius 16 px. Formül eşit inset ve konsantrik köşeler
için kullanılır.

## 5. Radius Anatomy

| Variant | CSS border-radius |
|---------|-------------------|
| All     | `16px`            |
| Top     | `16px 16px 0 0`   |
| Bottom  | `0 0 16px 16px`   |
| Left    | `16px 0 0 16px`   |
| Right   | `0 16px 16px 0`   |
| None    | `0`               |

RTL desteği için gerektiğinde `border-start-start-radius` gibi logical
property kullan.

## 6. Corner Smoothing

| Token                     | Value |
|---------------------------|------:|
| `corner/smoothing/none`   |    0% |
| `corner/smoothing/subtle` |   30% |
| `corner/smoothing/smooth` |   60% |
| `corner/smoothing/full`   |  100% |

Varsayılan 0%; özel marka yüzeylerinde 60% kullanılabilir. Figma
smoothing standart CSS border-radius ile birebir eşleşmez.

## 7. Figma Variables

``` text
Radius
├── Primitives (Default)
├── Semantic (Default; primitive aliases)
└── Components (Default; semantic veya primitive aliases)
```

Corner smoothing ayrı tasarım özelliği olarak belgelenir.

## 8. Standards

| Property         | Value |
|------------------|-------|
| Primitive tokens | 13    |
| Semantic tokens  | 8     |

\| Component tokens \| 54 (+ optional button pill) \| \| Default control
\| 12 px \| \| Default surface \| 16 px \| \| Default overlay \| 24 px
\| \| Default container \| 32 px \| \| Full \| 9999 px \| \| Default
smoothing \| 0% \| \| Theme dependency \| None \| \| Responsive
dependency \| None \|

## Validation

Değerler henüz gerçek Payhuz ekranlarında test edilmedi. Bileşen
yükseklikleri Sizing aşamasında kesinleştirilecek. Önceki radius
değerleri korunmuştur.
