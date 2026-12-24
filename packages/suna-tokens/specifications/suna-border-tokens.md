# Suna Design System — Border Tokens

Payhuz için varsayılan border: 1 px solid. Normal yüzeylerde border,
yükseltilmiş yüzeylerde shadow kullanılır.

## 1. Primitive widths

| Token (`border/width/`) |  px |     rem |
|-------------------------|----:|--------:|
| none                    |   0 |       0 |
| hairline                | 0.5 | 0.03125 |
| thin                    |   1 |  0.0625 |
| medium                  |   2 |   0.125 |
| thick                   |   3 |  0.1875 |
| heavy                   |   4 |    0.25 |
| extra-heavy             |   6 |   0.375 |
| maximum                 |   8 |     0.5 |

REM tabanı 16 px. Hairline yalnızca dekoratif çizgiler için önerilir.

## 2. Styles

| Token (`border/style/`) | Kullanım                       |
|-------------------------|--------------------------------|
| none                    | Bordersız bileşenler           |
| solid                   | Varsayılan; kart, input, buton |
| dashed                  | Dosya yükleme, placeholder     |
| dotted                  | Dekoratif ayırıcı              |
| double                  | Özel vurgu                     |

## 3. Light & Dark colors

Mevcut renk tokenlarına alias oluşturulur; aşağıdaki değerler önceki
taslaktaki referanslardır.

| Token           | Light    | Dark     |
|-----------------|----------|----------|
| border/default  | \#E5E5E5 | \#333333 |
| border/subtle   | \#F0F0F0 | \#262626 |
| border/strong   | \#D4D4D4 | \#525252 |
| border/hover    | \#A3A3A3 | \#737373 |
| border/focus    | \#2563EB | \#60A5FA |
| border/disabled | \#E5E5E5 | \#262626 |
| border/inverse  | \#404040 | \#D4D4D4 |

## 4. Semantic borders

| Token (`border/semantic/`) | Width (px) | Style  | Color alias     |
|----------------------------|-----------:|--------|-----------------|
| none                       |          0 | none   | transparent     |
| subtle                     |          1 | solid  | border/subtle   |
| default                    |          1 | solid  | border/default  |
| strong                     |          1 | solid  | border/strong   |
| control                    |          1 | solid  | border/strong   |
| interactive                |          1 | solid  | border/hover    |
| selected                   |          2 | solid  | border/focus    |
| disabled                   |          1 | solid  | border/disabled |
| brand                      |          1 | solid  | brand/primary   |
| divider                    |          1 | solid  | border/default  |
| placeholder                |          1 | dashed | border/strong   |
| inverse                    |          1 | solid  | border/inverse  |

## 5. Status borders

| Token (`border/status/`) | Alias                 | Light    | Dark     |
|--------------------------|-----------------------|----------|----------|
| success                  | status/success/border | \#BBF7D0 | \#166534 |
| error                    | status/error/border   | \#FECACA | \#991B1B |
| warning                  | status/warning/border | \#FDE68A | \#92400E |
| info                     | status/info/border    | \#BFDBFE | \#1E40AF |
| pending                  | status/pending/border | \#FDE68A | \#854D0E |
| neutral                  | status/neutral/border | \#D4D4D4 | \#404040 |

Varsayılan 1 px solid. Validation için ilgili status foreground rengi
kullanılabilir.

## 6. Component borders

### Button

| Token                     | Width (px) | Color alias     |
|---------------------------|-----------:|-----------------|
| button/primary/border     |          0 | transparent     |
| button/secondary/border   |          1 | border/default  |
| button/outline/border     |          1 | border/strong   |
| button/ghost/border       |          0 | transparent     |
| button/destructive/border |          0 | transparent     |
| button/disabled/border    |          1 | border/disabled |

### Input states

| Token                 | Width (px) | Color alias               |
|-----------------------|-----------:|---------------------------|
| input/border/default  |          1 | border/strong             |
| input/border/hover    |          1 | border/hover              |
| input/border/focus    |          1 | border/focus              |
| input/border/error    |          1 | status/error/foreground   |
| input/border/success  |          1 | status/success/foreground |
| input/border/disabled |          1 | border/disabled           |

Genişlik sabit kalır; klavye focus göstergesi ayrıca uygulanır.

### Diğer bileşenler

