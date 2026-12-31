import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AreaChart,
  BarChart,
  LineChart,
  DonutChart,
  Sparkline,
  Heatmap,
  Candlestick,
  RadarChart,
} from "@huzstudio/suna-charts";
const labels = "Oca Şub Mar Nis May Haz Tem Ağu Eyl Eki Kas Ara".split(" ");
const series = (values, names = labels) =>
  values.map((value, i) => ({ label: names[i] ?? String(i + 1), value }));
const sales = series([
  16400, 24800, 21300, 35200, 31400, 38200, 28500, 33900, 44800, 39400, 47800, 52600,
]);
const methods = series([46, 28, 17, 9], ["Kart", "Havale", "Cüzdan", "Diğer"]);
const volume = series([102, 147, 82, 168, 123, 145, 233, 176, 224, 268, 212, 298]);
const latency = series([132, 111, 118, 92, 86, 107, 94, 105, 82, 71, 88, 68]);
const trend = series([
  42, 48, 45, 50, 52, 48, 47, 54, 59, 50, 62, 64, 58, 66, 61, 72, 78, 74, 85, 90, 82, 87, 91, 94,
]);
const counts = [
  [4, 18, 38, 64, 32, 54, 63, 21],
  [3, 12, 45, 70, 62, 52, 57, 28],
  [4, 9, 48, 53, 79, 65, 45, 23],
  [3, 9, 33, 52, 66, 70, 62, 21],
  [1, 8, 24, 46, 60, 91, 80, 38],
  [2, 4, 9, 25, 30, 62, 51, 34],
  [1, 6, 12, 17, 26, 48, 28, 20],
];
const heat = counts.map((values, i) => ({
  label: ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"][i],
  values,
}));
const prices = [34, 39, 36, 41, 43, 38, 40, 45, 43, 49, 50, 46, 51]
  .slice(1)
  .map((close, i, all) => {
    const open = all[i - 1] ?? 34;
    return {
      label: labels[i],
      open,
      close,
      low: Math.min(open, close) - 2,
      high: Math.max(open, close) + 2,
    };
  });
