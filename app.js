(() => {
  "use strict";
  const D = window.FACECOT_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = n => Number(n).toFixed(2);

  /* ---------- 1. Taxonomy explorer ---------- */
  let taxGroup = "All", taxSelected = "Photo";
  const taxRows = $("#tax-rows"), taxDetail = $("#tax-detail");
  function renderTaxonomy() {
    const items = D.taxonomy.filter(t => taxGroup === "All" || t.group === taxGroup);
    const max = Math.max(...items.map(t => t.gold + t.silver));
    taxRows.innerHTML = items.map(t => {
      const total = t.gold + t.silver;
      const gw = (t.gold / max) * 100, sw = (t.silver / max) * 100;
      return `<div class="tax-row ${t.name === taxSelected ? "selected" : ""}" data-name="${esc(t.name)}">
        <div class="tax-name">${esc(t.name)}</div>
        <div class="bar-track"><div class="bar-gold" style="width:${gw}%"></div><div class="bar-silver" style="width:${sw}%"></div></div>
        <div class="tax-num">${total.toLocaleString()}</div>
      </div>`;
    }).join("");
    $$(".tax-row", taxRows).forEach(row => row.addEventListener("click", () => {
      taxSelected = row.dataset.name; renderTaxonomy();
    }));
    const sel = D.taxonomy.find(t => t.name === taxSelected) || items[0];
    const goldPct = (sel.gold / (sel.gold + sel.silver) * 100).toFixed(1);
    taxDetail.innerHTML = `
      <span class="tag ${sel.group === "Live" ? "teal" : sel.group === "3D Mask" ? "amber" : ""}">${esc(sel.group)}</span>
      <h3 style="margin-top:10px">${esc(sel.name)}</h3>
      <div class="hint">“${esc(sel.hint)}”</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:.83rem">
        <div><div style="color:var(--muted)">Gold100K</div><b>${sel.gold.toLocaleString()}</b></div>
        <div><div style="color:var(--muted)">Silver982K</div><b>${sel.silver.toLocaleString()}</b></div>
        <div><div style="color:var(--muted)">Total</div><b>${(sel.gold + sel.silver).toLocaleString()}</b></div>
        <div><div style="color:var(--muted)">Gold share</div><b>${goldPct}%</b></div>
      </div>`;
  }
  $$("#tax-tabs .tab").forEach(btn => btn.addEventListener("click", () => {
    $$("#tax-tabs .tab").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    taxGroup = btn.dataset.group;
    const first = D.taxonomy.find(t => taxGroup === "All" || t.group === taxGroup);
    taxSelected = first.name;
    renderTaxonomy();
  }));
  renderTaxonomy();

  /* ---------- 2. Six-stage CoT anatomy ---------- */
  const STAGES = [
    {
      name: "Caption", sub: "Global scene context", focus: "whole frame",
      why: "Anchors the model in the overall capture environment — lighting, background, framing, and device context — before any local judgement. Macroscopic cues such as a screen bezel, paper edge, or unnatural illumination often appear here first.",
      text: "<Caption>\nA front-facing portrait of a person holding a printed facial photograph up to the camera, with a visible white paper border and flat even lighting.\n</Caption>"
    },
    {
      name: "Facial Description", sub: "Localize the face", focus: "face bounding region",
      why: "Directs attention to the facial region itself, the area most frequently imitated in presentation attacks. Isolating the face prevents the model from relying on irrelevant background statistics.",
      text: "<Facial Description>\nThe central face shows a frontal pose with a sharply bounded oval contour; no natural depth transition is visible between the cheeks and the surrounding paper surface.\n</Facial Description>"
    },
    {
      name: "Facial Attributes", sub: "Fine texture & expression", focus: "skin texture, eyes, lips",
      why: "Forces fine-grained perception of skin texture, specular highlights, eye moisture, and expression consistency — the exact micro-cues that separate a live face from a reproduction.",
      text: "<Facial Attributes>\nSkin texture appears uniformly smoothed with halftone-like dot structure; the eyes lack wet specular highlights and the lips show printed edge aliasing rather than natural shading.\n</Facial Attributes>"
    },
    {
      name: "Reasoning", sub: "Fuse global + local evidence", focus: "cross-checking all cues",
      why: "Combines scene-level and face-level observations into a single causal argument. This is where the model weighs competing hypotheses (live vs. print) instead of jumping to a label.",
      text: "<Reasoning>\nThe white paper border, absence of parallax or depth at the face boundary, halftone texture, and missing eye highlights jointly indicate that the camera is recording a printed photograph rather than a live person.\n</Reasoning>"
    },
    {
      name: "Spoofing Description", sub: "Name the attack mechanism", focus: "spoof artifact map",
      why: "Explicitly identifies the attack category and physical mechanism. Beyond improving accuracy, this gives security operators an auditable explanation of <i>why</i> access was denied.",
      text: "<Spoofing Description>\nA 2D print attack: a photograph of a face presented on white paper to the camera (A4 / facial-print style), with visible paper edges and no liveness signals.\n</Spoofing Description>"
    },
    {
      name: "Conclusion", sub: "Binary verdict", focus: "final decision",
      why: "Collapses the evidence chain into a single parseable verdict used both for classification metrics and for the regex-based reward in the caption model's RL stage.",
      text: "<Conclusion>\nYes, this is a spoofing attack. Real/No\n</Conclusion>"
    }
  ];
  // Attention SVG with region dependent on stage index
  const attentionShapes = [
    `<rect x="14" y="14" width="152" height="152" rx="8" fill="none" stroke="#3d5afe" stroke-width="3" stroke-dasharray="7 4"/>`,
    `<rect x="42" y="26" width="96" height="120" rx="14" fill="none" stroke="#3d5afe" stroke-width="3"/>`,
    `<rect x="64" y="62" width="24" height="14" rx="6" fill="none" stroke="#f59e0b" stroke-width="2.5"/><rect x="96" y="62" width="24" height="14" rx="6" fill="none" stroke="#f59e0b" stroke-width="2.5"/><path d="M72 118 Q90 126 108 118" fill="none" stroke="#f59e0b" stroke-width="2.5"/>`,
    `<circle cx="90" cy="90" r="52" fill="none" stroke="#00b3a6" stroke-width="2.5" stroke-dasharray="4 4"/><path d="M30 40 L150 140 M150 40 L30 140" stroke="#00b3a6" stroke-width="1" opacity=".4"/>`,
    `<path d="M18 154 L40 130 M158 20 L136 44" stroke="#e5484d" stroke-width="3" stroke-linecap="round"/><rect x="14" y="14" width="152" height="152" rx="8" fill="none" stroke="#e5484d" stroke-width="2" stroke-dasharray="5 4"/>`,
    `<circle cx="90" cy="90" r="66" fill="#e5484d" opacity=".12"/><text x="90" y="95" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="800" fill="#c62f34">SPOOF</text>`
  ];
  let stageIdx = 0, autoTimer = null;
  function renderStage() {
    const s = STAGES[stageIdx];
    $("#cot-list").innerHTML = STAGES.map((x, i) => `
      <button class="cot-item ${i === stageIdx ? "active" : ""}" data-i="${i}">
        <span class="ci-idx">${i + 1}</span>
        <div><div class="ci-name">${esc(x.name)}</div><div class="ci-sub">${esc(x.sub)}</div></div>
      </button>`).join("");
    $$(".cot-item").forEach(b => b.addEventListener("click", () => { stageIdx = +b.dataset.i; renderStage(); }));
    $("#cot-stage").innerHTML = `
      <div class="stage-top"><h3>${stageIdx + 1}. ${esc(s.name)}</h3><span class="tag ${stageIdx >= 4 ? "amber" : ""}">${esc(s.focus)}</span></div>
      <div class="stage-body">
        <div class="attention">
          <svg viewBox="0 0 180 180" role="img" aria-label="Attention focus: ${esc(s.focus)}">
            <rect width="180" height="180" rx="10" fill="#e9ecf8"/>
            <rect x="14" y="14" width="152" height="152" rx="7" fill="#fff" stroke="#d6dcf0"/>
            <ellipse cx="90" cy="92" rx="34" ry="46" fill="#f5dbca" stroke="#c8a68b"/>
            <path d="M56 84 Q90 62 124 84" fill="none" stroke="#68544b" stroke-width="6" stroke-linecap="round"/>
            <circle cx="77" cy="91" r="3.5" fill="#3b312d"/><circle cx="103" cy="91" r="3.5" fill="#3b312d"/>
            <path d="M78 122 Q90 128 102 122" fill="none" stroke="#ad726a" stroke-width="2.5" stroke-linecap="round"/>
            ${attentionShapes[stageIdx]}
          </svg>
          <div class="cap">Attention: ${esc(s.focus)}</div>
        </div>
        <div>
          <p class="why">${s.why}</p>
          <div class="quotebox">${esc(s.text)}</div>
          <div class="quote-cap">Illustrative schematic example (not a dataset sample)</div>
        </div>
      </div>
      <div class="stage-ctrl">
        <button class="mini-btn" id="cot-prev">← Previous</button>
        <button class="mini-btn primary" id="cot-play">${autoTimer ? "⏸ Pause" : "▶ Auto-play"}</button>
        <button class="mini-btn" id="cot-next">Next →</button>
        <span style="margin-left:auto;font-family:var(--mono);font-size:.76rem;color:var(--muted)">${stageIdx + 1} / 6</span>
      </div>`;
    $("#cot-prev").onclick = () => { stageIdx = (stageIdx + 5) % 6; renderStage(); };
    $("#cot-next").onclick = () => { stageIdx = (stageIdx + 1) % 6; renderStage(); };
    $("#cot-play").onclick = () => {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
      else autoTimer = setInterval(() => { stageIdx = (stageIdx + 1) % 6; renderStage(); }, 2800);
      renderStage();
    };
  }
  renderStage();

  /* ---------- 3. CEPL module info ---------- */
  const MODS = {
    encoder: "<b>Stage 1:</b> full-parameter SFT on CoT annotations turns the vision encoder into a fine-grained artifact detector. <b>Stage 2:</b> this exact encoder is inherited — the single most important transfer in CEPL.",
    connector: "<b>Stage 1:</b> jointly optimized with the encoder and decoder. <b>Stage 2:</b> reset to original pretrained weights and adapted with LoRA, so the freshly aligned projection does not lock in Stage-1 language behavior.",
    llm: "<b>Stage 1:</b> full-parameter SFT on CoT text. <b>Stage 2:</b> reset to original pretrained weights and fine-tuned with LoRA on CoT + binary labels, preventing the classification task from overriding the pretrained language prior.",
    whyreset: "If the connector and language decoder were also carried over, the Stage-2 binary loss would quickly reshape them around the short label target and undo the delicate visual–linguistic alignment built in Stage 1. Keeping only the vision encoder preserves the sharpened perception while giving the decision head a clean start."
  };
  function setMod(k) {
    $$("#mod-pills .mod-pill").forEach(b => b.classList.toggle("active", b.dataset.mod === k));
    $("#mod-info").innerHTML = MODS[k];
  }
  $$("#mod-pills .mod-pill").forEach(b => b.addEventListener("click", () => setMod(b.dataset.mod)));
  setMod("encoder");

  /* ---------- Chart helpers ---------- */
  function groupedBarsSVG(items, opts = {}) {
    // items: [{label, a, b, la, lb}] ; a/b are two series values (0-100 scale)
    const W = opts.w || 680, rowH = 34, top = 26, bottom = 20, labelW = opts.labelW || 160;
    const H = top + items.length * rowH + bottom;
    const plotW = W - labelW - 74, maxV = opts.max || 100;
    const cA = opts.colorA || "#3d5afe", cB = opts.colorB || "#00b3a6";
    let out = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.aria || "Grouped bar chart")}">`;
    // grid
    for (let t = 0; t <= 4; t++) {
      const x = labelW + plotW * t / 4;
      out += `<line class="gridline" x1="${x}" y1="${top - 8}" x2="${x}" y2="${H - bottom}"/>`;
      out += `<text class="axis" x="${x}" y="${H - 4}" text-anchor="middle">${Math.round(maxV * t / 4)}</text>`;
    }
    items.forEach((it, i) => {
      const y = top + i * rowH;
      const wa = Math.max(2, (it.a / maxV) * plotW), wb = Math.max(2, (it.b / maxV) * plotW);
      out += `<text x="${labelW - 10}" y="${y + 18}" text-anchor="end" fill="#3c4663" font-size="11.5" font-weight="650">${esc(it.label)}</text>`;
      out += `<rect x="${labelW}" y="${y + 2}" width="${wa}" height="12" rx="3" fill="${cA}"><title>${esc(it.la || "Series A")}: ${fmt(it.a)}</title></rect>`;
      out += `<text class="val-label" x="${labelW + wa + 6}" y="${y + 12}">${fmt(it.a)}</text>`;
      out += `<rect x="${labelW}" y="${y + 17}" width="${wb}" height="12" rx="3" fill="${cB}"><title>${esc(it.lb || "Series B")}: ${fmt(it.b)}</title></rect>`;
      out += `<text class="val-label" x="${labelW + wb + 6}" y="${y + 27}">${fmt(it.b)}</text>`;
    });
    out += `</svg>`;
    if (opts.legend) {
      out += `<div class="legend"><span><i class="swatch" style="background:${cA}"></i> ${esc(opts.legend[0])}</span><span><i class="swatch" style="background:${cB}"></i> ${esc(opts.legend[1])}</span></div>`;
    }
    return out;
  }

  /* ---------- 4. CEPL + ablations charts ---------- */
  $("#chart-cepl").innerHTML = groupedBarsSVG(
    D.cepl.map(c => ({ label: c.name, a: c.hter, b: c.auc, la: "HTER", lb: "AUC" })),
    { aria: "CEPL ablation", labelW: 170, legend: ["HTER (%) ↓", "AUC (%) ↑"] }
  ) + `<p class="note">CEPL vs. single-stage: <b>−1.19% HTER, +0.68% AUC</b>. Adding Stage-3 RL on already SFT-saturated data gives a small AUC bump (+0.23) with slightly higher HTER (+0.15).</p>`;

  const A = D.ablations;
  $("#chart-ablation").innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <div><div style="font-size:.78rem;font-weight:800;color:var(--muted);margin-bottom:6px">CoT data at 448 px</div>${groupedBarsSVG(A.cot448.map(x=>({label:x.name,a:x.hter,b:x.auc})),{w:340,labelW:120,legend:["HTER ↓","AUC ↑"]})}</div>
      <div><div style="font-size:.78rem;font-weight:800;color:var(--muted);margin-bottom:6px">RL-refined CoT as training data</div>${groupedBarsSVG(A.rlData.map(x=>({label:x.name,a:x.hter,b:x.auc,la:"HTER",lb:"AUC"})),{w:340,labelW:120,colorA:"#f59e0b",colorB:"#00b3a6",legend:["HTER ↓","AUC ↑"]})}</div>
      <div><div style="font-size:.78rem;font-weight:800;color:var(--muted);margin-bottom:6px">Resolution (single-stage + CoT)</div>${groupedBarsSVG(A.resSingle.map(x=>({label:x.name,a:x.hter,b:x.auc})),{w:340,labelW:96,legend:["HTER ↓","AUC ↑"]})}</div>
      <div><div style="font-size:.78rem;font-weight:800;color:var(--muted);margin-bottom:6px">Low-resolution CoT effect</div>${groupedBarsSVG(A.lowRes.map(x=>({label:x.name,a:x.hter,b:x.auc})),{w:340,labelW:124,legend:["HTER ↓","AUC ↑"]})}</div>
    </div>`;

  /* ---------- 5. Interactive benchmark explorer ---------- */
  const ALL_METHODS = Object.keys(D.methods);
  let activeMethods = new Set(["I-FAS", "Ours-CelebA", "Ours-100K", "Ours-All"]);
  let metric = "auc", sortBy = "dataset";
  const mi = metric === "auc" ? 1 : 0;
  function renderChips() {
    $("#method-chips").innerHTML = ALL_METHODS.map(m => {
      const on = activeMethods.has(m);
      return `<label class="chip ${on ? "" : "off"}"><input type="checkbox" value="${esc(m)}" ${on ? "checked" : ""}><span class="swatch" style="background:${MCOLOR[m]}"></span>${esc(m)}</label>`;
    }).join("");
    $$("#method-chips input").forEach(inp => inp.addEventListener("change", () => {
      inp.checked ? activeMethods.add(inp.value) : activeMethods.delete(inp.value);
      renderChips(); renderBenchmarks();
    }));
  }
  const MCOLOR = {
    "ViTAF": "#94a3c4", "ViT-B": "#8ea3ca", "ViT-L": "#7d96c3", "FLIP": "#a78bfa",
    "I-FAS": "#f59e0b", "Ours-CelebA": "#5b8bff", "Ours-100K": "#3d5afe", "Ours-All": "#00b3a6"
  };
  function renderBenchmarks() {
    const names = ALL_METHODS.filter(m => activeMethods.has(m));
    let idxs = D.benchmarks.map((_, i) => i);
    if (sortBy === "gain") idxs.sort((x, y) => {
      const gx = D.methods["Ours-All"][x][mi] - D.methods["I-FAS"][x][mi];
      const gy = D.methods["Ours-All"][y][mi] - D.methods["I-FAS"][y][mi];
      return metric === "auc" ? gy - gx : gx - gy;
    });
    if (sortBy === "ours") idxs.sort((x, y) => metric === "auc" ? D.methods["Ours-All"][y][mi] - D.methods["Ours-All"][x][mi] : D.methods["Ours-All"][x][mi] - D.methods["Ours-All"][y][mi]);

    // SVG grouped horizontal bars per benchmark
    const W = 980, labelW = 168, rowH = 12 + names.length * 13 + 12, top = 28, bottom = 22;
    const H = top + idxs.length * rowH + bottom, plotW = W - labelW - 52;
    const minV = metric === "auc" ? 50 : 0, maxV = 100;
    const scale = v => Math.max(0, Math.min(1, (v - minV) / (maxV - minV))) * plotW;
    let svg = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Benchmark comparison across selected methods">`;
    for (let t = 0; t <= 4; t++) {
      const x = labelW + plotW * t / 4;
      svg += `<line class="gridline" x1="${x}" y1="${top - 10}" x2="${x}" y2="${H - bottom}"/><text class="axis" x="${x}" y="${H - 5}" text-anchor="middle">${(minV + (maxV - minV) * t / 4).toFixed(0)}</text>`;
    }
    idxs.forEach((bi, r) => {
      const y0 = top + r * rowH;
      svg += `<text x="${labelW - 10}" y="${y0 + rowH / 2 + 4}" text-anchor="end" fill="#2a3352" font-size="11" font-weight="700">${esc(D.benchmarks[bi])}</text>`;
      names.forEach((m, k) => {
        const val = D.methods[m][bi][mi];
        const bw = Math.max(2, scale(val));
        const yy = y0 + 4 + k * 13;
        svg += `<rect x="${labelW}" y="${yy}" width="${bw}" height="9.5" rx="2.5" fill="${MCOLOR[m]}"><title>${esc(m)} on ${esc(D.benchmarks[bi])}: ${fmt(val)}%</title></rect>`;
        svg += `<text class="val-label" x="${labelW + bw + 5}" y="${yy + 8}" style="font-size:8.5px">${val.toFixed(1)}</text>`;
      });
    });
    svg += `</svg>`;
    $("#chart-benchmarks").innerHTML = svg;

    // table with exact values + delta
    let html = `<table><thead><tr><th>Benchmark</th>` + names.map(m => `<th>${esc(m)}</th>`).join("") + `<th>Δ Ours-All vs I-FAS</th></tr></thead><tbody>`;
    idxs.forEach(bi => {
      const d = D.methods["Ours-All"][bi][mi] - D.methods["I-FAS"][bi][mi];
      const good = metric === "auc" ? d >= 0 : d <= 0;
      const sign = d > 0 ? "+" : "";
      html += `<tr><td>${esc(D.benchmarks[bi])}</td>` + names.map(m => `<td>${fmt(D.methods[m][bi][mi])}</td>`).join("") +
        `<td class="${good ? "pos" : "neg"}">${sign}${d.toFixed(2)}</td></tr>`;
    });
    html += `<tr class="delta"><td><b>Reported Avg.</b></td>` + names.map(m => `<td><b>${fmt(D.methods[m][11][mi])}</b></td>`).join("") +
      `<td class="pos"><b>${D.methods["Ours-All"][11][mi] - D.methods["I-FAS"][11][mi] > 0 ? "+" : ""}${(D.methods["Ours-All"][11][mi] - D.methods["I-FAS"][11][mi]).toFixed(2)}</b></td></tr>`;
    html += `</tbody></table>`;
    $("#benchmark-table").innerHTML = html;
  }
  $$("#metric-auc,#metric-hter").forEach(b => b.addEventListener("click", () => {
    $$("#metric-auc,#metric-hter").forEach(x => x.classList.remove("active"));
    b.classList.add("active"); metric = b.dataset.metric; renderBenchmarks();
  }));
  $("#sort-select").addEventListener("change", e => { sortBy = e.target.value; renderBenchmarks(); });
  renderChips(); renderBenchmarks();

  /* ---------- 6. Supplementary comparison charts ---------- */
  $("#chart-backbones").innerHTML = groupedBarsSVG(
    D.backbones.map(x => ({ label: `${x.name}\n${x.mode}`.replace("\n", " · "), a: x.hter, b: x.auc, la: "HTER", lb: "AUC" })),
    { w: 520, labelW: 215, legend: ["HTER (%) ↓", "AUC (%) ↑"] }
  );
  const roseShort = {
    Mc: "cut-eye/mouth mask", Mf: "full-face mask", Mu: "upper-cut mask",
    Pq: "quivering print", Ps: "still print", Vl: "Lenovo LCD replay", Vm: "Mac LCD replay"
  };
  $("#chart-rose").innerHTML = groupedBarsSVG(
    D.roseYoutu.map(x => ({ label: `${x.code} · ${roseShort[x.code]} (${x.n})`, a: x.zero, b: x.sft, la: "Zero-shot", lb: "FaceCoT SFT" })),
    { w: 520, labelW: 190, colorA: "#b8c2df", colorB: "#00b3a6", legend: ["Zero-shot ACC (%)", "Fine-tuned ACC (%)"] }
  );
  $("#chart-lowres").innerHTML = groupedBarsSVG(
    A.lowRes.map(x => ({ label: x.name, a: x.hter, b: x.auc, la: "HTER", lb: "AUC" })),
    { w: 520, labelW: 150, colorA: "#f59e0b", colorB: "#3d5afe", legend: ["HTER (%) ↓", "AUC (%) ↑"] }
  );
  // Four-domain generalization: zoomed 95-100% axis so sub-point differences stay visible
  (function zoomDG() {
    const items = D.dg, W = 520, labelW = 110, rowH = 32, top = 22, plotW = 330;
    const H = top + items.length * rowH + 20, minV = 95, maxV = 100;
    const sx = v => labelW + Math.max(0, (v - minV) / (maxV - minV)) * plotW;
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Four-domain generalization AUC comparison">`;
    for (let t = 0; t <= 5; t++) {
      const x = labelW + plotW * t / 5;
      s += `<line class="gridline" x1="${x}" y1="${top - 6}" x2="${x}" y2="${H - 18}"/><text class="axis" x="${x}" y="${H - 3}" text-anchor="middle">${(minV + t).toFixed(0)}</text>`;
    }
    items.forEach((it, i) => {
      const y = top + i * rowH;
      s += `<text x="${labelW - 8}" y="${y + 16}" text-anchor="end" fill="#3c4663" font-size="11" font-weight="700">${esc(it.split)}</text>`;
      s += `<rect x="${labelW}" y="${y + 2}" width="${Math.max(2, sx(it.ifasA) - labelW)}" height="11" rx="3" fill="#f59e0b"><title>I-FAS AUC ${fmt(it.ifasA)}</title></rect>`;
      s += `<text class="val-label" x="${sx(it.ifasA) + 5}" y="${y + 11}">${fmt(it.ifasA)}</text>`;
      s += `<rect x="${labelW}" y="${y + 16}" width="${Math.max(2, sx(it.oursA) - labelW)}" height="11" rx="3" fill="#00b3a6"><title>Ours AUC ${fmt(it.oursA)}</title></rect>`;
      s += `<text class="val-label" x="${sx(it.oursA) + 5}" y="${y + 25}">${fmt(it.oursA)}</text>`;
    });
    s += `</svg><div class="legend"><span><i class="swatch" style="background:#f59e0b"></i> I-FAS AUC (%)</span><span><i class="swatch" style="background:#00b3a6"></i> Ours AUC (%)</span></div><p class="note">Average HTER also improves from 1.33% to 1.06%. Axis zoomed to 95–100% to make sub-point differences visible.</p>`;
    $("#chart-dg").innerHTML = s;
  })();

  /* ---------- 7. Logit lab ---------- */
  function updateLab() {
    const lno = +$("#lno").value, lyes = +$("#lyes").value, tau = +$("#tau").value;
    $("#lno-val").textContent = lno.toFixed(1);
    $("#lyes-val").textContent = lyes.toFixed(1);
    $("#tau-val").textContent = tau.toFixed(2);
    // numerically stable softmax over two logits
    const m = Math.max(lno, lyes);
    const p = Math.exp(lno - m) / (Math.exp(lno - m) + Math.exp(lyes - m));
    $("#pval").textContent = (p * 100).toFixed(2) + "%";
    $("#prob-fill").style.width = (p * 100).toFixed(2) + "%";
    const v = $("#verdict");
    v.textContent = p >= tau ? "PREDICTION: REAL" : "PREDICTION: SPOOF";
    v.classList.toggle("fake", p < tau);
    $("#margin-note").innerHTML = `Logit margin ℓ<sub>No</sub> − ℓ<sub>Yes</sub> = <b>${(lno - lyes).toFixed(1)}</b>. ${Math.abs(p - tau) < 0.05 ? "Close to the decision boundary — a small logit shift flips the verdict, which is why calibrated continuous scores matter for AUC/HTER." : "Comfortably away from the threshold — deterministic beam = 1 decoding keeps this score reproducible."}`;
  }
  ["#lno", "#lyes", "#tau"].forEach(id => $(id).addEventListener("input", updateLab));
  updateLab();

  /* ---------- 8. Copy BibTeX + reveal ---------- */
  $("#copy-bib").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("#bibtex").textContent.trim()); $("#copy-bib").textContent = "Copied ✓"; }
    catch { $("#copy-bib").textContent = "Select & copy"; }
    setTimeout(() => { $("#copy-bib").textContent = "Copy BibTeX"; }, 2000);
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .06 });
  $$(".reveal").forEach(el => io.observe(el));
})();
