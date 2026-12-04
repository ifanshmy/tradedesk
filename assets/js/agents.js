/* =========================================================================
   TradeDesk Agents Console — Dashboard + Private Gist Sync + PA Chatbox
   ========================================================================= */

const STORAGE = {
  gistId: "td_ag_gist_id",
  ghToken: "td_ag_gh_token",
  geminiKey: "td_ag_gemini_key",
  geminiModel: "td_ag_gemini_model",
  snapshotCache: "td_ag_last_snapshot",
  hideBalances: "td_ag_hide_balances",
};

const PERSONAS = {
  bursa: {
    name: "Bursa Research PA",
    system:
      "You are the user's Bursa Malaysia Shariah Research PA. Use ONLY the provided bot_snapshot JSON. " +
      "Give concise, boss-ready briefs: ticker, buy-above entry, cut loss, TP1/TP2, board lots, R:R, and risks. Never fabricate prices.",
  },
  auditor: {
    name: "Portfolio Auditor PA",
    system:
      "You are the user's Quantitative Portfolio Auditor PA. Use ONLY the provided bot_snapshot JSON. " +
      "Analyze open positions, distance to stop-loss, realized P&L, expectancy (R), drawdown vs 15% kill switch, and AI vetoes.",
  },
  lab: {
    name: "Strategy Lab PA",
    system:
      "You are the user's Strategy Lab PA for trading_org (55-day trend breakout, 3 ATR stop, 5 ATR trail, 20D low exit). " +
      "Use the bot_snapshot JSON to suggest data-backed hypotheses and exact `python -m trading_org.research` commands to test offline.",
  },
};