const scores = series(
  [94, 74, 89, 62, 80, 71],
  ["Hız", "Erişim", "Kalite", "Destek", "Güven", "Maliyet"],
);
const money = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 0,
}).format;
function Card({ title, kind, component: Graph, data, wide = false, extra = {}, subtitle }) {
  const [stacked, setStacked] = useState(true);
  const multiple = Boolean(extra.series);
  const [table, toggle] = useState(false);
  return (
    <section className={wide ? "wide" : ""}>
      <div className="heading">
        <div>
          <small>{kind}</small>
          <h2>{title}</h2>
        </div>
        <button
          aria-label={title + " tablosu"}
          aria-pressed={table}
          onClick={() => toggle(!table)}
          title="Veri tablosu"
        >
          <svg
            viewBox="0 0 24 24"
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <path d="M3 10h18M3 15h18M10 10v10" />
          </svg>
        </button>
      </div>
      {subtitle}
      {multiple && kind === "BarChart" && (
        <div className="chart-mode">
          <button aria-pressed={!stacked} onClick={() => setStacked(false)}>
            Gruplu
          </button>
          <button aria-pressed={stacked} onClick={() => setStacked(true)}>
            Yığılmış
          </button>
        </div>
      )}
      {table ? (
        <div className="sheet">
          <table aria-label={title}>
            <thead>
              <tr>
                <th scope="col">{extra.columns ? "Gün" : "Etiket"}</th>
                {(
                  extra.series?.map((s) => s.label) ??
                  extra.columns ??
                  (kind === "Candlestick"
                    ? ["Açılış", "Kapanış", "En düşük", "En yüksek"]
                    : ["Değer"])
                ).map((name) => (
                  <th scope="col" key={name}>
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((d, i) => (
                <tr key={d.label}>
                  <th scope="row">{d.label}</th>
                  {(
                    extra.series?.map((s) => s.values[i]) ??
                    d.values ??
                    (kind === "Candlestick" ? [d.open, d.close, d.low, d.high] : [d.value])
                  ).map((v, index) => (
                    <td key={index}>{extra.formatValue ? extra.formatValue(v) : v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Graph
          title={title}
          locale="tr-TR"
          data={multiple ? undefined : data}
          labels={multiple ? data.map((d) => d.label) : undefined}
          {...(kind === "BarChart" ? { stacked } : {})}
          height={205}
          {...extra}
        />
      )}
    </section>
  );
}
function Demo() {
  const [dark, setDark] = useState(false);
  const [range, setRange] = useState(12);
  const filter = (items) => items.slice(-range);
  const sum = filter(sales).reduce((total, d) => total + d.value, 0);
  return (
    <main>
      <header>
        <div className="logo">
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="10" fill="var(--suna-color-chart-01)" />
            <path
              d="M8 21v-6m8 6V8m8 13V12"
              stroke="white"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>
          Suna Charts
        </div>
        <span>0.3.0</span>
        <button
          aria-label="Koyu tema"
          aria-pressed={dark}
          onClick={() => {
            document.documentElement.dataset.theme = dark ? "light" : "dark";
            setDark(!dark);
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            strokeWidth="1.7"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            {dark ? (
              <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3" />
              </>
            ) : (
              <path d="M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z" />
            )}
          </svg>
        </button>
      </header>
      <div className="intro">
        <h1>Grafik koleksiyonu</h1>
        <p>Örnek verileri incelemek için grafiklerde gezinin veya yön tuşlarını kullanın.</p>
      </div>
      <div className="grid">
        <Card
          title="Toplam gelir"
          kind="AreaChart"
          component={AreaChart}
          data={filter(sales)}
          wide
          extra={{ formatValue: money, height: 224 }}
          subtitle={
            <div className="amount">
              <b>{money(sum)}</b>
              <div>
                {[6, 12].map((n) => (
                  <button key={n} aria-pressed={n === range} onClick={() => setRange(n)}>
                    {n} ay
                  </button>
                ))}
              </div>
            </div>
          }
        />
        <Card
          title="Ödeme dağılımı"
          kind="DonutChart"
          component={DonutChart}
          data={methods}
          extra={{ height: 210, formatValue: (n) => "%" + n }}
        />
        <Card
          title="Sipariş sayısı"
          kind="BarChart"
          component={BarChart}
          data={volume}
          extra={{
            height: 155,
            series: [
              { label: "Web", values: volume.map((d) => Math.round(d.value * 0.62)) },
              { label: "Mobil", values: volume.map((d) => d.value - Math.round(d.value * 0.62)) },
            ],
          }}
        />
        <Card
          title="Yanıt süresi (ms)"
          kind="LineChart"
          component={LineChart}
          data={latency}
          extra={{
            series: [
              {
                label: "Bu yıl",
                values: latency.map((d) => d.value),
                color: "var(--suna-color-chart-03)",
              },
              {
                label: "Geçen yıl",
                values: [141, 145, 121, 132, 107, 98, 125, 119, 99, 115, 108, 92],
                dashed: true,
                color: "var(--suna-color-chart-04)",
              },
            ],
          }}
        />
        <Card
          title="Aktif kullanıcılar"
          kind="Sparkline"
          component={Sparkline}
          data={trend}
          extra={{ height: 126, color: "var(--suna-color-chart-02)" }}
          subtitle={
            <div className="metric">
              94 <span>Son 24 saat</span>
            </div>
          }
        />
        <Card
          title="Saatlik yoğunluk"
          kind="Heatmap"
          component={Heatmap}
          data={heat}
          extra={{ columns: ["00", "03", "06", "09", "12", "15", "18", "21"] }}
        />
        <Card title="Birim fiyat (₺)" kind="Candlestick" component={Candlestick} data={prices} />
        <Card
          title="Hizmet puanları"
          kind="RadarChart"
          component={RadarChart}
          data={scores}
          extra={{ max: 100, color: "var(--suna-color-chart-03)" }}
        />
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<Demo />);