| Component        | Width (px) | Color role  |
|------------------|-----------:|-------------|
| Card/Default     |          1 | default     |
| Card/Raised      |          1 | subtle      |
| Card/Selected    |          2 | focus       |
| Table            |          1 | default     |
| Table/Row        |          1 | subtle      |
| Table/Header     |          1 | default     |
| Sidebar          |          1 | default     |
| Sidebar/Item     |          0 | transparent |
| Header           |          1 | default     |
| Footer           |          1 | default     |
| Checkbox         |          1 | strong      |
| Checkbox/Checked |          1 | brand       |
| Radio            |          1 | strong      |
| Radio/Checked    |          1 | brand       |
| Switch/Track     |          0 | transparent |
| Switch/Thumb     |          0 | transparent |
| Textarea         |          1 | strong      |
| Select           |          1 | strong      |
| Dropdown         |          1 | default     |
| Dropdown/Item    |          0 | transparent |
| Popover          |          1 | default     |
| Tooltip          |          0 | transparent |
| Modal            |          1 | default     |
| Dialog           |          1 | default     |
| Drawer           |          1 | default     |
| Toast            |          1 | default     |
| Alert            |          1 | status      |
| Badge            |          1 | status      |
| Chip             |          1 | default     |
| Tabs/Container   |          1 | default     |
| Tabs/Indicator   |          2 | brand       |
| Tabs/Item        |          0 | transparent |
| Accordion        |          1 | default     |
| Avatar           |          0 | transparent |
| Avatar/Stack     |          2 | canvas      |
| Skeleton         |          0 | transparent |
| Progress         |          0 | transparent |
| Slider           |          0 | transparent |
| Pagination/Item  |          1 | default     |
| Calendar         |          1 | default     |
| Calendar/Day     |          0 | transparent |
| Code/Block       |          1 | default     |
| Code/Inline      |          1 | subtle      |
| Image            |          0 | transparent |
| Empty-State      |          1 | default     |
| File-Upload      |          1 | strong      |
| Command-Menu     |          1 | default     |
| Kbd              |          1 | strong      |
| Search           |          1 | strong      |
| Separator        |          1 | default     |

Brand → brand/primary; status → ilgili status border; canvas →
background/canvas; transparent → şeffaf. File-Upload dashed, diğer
borderlı bileşenler solid.

## 7. Divider & Separator

| Token            | Width (px) | Color alias    |
|------------------|-----------:|----------------|
| divider/subtle   |          1 | border/subtle  |
| divider/default  |          1 | border/default |
| divider/strong   |          1 | border/strong  |
| divider/emphasis |          2 | border/hover   |

Yatay ve dikey yönler desteklenir.

## 8. Border anatomy

| Variant    | Top | Right | Bottom | Left |
|------------|-----|-------|--------|------|
| All        | ✓   | ✓     | ✓      | ✓    |
| Top        | ✓   | –     | –      | –    |
| Right      | –   | ✓     | –      | –    |
| Bottom     | –   | –     | ✓      | –    |
| Left       | –   | –     | –      | ✓    |
| Horizontal | ✓   | –     | ✓      | –    |
| Vertical   | –   | ✓     | –      | ✓    |
| None       | –   | –     | –      | –    |

RTL için `border-inline-start`, `border-inline-end`,
`border-block-start`, `border-block-end` kullanılır.

## 9. CSS örneği

``` css
.card {
  box-sizing: border-box;
  border: 1px solid var(--border-default);
  border-radius: 16px;
}
```

## 10. Figma organization

``` text
Border
├── Primitives
│   ├── Width (8)
│   └── Style (5)
├── Semantic (12)
├── Status (6)
├── Divider (4)
└── Components (62)
    ├── button
    ├── input
    ├── card
    ├── table
    └── ...
```

Width: Number Variables. Renkler: mevcut Color Variables aliasları
(Light/Dark). Stroke style ve birleşik border özellikleri Figma
desteğine göre bileşen özellikleriyle yönetilir.

## 11. Standards

| Özellik               | Standart    |
|-----------------------|-------------|
| Primitive widths      | 8           |
| Styles                | 5           |
| Semantic borders      | 12          |
| Status borders        | 6           |
| Component borders     | 62          |
| Divider variants      | 4           |
| Default width         | 1 px        |
| Default style         | solid       |
| Selected width        | 2 px        |
| Min / Max             | 0 / 8 px    |
| Color modes           | Light, Dark |
| Width modes           | Default     |
| Responsive dependency | Yok         |

## 12. Doğrulama notları

Değerler önceki taslaktan korunmuştur. Renk aliasları mevcut renk
dokümantasyonuyla karşılaştırılmalıdır. Kontrol kontrastı, klavye focus
görünürlüğü, selected durumunda boyut değişimi ve hairline görünümü
gerçek ekranlarda henüz test edilmemiştir. Etkileşimli playground yerine
statik CSS örneği verilmiştir.