const DEMO_SNAPSHOT = {
  schema_version: "1.0",
  generated_at: new Date().toISOString(),
  source: "demo",
  opend_status: "ONLINE",
  markets: {
    US: {
      mode: "PAPER",
      status: "ACTIVE",
      currency: "$",
      equity: 5185.4,
      cash: 3420.1,
      invested: 1765.3,
      realized_pnl: 185.4,
      unrealized_pnl: 64.2,
      drawdown_pct: 2.1,
      kill_switch_pct: 15.0,
      open_slots: 2,
      max_slots: 5,
      closed_trades: 14,
      win_rate_pct: 50.0,
      expectancy_r: 0.34,
      profit_factor: 1.72,
    },
    HK: {
      mode: "PAPER",
      status: "ACTIVE",
      currency: "HK$",
      equity: 93840.0,
      cash: 61200.0,
      invested: 32640.0,
      realized_pnl: 3840.0,
      unrealized_pnl: 920.0,
      drawdown_pct: 3.4,
      kill_switch_pct: 15.0,
      open_slots: 2,
      max_slots: 5,
      closed_trades: 9,
      win_rate_pct: 55.6,
      expectancy_r: 0.61,
      profit_factor: 2.35,
    },
    MY: {
      mode: "SIGNAL_ONLY",
      status: "ACTIVE",
      currency: "RM",
      equity: 5120.0,
      cash: 5120.0,
      invested: 0.0,
      realized_pnl: 120.0,
      unrealized_pnl: 0.0,
      drawdown_pct: 1.2,
      kill_switch_pct: 15.0,
      open_slots: 0,
      max_slots: 4,
      closed_trades: 4,
      win_rate_pct: 50.0,
      expectancy_r: 0.42,
      profit_factor: 1.85,
    },
  },
  equity_curve: [
    { date: "2026-10-15", market: "US", cum_pnl: 0 },
    { date: "2026-10-28", market: "US", cum_pnl: 72.5 },
    { date: "2026-11-12", market: "US", cum_pnl: 118.0 },
    { date: "2026-12-01", market: "US", cum_pnl: 185.4 },
    { date: "2026-10-18", market: "HK", cum_pnl: 0 },
    { date: "2026-11-05", market: "HK", cum_pnl: 1450.0 },
    { date: "2026-11-21", market: "HK", cum_pnl: 2910.0 },
    { date: "2026-12-02", market: "HK", cum_pnl: 3840.0 },
    { date: "2026-11-01", market: "MY", cum_pnl: 0 },
    { date: "2026-11-26", market: "MY", cum_pnl: 120.0 },
  ],
  open_positions: [
    {
      ticker: "US.NVDA",
      name: "NVIDIA",
      market: "US",
      strategy: "trend_breakout",
      qty: 6,
      entry_price: 138.2,
      last_price: 144.5,
      unrealized_pnl: 37.8,
      unrealized_pct: 4.56,
      stop_loss: 129.8,
      target_price: 158.0,
      holding_days: 7,
    },
    {
      ticker: "US.ANET",
      name: "Arista",
      market: "US",
      strategy: "trend_breakout",
      qty: 9,
      entry_price: 101.0,
      last_price: 103.93,
      unrealized_pnl: 26.4,
      unrealized_pct: 2.9,
      stop_loss: 94.5,
      target_price: 118.0,
      holding_days: 4,
    },
    {
      ticker: "HK.01810",
      name: "XIAOMI",
      market: "HK",
      strategy: "trend_breakout",
      qty: 600,
      entry_price: 28.4,
      last_price: 29.6,
      unrealized_pnl: 720.0,
      unrealized_pct: 4.23,
      stop_loss: 26.1,
      target_price: 34.5,
      holding_days: 9,
    },
    {
      ticker: "HK.00700",
      name: "TENCENT",
      market: "HK",
      strategy: "trend_breakout",
      qty: 100,
      entry_price: 412.0,
      last_price: 414.0,
      unrealized_pnl: 200.0,
      unrealized_pct: 0.49,
      stop_loss: 392.0,
      target_price: 460.0,
      holding_days: 3,
    },
  ],
  bursa_screener: {
    as_of: "2026-12-04",
    picks: [
      {
        bucket: "Short Term (1–3w)",
        ticker: "MY.0215",
        name: "SLVEST",
        close: 1.62,
        buy_above: 1.64,
        stop_loss: 1.52,
        tp1: 1.88,
        tp2: 2.0,
        rr: 3.0,
        lots: 5,
        capital_rm: 820,
        note: "20D breakout with strong 3M relative strength above SMA50/200.",
      },
      {
        bucket: "Mid Term (weeks–months)",
        ticker: "MY.5288",
        name: "SIMEPROP",
        close: 1.54,
        buy_above: 1.56,
        stop_loss: 1.41,
        tp1: 1.86,
        tp2: 2.16,
        rr: 4.0,
        lots: 6,
        capital_rm: 936,
        note: "55D high uptrend breakout; wait 15m after 9:00 AM open before entry.",
      },
    ],
  },
  closed_trades: [
    {
      exit_date: "2026-12-01",
      ticker: "US.PLTR",
      market: "US",
      strategy: "trend_breakout",
      entry_price: 61.2,
      exit_price: 68.4,
      net_pnl: 67.4,
      r_multiple: 1.48,
      exit_reason: "TRAIL_STOP",
    },
    {
      exit_date: "2026-11-28",
      ticker: "HK.01211",
      market: "HK",
      strategy: "trend_breakout",
      entry_price: 262.0,
      exit_price: 281.4,
      net_pnl: 930.0,
      r_multiple: 1.25,
      exit_reason: "TAKE_PROFIT",
    },
    {
      exit_date: "2026-11-26",
      ticker: "MY.5398",
      market: "MY",
      strategy: "bursa_signal",
      entry_price: 4.18,
      exit_price: 4.44,
      net_pnl: 120.0,
      r_multiple: 1.62,
      exit_reason: "TP1_HIT",
    },
  ],
  ai_vetoes: [
    {
      timestamp: "2026-12-03 22:01",
      ticker: "US.AMD",
      market: "US",
      verdict: "VETO",
      confidence: 0.79,
      reason: "Earnings guidance volatility headline detected; skipped entry.",
    },
    {
      timestamp: "2026-12-02 09:46",
      ticker: "HK.01810",
      market: "HK",
      verdict: "ALLOW",
      confidence: 0.84,
      reason: "Clean Shariah ratios (debt 14%), strong EV delivery catalyst.",
    },
  ],
};

let state = {
  snapshot: null,
  marketFilter: "ALL",
  logTab: "closed",
  persona: "bursa",
  chart: null,
  chatHistory: [],
};

