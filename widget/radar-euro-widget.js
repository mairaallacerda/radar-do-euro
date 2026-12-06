// Radar do Euro — widget para iPhone (app Scriptable)
// Mostra 1 € em reais, a variação em 7 dias e o sinal do Radar.
// Tocar no widget abre a página completa.

const META = 6.05;   // aviso "chegou na meta"
const OTIMO = 5.90;  // aviso "ótimo preço"
const PAGINA = "https://mairaallacerda.github.io/radar-do-euro/";

const hoje = new Date();
const inicio = new Date(hoje.getTime() - 400 * 864e5).toISOString().slice(0, 10);
const url = `https://api.frankfurter.dev/v1/${inicio}..?base=EUR&symbols=BRL`;

const fmt = (v, d) => v.toFixed(d).replace(".", ",");
const isoMinus = (iso, n) => new Date(new Date(iso + "T00:00:00Z").getTime() - n * 864e5).toISOString().slice(0, 10);

const cor = {
  fundo: Color.dynamic(new Color("#f7f6f2"), new Color("#1c1c1a")),
  texto: Color.dynamic(new Color("#1f1e1b"), new Color("#eeece6")),
  suave: Color.dynamic(new Color("#6b6860"), new Color("#a09d94")),
  bom: Color.dynamic(new Color("#1f8a4c"), new Color("#4cc27e")),
  neutro: Color.dynamic(new Color("#b7791f"), new Color("#e0a84a")),
  caro: Color.dynamic(new Color("#c0392b"), new Color("#ec6a5c")),
};

const w = new ListWidget();
w.backgroundColor = cor.fundo;
w.url = PAGINA;
w.setPadding(14, 14, 14, 14);
w.refreshAfterDate = new Date(Date.now() + 2 * 3600e3);

try {
  const j = await new Request(url).loadJSON();
  const serie = Object.entries(j.rates).map(([d, o]) => ({ d, v: o.BRL })).sort((a, b) => (a.d < b.d ? -1 : 1));
  const ult = serie[serie.length - 1];
  const ano = serie.filter((p) => p.d > isoMinus(ult.d, 365));
  const sem7 = serie.filter((p) => p.d <= isoMinus(ult.d, 7)).pop();
  const pct = Math.round((100 * ano.filter((p) => p.v > ult.v).length) / ano.length);
  const sinal = pct >= 75 ? "bom" : pct >= 40 ? "neutro" : "caro";
  const rot = { bom: "Bom momento", neutro: "Neutro", caro: "Caro" };

  const t = w.addText("€ → R$");
  t.font = Font.mediumSystemFont(12); t.textColor = cor.suave;
  w.addSpacer(2);

  const v = w.addText("R$ " + fmt(ult.v, 4));
  v.font = Font.boldRoundedSystemFont(24); v.textColor = cor.texto; v.minimumScaleFactor = 0.6;

  if (sem7) {
    const var7 = (ult.v / sem7.v - 1) * 100;
    const s = w.addText((var7 > 0 ? "▲ +" : var7 < 0 ? "▼ −" : "") + fmt(Math.abs(var7), 1) + "% em 7 dias");
    s.font = Font.systemFont(11);
    s.textColor = var7 < 0 ? cor.bom : var7 > 0 ? cor.caro : cor.suave; // euro caindo = bom para você
  }
  w.addSpacer();

  let linha, c;
  if (ult.v <= OTIMO) { linha = "🚀 Ótimo preço!"; c = cor.bom; }
  else if (ult.v <= META) { linha = "🎯 Na sua meta"; c = cor.bom; }
  else { linha = rot[sinal] + " · meta " + fmt(META, 2); c = cor[sinal]; }
  const s2 = w.addText(linha);
  s2.font = Font.semiboldSystemFont(12); s2.textColor = c; s2.minimumScaleFactor = 0.7;

  const d = w.addText(ult.d.split("-").reverse().join("/"));
  d.font = Font.systemFont(10); d.textColor = cor.suave;
} catch (e) {
  const t = w.addText("Radar do Euro\nSem conexão agora");
  t.font = Font.systemFont(12); t.textColor = cor.suave;
}

if (config.runsInWidget) Script.setWidget(w);
else await w.presentSmall();
Script.complete();
