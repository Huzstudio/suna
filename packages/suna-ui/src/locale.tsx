"use client";

import { createContext, useContext, type ReactNode } from "react";

export type SunaLocale = "en" | "tr" | `en-${string}` | `tr-${string}`;
const LocaleContext = createContext<SunaLocale | undefined>(undefined);

export function SunaLocaleProvider({
  locale,
  children,
}: {
  locale: SunaLocale;
  children: ReactNode;
}) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

type Direction = "ascending" | "descending";
function order(direction: Direction) {
  return direction === "ascending" ? "artan" : "azalan";
}

const en = {
  codeExample: "Code example",
  copyTransaction: "Copy transaction ID",
  copiedTransaction: "Transaction ID copied to clipboard",
  failedTransaction: "Could not copy transaction ID. Select and copy it manually.",
  openCalendar: "Open calendar",
  dateInvalid: "Enter a valid date.",
  rangeInvalid: "Select a valid date range.",
  rangeIncomplete: "Select an end date.",
  dateStart: "Start date",
  dateEnd: "End date",
  date: "Date",
  showPasswordLabel: "Show password",
  hidePasswordLabel: "Hide password",
  previousMonthLabel: "Previous month",
  nextMonthLabel: "Next month",
  title: "Command",
  searchLabel: "Search commands",
  placeholder: "Type a command or search…",
  commandsEmpty: "No commands found.",
  closeLabel: "Close command menu",
  clearLabel: "Clear selection",
  emptyMessage: "No results found.",
  loadingMessage: "Loading options.",
  resultsMessage: (count: number) => `${count} results available.`,
  label: "Copy to clipboard",
  copy: "Copy",
  copying: "Copying",
  copiedMessage: "Copied to clipboard",
  failureMessage: "Could not copy text. Copy it manually.",
  columns: "Columns",
  filter: (label: string) => `Filter by ${label}`,
  clearFilters: "Clear filters",
  close: "Close",
  loadingRows: "Loading records",
  emptyRows: "No records available",
  selectAllLabel: "Select all rows on this page",
  getRowSelectionLabel: () => "Select row",
  selectionAnnouncement: (count: number) => `${count} rows selected`,
  sort: (label: string, direction: Direction) => `Sort by ${label} ${direction}`,
  requested: (label: string, direction: Direction) => `Requested sorting by ${label} ${direction}`,
  sorted: (label: string, direction: Direction) => `Sorted by ${label} ${direction}`,
};
const tr: typeof en = {
  codeExample: "Kod örneği",
  copyTransaction: "İşlem kimliğini kopyala",
  copiedTransaction: "İşlem kimliği panoya kopyalandı",
  failedTransaction: "İşlem kimliği kopyalanamadı. Seçip elle kopyalayın.",
  openCalendar: "Takvimi aç",
  dateInvalid: "Geçerli bir tarih girin.",
  rangeInvalid: "Geçerli bir tarih aralığı seçin.",
  rangeIncomplete: "Bitiş tarihini seçin.",
  dateStart: "Başlangıç tarihi",
  dateEnd: "Bitiş tarihi",
  date: "Tarih",
  showPasswordLabel: "Şifreyi göster",
  hidePasswordLabel: "Şifreyi gizle",
  previousMonthLabel: "Önceki ay",
  nextMonthLabel: "Sonraki ay",
  title: "Komut",
  searchLabel: "Komutlarda ara",
  placeholder: "Komut yazın veya arayın…",
  commandsEmpty: "Komut bulunamadı.",
  closeLabel: "Komut menüsünü kapat",
  clearLabel: "Seçimi temizle",
  emptyMessage: "Sonuç bulunamadı.",
  loadingMessage: "Seçenekler yükleniyor.",
  resultsMessage: (count) => `${count} sonuç bulundu.`,
  label: "Panoya kopyala",
  copy: "Kopyala",
  copying: "Kopyalanıyor",
  copiedMessage: "Panoya kopyalandı",
  failureMessage: "Metin kopyalanamadı. Elle kopyalayın.",
  columns: "Sütunlar",
  filter: (label) => `${label} filtresi`,
  clearFilters: "Filtreleri temizle",
  close: "Kapat",
  loadingRows: "Kayıtlar yükleniyor",
  emptyRows: "Kayıt bulunamadı",
  selectAllLabel: "Bu sayfadaki tüm satırları seç",
  getRowSelectionLabel: () => "Satırı seç",
  selectionAnnouncement: (count) => `${count} satır seçildi`,
  sort: (label, direction) => `${label} sütununu ${order(direction)} sırada göster`,
  requested: (label, direction) => `${label} sütunu için ${order(direction)} sıralama istendi`,
  sorted: (label, direction) => `${label} sütunu ${order(direction)} sırada gösteriliyor`,
};

export function useSunaMessages() {
  const locale = useContext(LocaleContext);
  return { language: locale, messages: locale?.split("-")[0] === "tr" ? tr : en };
}

// Only known presentation strings are translated.
const financialLabels = {
  Created: "Oluşturuldu",
  "Authorization pending": "Provizyon bekleniyor",
  Authorized: "Provizyon alındı",
  "Capture pending": "Tahsilat bekleniyor",
  Captured: "Tahsil edildi",
  "Partially refunded": "Kısmen iade edildi",
  Refunded: "İade edildi",
  "Cancellation pending": "İptal bekleniyor",
  Cancelled: "İptal edildi",
  Failed: "Başarısız",
  Pending: "Bekliyor",
  Submitted: "Gönderildi",
  "Outcome unknown": "Sonuç bilinmiyor",
  Succeeded: "Başarılı",
  "Unknown status": "Durum bilinmiyor",
  Expires: "Son kullanma tarihi",
} as const;

export type FinancialText = keyof typeof financialLabels;
export function useFinancialText() {
  const { language } = useSunaMessages();
  return (text: FinancialText) => (language?.split("-")[0] === "tr" ? financialLabels[text] : text);
}