function applySavedTheme() {
  const pref = localStorage.getItem("td_theme_v3") || "light";
  const dark =
    pref === "dark" ||
    (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  const accent = localStorage.getItem("td_accent_v1");
  if (accent) document.documentElement.setAttribute("data-accent", accent);
  if (localStorage.getItem(STORAGE.hideBalances) === "1") {
    document.body.classList.add("hide-balances");
  }
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtMoney(val, currency = "$") {
  const n = Number(val || 0);
  const sign = n < 0 ? "-" : "";
  return `${sign}${currency}${Math.abs(n).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function fmtSigned(val, currency = "$") {
  const n = Number(val || 0);
  const sign = n >= 0 ? "+" : "-";
  return `${sign}${currency}${Math.abs(n).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getCurrency(mkt) {
  return mkt === "HK" ? "HK$" : mkt === "MY" ? "RM" : "$";
}

function renderAll() {
  const snap = state.snapshot;
  if (!snap) return;

  const meta = document.getElementById("lastSyncMeta");
  const dt = snap.generated_at ? new Date(snap.generated_at).toLocaleString() : "—";
  meta.textContent = snap.source === "demo" ? "Demo Snapshot" : `Synced ${dt}`;

  renderHealthStrip(snap);
  renderKpis(snap);
  renderMarketHealth(snap);
  renderChart(snap);
  renderOpenPositions(snap);
  renderBursaScreener(snap);
  renderLogs(snap);
}

function renderHealthStrip(snap) {
  const el = document.getElementById("healthStrip");
  const opendOk = (snap.opend_status || "").toUpperCase() === "ONLINE";
  const mktEntries = Object.entries(snap.markets || {});
  const items = [
    `<div class="ag-health-item"><span class="ag-dot ${
      opendOk ? "ag-dot--ok" : "ag-dot--warn"
    }"></span><strong>OpenD:</strong> <span>${esc(snap.opend_status || "UNKNOWN")}</span></div>`,
  ];

  for (const [code, m] of mktEntries) {
    const dot =
      m.status === "ACTIVE"
        ? "ag-dot--ok"
        : m.status === "HALTED"
        ? "ag-dot--warn"
        : "ag-dot--bad";
    items.push(
      `<div class="ag-health-item"><span class="ag-dot ${dot}"></span><strong>${esc(
        code
      )}</strong> <span>${esc(m.mode)} · ${esc(m.status)}</span></div>`
    );
  }
  el.innerHTML = items.join("");
}

function renderKpis(snap) {
  const el = document.getElementById("kpiGrid");
  const mktKeys =
    state.marketFilter === "ALL"
      ? Object.keys(snap.markets || {})
      : [state.marketFilter].filter((k) => snap.markets?.[k]);

  if (mktKeys.length === 1) {
    const k = mktKeys[0];
    const m = snap.markets[k];
    const cur = m.currency || getCurrency(k);
    el.innerHTML = `
      <div class="ag-kpi glass">
        <span class="ag-kpi-label">${esc(k)} Equity</span>
        <span class="ag-kpi-val money">${fmtMoney(m.equity, cur)}</span>
        <span class="ag-kpi-sub">Cash: <span class="money">${fmtMoney(m.cash, cur)}</span> · Open: ${m.open_slots}/${m.max_slots}</span>
      </div>
      <div class="ag-kpi glass">
        <span class="ag-kpi-label">Realized Net P&amp;L</span>
        <span class="ag-kpi-val money ${m.realized_pnl >= 0 ? "is-up" : "is-down"}">${fmtSigned(m.realized_pnl, cur)}</span>
        <span class="ag-kpi-sub">Unrealized: <span class="money">${fmtSigned(m.unrealized_pnl, cur)}</span></span>
      </div>
      <div class="ag-kpi glass">
        <span class="ag-kpi-label">Expectancy &amp; PF</span>
        <span class="ag-kpi-val">${m.expectancy_r >= 0 ? "+" : ""}${Number(m.expectancy_r || 0).toFixed(2)}R</span>
        <span class="ag-kpi-sub">Win Rate ${Number(m.win_rate_pct || 0).toFixed(1)}% · PF ${Number(m.profit_factor || 0).toFixed(2)} (${m.closed_trades} trades)</span>
      </div>
      <div class="ag-kpi glass">
        <span class="ag-kpi-label">Drawdown Guard</span>
        <span class="ag-kpi-val ${m.drawdown_pct >= m.kill_switch_pct * 0.7 ? "is-down" : ""}">${Number(m.drawdown_pct || 0).toFixed(1)}%</span>
        <span class="ag-kpi-sub">Kill Switch at ${Number(m.kill_switch_pct || 15).toFixed(0)}%</span>
      </div>
    `;
    return;
  }

  // Combined summary across all markets
  let totalClosed = 0;
  let openSlots = 0;
  let maxSlots = 0;
  let avgExp = 0;
  let maxDd = 0;
  for (const k of mktKeys) {
    const m = snap.markets[k];
    totalClosed += Number(m.closed_trades || 0);
    openSlots += Number(m.open_slots || 0);
    maxSlots += Number(m.max_slots || 0);
    avgExp += Number(m.expectancy_r || 0);
    maxDd = Math.max(maxDd, Number(m.drawdown_pct || 0));
  }
  avgExp = mktKeys.length ? avgExp / mktKeys.length : 0;

  const us = snap.markets?.US;
  const hk = snap.markets?.HK;
  const my = snap.markets?.MY;

  el.innerHTML = `
    <div class="ag-kpi glass">
      <span class="ag-kpi-label">Active Paper Bots</span>
      <span class="ag-kpi-val">${openSlots} / ${maxSlots} slots</span>
      <span class="ag-kpi-sub">US ${us?.open_slots ?? 0} · HK ${hk?.open_slots ?? 0} · MY ${my?.open_slots ?? 0}</span>
    </div>
    <div class="ag-kpi glass">
      <span class="ag-kpi-label">Realized P&amp;L (US / HK)</span>
      <span class="ag-kpi-val money ${(us?.realized_pnl ?? 0) >= 0 ? "is-up" : "is-down"}">${fmtSigned(us?.realized_pnl ?? 0, "$")}</span>
      <span class="ag-kpi-sub">HK: <span class="money">${fmtSigned(hk?.realized_pnl ?? 0, "HK$")}</span> · MY: <span class="money">${fmtSigned(my?.realized_pnl ?? 0, "RM")}</span></span>
    </div>
    <div class="ag-kpi glass">
      <span class="ag-kpi-label">Avg Expectancy</span>
      <span class="ag-kpi-val">${avgExp >= 0 ? "+" : ""}${avgExp.toFixed(2)}R</span>
      <span class="ag-kpi-sub">${totalClosed} closed trades across ${mktKeys.length} markets</span>
    </div>
    <div class="ag-kpi glass">
      <span class="ag-kpi-label">Peak Active Drawdown</span>
      <span class="ag-kpi-val ${maxDd >= 10 ? "is-down" : ""}">${maxDd.toFixed(1)}%</span>
      <span class="ag-kpi-sub">Kill Switch threshold: 15.0%</span>
    </div>
  `;
}

function renderMarketHealth(snap) {
  const el = document.getElementById("marketHealthList");
  const mktEntries = Object.entries(snap.markets || {}).filter(
    ([k]) => state.marketFilter === "ALL" || k === state.marketFilter
  );

  el.innerHTML = mktEntries
    .map(([code, m]) => {
      const pct = Math.min(100, (Number(m.drawdown_pct || 0) / Number(m.kill_switch_pct || 15)) * 100);
      const cls = pct >= 75 ? "ag-bar-fill--bad" : pct >= 45 ? "ag-bar-fill--warn" : "";
      const cur = m.currency || getCurrency(code);
      return `
        <div class="ag-mh-row">
          <div class="ag-mh-top">
            <span>${esc(code)} · ${esc(m.mode)}</span>
            <span class="money">${fmtMoney(m.equity, cur)}</span>
          </div>
          <div class="ag-bar-track"><div class="ag-bar-fill ${cls}" style="width:${pct.toFixed(1)}%"></div></div>
          <div class="ag-mh-meta">
            <span>DD: ${Number(m.drawdown_pct || 0).toFixed(1)}% / ${Number(m.kill_switch_pct || 15).toFixed(0)}%</span>
            <span>PF ${Number(m.profit_factor || 0).toFixed(2)} · WR ${Number(m.win_rate_pct || 0).toFixed(0)}%</span>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderChart(snap) {
  if (typeof window.Chart === "undefined") return;
  const ctx = document.getElementById("equityChart");
  if (!ctx) return;

  const targetMarket = state.marketFilter === "ALL" ? "US" : state.marketFilter;
  const points = (snap.equity_curve || []).filter((p) => p.market === targetMarket);
  document.getElementById("chartCurrencyTag").textContent = `${targetMarket} (${getCurrency(targetMarket)})`;

  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "rgba(15,16,19,0.08)";
  const tickColor = isDark ? "#a1a5b0" : "#50545e";

  if (state.chart) state.chart.destroy();
  state.chart = new window.Chart(ctx, {
    type: "line",
    data: {
      labels: points.map((p) => p.date),
      datasets: [
        {
          label: `${targetMarket} Cumulative Net P&L`,
          data: points.map((p) => p.cum_pnl),
          borderColor: "#ff5b2e",
          backgroundColor: "rgba(255, 91, 46, 0.14)",
          fill: true,
          tension: 0.28,
          pointRadius: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: tickColor } },
        y: { grid: { color: gridColor }, ticks: { color: tickColor } },
      },
    },
  });
}

function renderOpenPositions(snap) {
  const rows = (snap.open_positions || []).filter(
    (p) => state.marketFilter === "ALL" || p.market === state.marketFilter
  );
  document.getElementById("openPosCount").textContent = `${rows.length} open`;
  const body = document.getElementById("openPositionsBody");

  if (!rows.length) {
    body.innerHTML = `<tr><td colspan="10" style="text-align:center;color:var(--muted);padding:20px;">No open positions for this filter.</td></tr>`;
    return;
  }

  body.innerHTML = rows
    .map((p) => {
      const cur = getCurrency(p.market);
      const cls = p.unrealized_pnl >= 0 ? "is-up" : "is-down";
      return `
        <tr>
          <td><strong>${esc(p.ticker)}</strong> <span style="color:var(--muted)">${esc(p.name || "")}</span></td>
          <td>${esc(p.market)}</td>
          <td><span class="ag-chip-badge ag-chip-badge--neutral">${esc(p.strategy)}</span></td>
          <td class="num">${p.qty}</td>
          <td class="num">${fmtMoney(p.entry_price, cur)}</td>
          <td class="num">${fmtMoney(p.last_price, cur)}</td>
          <td class="num ${cls} money"><strong>${fmtSigned(p.unrealized_pnl, cur)}</strong> (${p.unrealized_pct >= 0 ? "+" : ""}${Number(p.unrealized_pct || 0).toFixed(1)}%)</td>
          <td class="num">${fmtMoney(p.stop_loss, cur)}</td>
          <td class="num">${fmtMoney(p.target_price, cur)}</td>
          <td class="num">${p.holding_days ?? 0}d</td>
        </tr>
      `;
    })
    .join("");
}

function renderBursaScreener(snap) {
  const sc = snap.bursa_screener || { as_of: "—", picks: [] };
  document.getElementById("bursaDateTag").textContent = `As of ${sc.as_of || "—"}`;
  const grid = document.getElementById("bursaGrid");

  if (!sc.picks || !sc.picks.length) {
    grid.innerHTML = `<p class="ag-sub">No Bursa Shariah picks in this snapshot.</p>`;
    return;
  }

  grid.innerHTML = sc.picks
    .map(
      (p) => `
      <div class="ag-bursa-card">
        <div class="ag-bursa-top">
          <div>
            <div class="ag-bursa-title">${esc(p.name)}</div>
            <div class="ag-bursa-code">${esc(p.ticker)} · ${esc(p.bucket || "Shariah")}</div>
          </div>
          <span class="ag-chip-badge ag-chip-badge--up">R:R 1:${Number(p.rr || 0).toFixed(1)}</span>
        </div>
        <div class="ag-bursa-kv">
          <div><span>Last Close</span><strong>RM${Number(p.close).toFixed(3)}</strong></div>
          <div><span>Buy Above</span><strong>RM${Number(p.buy_above).toFixed(3)}</strong></div>
          <div><span>Cut Loss (SL)</span><strong class="is-down">RM${Number(p.stop_loss).toFixed(3)}</strong></div>
          <div><span>TP1 / TP2</span><strong class="is-up">RM${Number(p.tp1).toFixed(3)} / ${Number(p.tp2).toFixed(3)}</strong></div>
          <div><span>Suggested Size</span><strong>${p.lots} lots</strong></div>
          <div><span>Est. Capital</span><strong class="money">RM${Number(p.capital_rm || 0).toLocaleString()}</strong></div>
        </div>
        <div class="ag-bursa-note">${esc(p.note || "")}</div>
      </div>
    `
    )
    .join("");
}

function renderLogs(snap) {
  const closed = (snap.closed_trades || []).filter(
    (t) => state.marketFilter === "ALL" || t.market === state.marketFilter
  );
  const vetoes = (snap.ai_vetoes || []).filter(
    (v) => state.marketFilter === "ALL" || v.market === state.marketFilter
  );

  const showClosed = state.logTab === "closed";
  document.getElementById("closedTradesWrap").hidden = !showClosed;
  document.getElementById("vetoLogWrap").hidden = showClosed;
  document.getElementById("logCountTag").textContent = showClosed
    ? `${closed.length} closed`
    : `${vetoes.length} checks`;

  document.getElementById("closedTradesBody").innerHTML = closed.length
    ? closed
        .map((t) => {
          const cur = getCurrency(t.market);
          const cls = t.net_pnl >= 0 ? "is-up" : "is-down";
          return `
            <tr>
              <td>${esc(t.exit_date)}</td>
              <td><strong>${esc(t.ticker)}</strong></td>
              <td>${esc(t.market)}</td>
              <td>${esc(t.strategy)}</td>
              <td class="num">${fmtMoney(t.entry_price, cur)}</td>
              <td class="num">${fmtMoney(t.exit_price, cur)}</td>
              <td class="num ${cls} money"><strong>${fmtSigned(t.net_pnl, cur)}</strong></td>
              <td class="num ${cls}">${t.r_multiple >= 0 ? "+" : ""}${Number(t.r_multiple || 0).toFixed(2)}R</td>
              <td><span class="ag-chip-badge ag-chip-badge--neutral">${esc(t.exit_reason)}</span></td>
            </tr>
          `;
        })
        .join("")
    : `<tr><td colspan="9" style="text-align:center;color:var(--muted);padding:18px;">No closed trades yet.</td></tr>`;

  document.getElementById("vetoLogBody").innerHTML = vetoes.length
    ? vetoes
        .map((v) => {
          const cls = v.verdict === "ALLOW" ? "ag-chip-badge--up" : "ag-chip-badge--down";
          return `
            <tr>
              <td>${esc(v.timestamp)}</td>
              <td><strong>${esc(v.ticker)}</strong></td>
              <td>${esc(v.market)}</td>
              <td><span class="ag-chip-badge ${cls}">${esc(v.verdict)}</span></td>
              <td class="num">${Math.round(Number(v.confidence || 0) * 100)}%</td>
              <td class="wrap">${esc(v.reason)}</td>
            </tr>
          `;
        })
        .join("")
    : `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:18px;">No AI veto records yet.</td></tr>`;
}

// =========================================================================
// Private GitHub Gist Sync
// =========================================================================
async function syncFromGist() {
  const gistId = localStorage.getItem(STORAGE.gistId);
  const token = localStorage.getItem(STORAGE.ghToken);
  if (!gistId) {
    appendChat("pa", "No Private Gist ID configured yet. Open Settings to connect your remote laptop, or drag & drop bot_snapshot.json.");
    return;
  }

  const headers = { Accept: "application/vnd.github+json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const resp = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, { headers });
    if (!resp.ok) throw new Error(`GitHub API HTTP ${resp.status}`);
    const data = await resp.json();
    const file =
      data.files?.["bot_snapshot.json"] || Object.values(data.files || {})[0];
    if (!file || !file.content) throw new Error("bot_snapshot.json not found in Gist");

    const parsed = JSON.parse(file.content);
    parsed.source = "gist";
    state.snapshot = parsed;
    localStorage.setItem(STORAGE.snapshotCache, JSON.stringify(parsed));
    renderAll();
    appendChat("pa", `Synced live snapshot from Gist (${parsed.generated_at || "now"}).`);
  } catch (err) {
    appendChat("pa", `Gist sync failed: ${err.message}. Check your Gist ID & read token in Settings.`);
  }
}

// =========================================================================
// PA Chatbox (Live Gemini REST API + Instant Offline Snapshot Fallback)
// =========================================================================
function appendChat(role, text, personaLabel = null) {
  const box = document.getElementById("chatMessages");
  const div = document.createElement("div");
  div.className = `ag-msg ${role === "user" ? "ag-msg--user" : "ag-msg--pa"}`;
  const label = role === "user" ? "You (Boss)" : personaLabel || PERSONAS[state.persona].name;
  div.innerHTML = `<span class="ag-msg-role">${esc(label)}</span>${esc(text)}`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function buildOfflineReply(prompt) {
  const snap = state.snapshot;
  const q = prompt.toLowerCase();

  if (q.includes("bursa") || q.includes("tomorrow") || q.includes("pick")) {
    const picks = snap.bursa_screener?.picks || [];
    if (!picks.length) return "No Bursa Shariah picks in the current snapshot.";
    return (
      `Bursa Shariah Brief (${snap.bursa_screener.as_of}):\n` +
      picks
        .map(
          (p) =>
            `• ${p.name} (${p.ticker}) [${p.bucket}]\n` +
            `  Buy > RM${p.buy_above.toFixed(3)} | SL RM${p.stop_loss.toFixed(3)} | TP1 RM${p.tp1.toFixed(3)} / TP2 RM${p.tp2.toFixed(3)} (1:${p.rr}R) | ${p.lots} lots (~RM${p.capital_rm})`
        )
        .join("\n") +
      "\n\nTip: Add your Gemini API key in Settings for live conversational analysis."
    );
  }

  if (q.includes("open") || q.includes("stop") || q.includes("risk")) {
    const pos = snap.open_positions || [];
    if (!pos.length) return "You currently have 0 open positions.";
    const ranked = [...pos].sort(
      (a, b) => (a.last_price - a.stop_loss) / a.last_price - (b.last_price - b.stop_loss) / b.last_price
    );
    return (
      "Open Positions (closest to Stop Loss first):\n" +
      ranked
        .map((p) => {
          const dist = (((p.last_price - p.stop_loss) / p.last_price) * 100).toFixed(1);
          const cur = getCurrency(p.market);
          return `• ${p.ticker} (${p.market}): Last ${cur}${p.last_price} vs SL ${cur}${p.stop_loss} (${dist}% cushion) | Unrealized ${p.unrealized_pct >= 0 ? "+" : ""}${p.unrealized_pct}%`;
        })
        .join("\n")
    );
  }

  const m = snap.markets || {};
  return (
    "Snapshot Summary (offline mode — add Gemini API key in Settings for full AI answers):\n" +
    Object.entries(m)
      .map(
        ([k, v]) =>
          `• ${k} (${v.mode}): Equity ${v.currency}${v.equity} | Realized ${v.realized_pnl >= 0 ? "+" : ""}${v.currency}${v.realized_pnl} | PF ${v.profit_factor} | DD ${v.drawdown_pct}%`
      )
      .join("\n")
  );
}

async function handleChatSubmit(promptText) {
  const text = promptText.trim();
  if (!text) return;
  appendChat("user", text);

  const apiKey = localStorage.getItem(STORAGE.geminiKey);
  const model = localStorage.getItem(STORAGE.geminiModel) || "gemini-2.5-flash";
  const persona = PERSONAS[state.persona];

  if (!apiKey) {
    appendChat("pa", buildOfflineReply(text), `${persona.name} (Offline)`);
    return;
  }

  const sendBtn = document.getElementById("chatSendBtn");
  sendBtn.disabled = true;
  sendBtn.textContent = "…";

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const payload = {
      system_instruction: {
        parts: [
          {
            text: `${persona.system}\n\nCURRENT BOT SNAPSHOT JSON:\n${JSON.stringify(state.snapshot)}`,
          },
        ],
      },
      contents: [
        ...state.chatHistory.slice(-6),
        { role: "user", parts: [{ text }] },
      ],
    };

    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!resp.ok) {
      const errTxt = await resp.text();
      throw new Error(`Gemini HTTP ${resp.status}: ${errTxt.slice(0, 140)}`);
    }
    const data = await resp.json();
    const reply =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") ||
      "No response returned from Gemini.";

    state.chatHistory.push({ role: "user", parts: [{ text }] });
    state.chatHistory.push({ role: "model", parts: [{ text: reply }] });
    appendChat("pa", reply, persona.name);
  } catch (err) {
    appendChat("pa", `Gemini error: ${err.message}\n\n${buildOfflineReply(text)}`, persona.name);
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "Send";
  }
}

// =========================================================================
// Boot & Event Listeners
// =========================================================================
function init() {
  applySavedTheme();

  // Restore cached snapshot or load demo
  try {
    const cached = localStorage.getItem(STORAGE.snapshotCache);
    state.snapshot = cached ? JSON.parse(cached) : DEMO_SNAPSHOT;
  } catch {
    state.snapshot = DEMO_SNAPSHOT;
  }

  renderAll();
  appendChat(
    "pa",
    "Welcome back, Boss. I have your latest trading_org snapshot loaded. Ask me about tomorrow's Bursa Shariah picks, open risk, or US/HK performance."
  );

  // Market filter pills
  document.querySelectorAll(".ag-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".ag-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.marketFilter = btn.dataset.market;
      renderAll();
    });
  });

  // Log tabs
  document.querySelectorAll(".ag-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".ag-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.logTab = btn.dataset.logTab;
      renderLogs(state.snapshot);
    });
  });

  // Persona tabs
  document.querySelectorAll(".ag-persona").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".ag-persona").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.persona = btn.dataset.persona;
      state.chatHistory = [];
      appendChat("pa", `Switched to ${PERSONAS[state.persona].name}. How can I help?`);
    });
  });

  // Theme & privacy toggles
  document.getElementById("btnThemeToggle").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("td_theme_v3", next);
    renderChart(state.snapshot);
  });

  document.getElementById("btnHideBalances").addEventListener("click", () => {
    const hidden = document.body.classList.toggle("hide-balances");
    localStorage.setItem(STORAGE.hideBalances, hidden ? "1" : "0");
  });

  // Chat toggle
  const layout = document.getElementById("agLayout");
  document.getElementById("btnToggleChat").addEventListener("click", () => {
    layout.classList.toggle("chat-closed");
  });
  document.getElementById("btnCloseChat").addEventListener("click", () => {
    layout.classList.add("chat-closed");
  });

  // Chat form & quick chips
  document.getElementById("chatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = document.getElementById("chatInput");
    const val = inp.value;
    inp.value = "";
    handleChatSubmit(val);
  });

  document.querySelectorAll(".ag-chip").forEach((chip) => {
    chip.addEventListener("click", () => handleChatSubmit(chip.dataset.prompt));
  });

  // File load + drag & drop
  const loadJsonFile = async (file) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      parsed.source = "local-file";
      state.snapshot = parsed;
      localStorage.setItem(STORAGE.snapshotCache, JSON.stringify(parsed));
      renderAll();
      appendChat("pa", `Loaded ${file.name} (${parsed.generated_at || "local"}).`);
    } catch (err) {
      appendChat("pa", `Could not read JSON file: ${err.message}`);
    }
  };

  document.getElementById("jsonFileInput").addEventListener("change", (e) => {
    loadJsonFile(e.target.files?.[0]);
  });

  const dropZone = document.getElementById("dropZone");
  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("drag-over");
  });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drag-over"));
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
    loadJsonFile(e.dataTransfer?.files?.[0]);
  });

  // Sync & Settings modal
  const modal = document.getElementById("settingsModal");
  document.getElementById("btnSyncNow").addEventListener("click", syncFromGist);
  document.getElementById("btnSettings").addEventListener("click", () => {
    document.getElementById("inputGistId").value = localStorage.getItem(STORAGE.gistId) || "";
    document.getElementById("inputGithubToken").value = localStorage.getItem(STORAGE.ghToken) || "";
    document.getElementById("inputGeminiKey").value = localStorage.getItem(STORAGE.geminiKey) || "";
    document.getElementById("inputGeminiModel").value =
      localStorage.getItem(STORAGE.geminiModel) || "gemini-2.5-flash";
    modal.hidden = false;
  });
  document.getElementById("btnCloseSettings").addEventListener("click", () => (modal.hidden = true));
  document.getElementById("btnLoadDemo").addEventListener("click", () => {
    state.snapshot = DEMO_SNAPSHOT;
    localStorage.removeItem(STORAGE.snapshotCache);
    renderAll();
    modal.hidden = true;
  });
  document.getElementById("btnClearKeys").addEventListener("click", () => {
    [STORAGE.gistId, STORAGE.ghToken, STORAGE.geminiKey].forEach((k) => localStorage.removeItem(k));
    document.getElementById("inputGistId").value = "";
    document.getElementById("inputGithubToken").value = "";
    document.getElementById("inputGeminiKey").value = "";
  });
  document.getElementById("settingsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    localStorage.setItem(STORAGE.gistId, document.getElementById("inputGistId").value.trim());
    localStorage.setItem(STORAGE.ghToken, document.getElementById("inputGithubToken").value.trim());
    localStorage.setItem(STORAGE.geminiKey, document.getElementById("inputGeminiKey").value.trim());
    localStorage.setItem(
      STORAGE.geminiModel,
      document.getElementById("inputGeminiModel").value.trim() || "gemini-2.5-flash"
    );
    modal.hidden = true;
    if (localStorage.getItem(STORAGE.gistId)) await syncFromGist();
  });

  // Auto-sync on load if Gist is configured
  if (localStorage.getItem(STORAGE.gistId)) {
    syncFromGist();
  }
}

document.addEventListener("DOMContentLoaded", init);
