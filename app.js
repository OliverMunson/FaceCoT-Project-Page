/* ==========================================================================
   FaceCoT / Forensic Dossier — all interactions & procedural graphics
   No external dependencies. All quantitative data in data.js.

   Module index
     00  shared helpers, reveal-on-scroll, active-nav, progress rail
     00b FIG.1 pipeline overview (procedural SVG, clickable)
     01  hero procedural canvas + clickable six-stage log
     01b BibTeX copy button
     01c Presentation Mode (full-screen lecture deck)
     02  attack taxonomy tree + subtype dossier
     03  six-stage evidence lab (procedural canvas)
     04  dual-reward RL rule demonstration + schematic audit grid
     05  CEPL weight-flow diagram + ablation + method specification
     06  results: paired slope / heatmap + published Table 1 + appendix tables
     07  first-token decision plane (Eq. 2)
   ========================================================================== */
(function () {
  "use strict";
  const D = window.FACECOT_DATA;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const NS = "http://www.w3.org/2000/svg";
  const fmt = (n, d = 2) => Number(n).toFixed(d);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function svg(tag, attrs = {}, text) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function seeded(seed) {
    let x = seed >>> 0;
    return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
  }

  /* ---------- reveal + nav ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.08 });
  $$(".reveal").forEach(e => io.observe(e));

  const navLinks = $$("#nav a[href^='#']");
  const secIO = new IntersectionObserver(entries => {
    if (window.scrollY < 400) { navLinks.forEach(a => a.classList.remove("active")); return; }
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  $$("main section[id]").forEach(s => secIO.observe(s));

  const railLinks = $$("#chapterRail a");
  const progressEl = $("#scrollProgress");
  function onScrollChrome() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progressEl) progressEl.style.width = (max > 0 ? (window.scrollY / max * 100) : 0).toFixed(2) + "%";
    let current = "";
    $$("main section[id]").forEach(s => {
      if (s.getBoundingClientRect().top <= window.innerHeight * 0.42) current = s.id;
    });
    railLinks.forEach(a => a.classList.toggle("active", a.dataset.ch === current));
  }
  window.addEventListener("scroll", onScrollChrome, { passive: true });
  window.addEventListener("resize", onScrollChrome);
  onScrollChrome();

  /* ---------- FIG. 1 / whole-pipeline overview ---------- */
  function drawPipeline() {
    const s = $("#pipelineSvg");
    if (!s) return;
    s.innerHTML = "";
    const blocks = [
      { n: "01 / SOURCES", title: "CelebA-Spoof + WFAS", l1: "14 attack subtypes", l2: "in-the-lab & in-the-wild", color: "#6f8bff", href: "#taxonomy" },
      { n: "02 / GOLD 100K", title: "GPT-4o + expert", l1: "98,976 first-pass matches", l2: "581 hard cases by hand", color: "#37e6bc", href: "#evidence" },
      { n: "03 / SILVER 982K", title: "SFT caption + RL", l1: "88% → 99.6% audit", l2: "r_acc + r_fmt, no judge", color: "#f5b942", href: "#rl" },
      { n: "04 / CEPL", title: "VEP → MJT + LoRA", l1: "encoder carried over", l2: "connector + LLM reset", color: "#37e6bc", href: "#cepl" },
      { n: "05 / EVALUATION", title: "11 cross-domain sets", l1: "97.77% avg. AUC", l2: "6.30% avg. HTER", color: "#6f8bff", href: "#results" }
    ];
    const W = 208, gap = 28, y = 34, H = 168;
    blocks.forEach((b, i) => {
      const x = 24 + i * (W + gap);
      const g = svg("g", { class: "pipe-block" });
      g.appendChild(svg("rect", { class: "pipe-card", x, y, width: W, height: H, fill: "#0c1019", stroke: b.color, "stroke-width": 1 }));
      g.appendChild(svg("rect", { x, y, width: W, height: 3, fill: b.color }));
      g.appendChild(svg("text", { x: x + 14, y: y + 26, fill: b.color, "font-size": 10, "font-weight": 700, "letter-spacing": "0.1em" }, b.n));
      g.appendChild(svg("text", { x: x + 14, y: y + 60, fill: "#edf1f8", "font-size": 15, "font-weight": 700 }, b.title));
      g.appendChild(svg("line", { x1: x + 14, y1: y + 76, x2: x + W - 14, y2: y + 76, stroke: "#1d2738" }));
      g.appendChild(svg("text", { x: x + 14, y: y + 101, fill: "#a9b5ca", "font-size": 10.5 }, b.l1));
      g.appendChild(svg("text", { x: x + 14, y: y + 122, fill: "#a9b5ca", "font-size": 10.5 }, b.l2));
      g.appendChild(svg("text", { x: x + 14, y: y + 150, fill: "#6b7891", "font-size": 9.5, "letter-spacing": "0.09em" }, "INSPECT SECTION →"));
      g.addEventListener("click", () => { const t = $(b.href); if (t) t.scrollIntoView({ behavior: "smooth" }); });
      s.appendChild(g);
      if (i < blocks.length - 1) {
        const ax = x + W + 4;
        s.appendChild(svg("line", { x1: ax, y1: y + H / 2, x2: ax + gap - 8, y2: y + H / 2, stroke: "#6b7891", "stroke-width": 1.4 }));
        s.appendChild(svg("path", { d: `M${ax + gap - 12} ${y + H / 2 - 4} L${ax + gap - 6} ${y + H / 2} L${ax + gap - 12} ${y + H / 2 + 4}`, fill: "none", stroke: "#6b7891", "stroke-width": 1.4 }));
      }
    });
    s.appendChild(svg("text", { x: 24, y: 238, fill: "#6b7891", "font-size": 10, "letter-spacing": "0.06em" },
      "1.08M SAMPLES TOTAL (GOLD 100K + SILVER 982K) · MINICPMV-2.6-8B BACKBONE · 448 × 448 RGB · ALL FIGURES CREDITED TO ARXIV:2506.01783V3"));
  }
  drawPipeline();

  /* ========================================================================
     01 / HERO — procedural forensic scan + staged log
     ======================================================================== */
  const heroCanvas = $("#heroCanvas");
  const hctx = heroCanvas.getContext("2d");
  const heroTag = $("#heroCanvasTag");
  const logLines = $$("#heroLog .log-line");
  const heroStages = [
    "SCAN 01 · GLOBAL SCENE",
    "SCAN 02 · FACE CONTOUR",
    "SCAN 03 · MICRO TEXTURE",
    "SCAN 04 · EVIDENCE FUSION",
    "SCAN 05 · PRINT ATTACK",
    "VERDICT · SPOOF DETECTED"
  ];
  const heroPlayState = $("#heroPlayState");
  let heroActive = 0;
  let heroAuto = true;
  function setHeroStage(i) {
    heroActive = i;
    logLines.forEach((l, k) => { l.classList.toggle("on", k === i); l.classList.toggle("done", k < i); });
    heroTag.textContent = heroStages[i];
  }
  logLines.forEach((l, i) => l.addEventListener("click", () => {
    heroAuto = false;
    if (heroPlayState) heroPlayState.textContent = "MANUAL · STAGE " + String(i + 1).padStart(2, "0");
    setHeroStage(i);
  }));
  setHeroStage(0);
  let heroStepT = 0;

  function drawHero(ts) {
    const w = heroCanvas.width, h = heroCanvas.height;
    const t = ts * 0.001;
    hctx.clearRect(0, 0, w, h);
    hctx.fillStyle = "#070b12";
    hctx.fillRect(0, 0, w, h);

    // fine measurement grid
    hctx.strokeStyle = "rgba(43,57,82,.55)";
    hctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 24) { hctx.beginPath(); hctx.moveTo(x, 0); hctx.lineTo(x, h); hctx.stroke(); }
    for (let y = 0; y <= h; y += 24) { hctx.beginPath(); hctx.moveTo(0, y); hctx.lineTo(w, y); hctx.stroke(); }

    // halftone / subpixel texture patch — density tightens on attribute inspection
    const rand = seeded(77);
    const pitch = heroActive === 2 ? 5 : 7;
    for (let y = 58; y < h - 58; y += pitch) {
      for (let x = 58; x < w - 58; x += pitch) {
        const dx = (x - w / 2) / 118, dy = (y - h / 2) / 148;
        if (dx * dx + dy * dy > 1.05) continue;
        const v = rand();
        const r = 0.55 + v * (heroActive === 2 ? 1.5 : 1.1);
        hctx.fillStyle = heroActive === 5
          ? (v > .55 ? "rgba(255,95,82,.30)" : "rgba(55,230,188,.14)")
          : (v > .55 ? "rgba(55,230,188,.24)" : "rgba(111,139,255,.16)");
        hctx.beginPath(); hctx.arc(x, y, r, 0, Math.PI * 2); hctx.fill();
      }
    }
    // fine measurement ticks along frame edges
    hctx.strokeStyle = "rgba(109,118,129,.55)";
    hctx.lineWidth = 1;
    for (let x = 40; x <= w - 40; x += 20) {
      const len = x % 100 === 0 ? 7 : 3;
      hctx.beginPath(); hctx.moveTo(x, 16); hctx.lineTo(x, 16 + len); hctx.stroke();
      hctx.beginPath(); hctx.moveTo(x, h - 16); hctx.lineTo(x, h - 16 - len); hctx.stroke();
    }
    hctx.fillStyle = "rgba(168,174,182,.7)";
    hctx.font = "9px Consolas, monospace";
    hctx.fillText(`ROI ${String(heroActive + 1).padStart(2, "0")}/06 · 448×448 · 0x${(77 + heroActive * 31).toString(16).toUpperCase()}`, 18, 24);

    // abstract face contour (no cartoon features)
    hctx.strokeStyle = "rgba(237,241,248,.48)";
    hctx.lineWidth = 1.4;
    hctx.beginPath(); hctx.ellipse(w / 2, h / 2, 112, 146, 0, 0, Math.PI * 2); hctx.stroke();
    hctx.strokeStyle = "rgba(237,241,248,.2)";
    hctx.setLineDash([4, 5]);
    hctx.beginPath(); hctx.moveTo(w / 2, 34); hctx.lineTo(w / 2, h - 34); hctx.moveTo(34, h / 2); hctx.lineTo(w - 34, h / 2); hctx.stroke();
    hctx.setLineDash([]);

    // landmark crosses
    const marks = [[w/2 - 42, h/2 - 28], [w/2 + 42, h/2 - 28], [w/2, h/2 + 18], [w/2, h/2 + 62]];
    marks.forEach(([mx, my]) => {
      hctx.strokeStyle = "rgba(55,230,188,.75)";
      hctx.beginPath(); hctx.moveTo(mx - 7, my); hctx.lineTo(mx + 7, my); hctx.moveTo(mx, my - 7); hctx.lineTo(mx, my + 7); hctx.stroke();
    });

    // stage-dependent ROI frame
    const rois = [
      [50, 50, w - 100, h - 100],
      [w/2 - 125, h/2 - 158, 250, 316],
      [w/2 - 70, h/2 - 60, 140, 120],
      [w/2 - 110, h/2 - 120, 220, 240],
      [w/2 - 90, h/2 - 40, 180, 110],
      [50, 50, w - 100, h - 100]
    ];
    const [rx, ry, rw, rh] = rois[heroActive];
    hctx.strokeStyle = heroActive === 5 ? "#ff5f52" : "#37e6bc";
    hctx.lineWidth = 2;
    hctx.strokeRect(rx, ry, rw, rh);
    // corner brackets
    const c = 12;
    [[rx, ry, 1, 1], [rx + rw, ry, -1, 1], [rx, ry + rh, 1, -1], [rx + rw, ry + rh, -1, -1]].forEach(([x, y, sx, sy]) => {
      hctx.lineWidth = 3;
      hctx.beginPath(); hctx.moveTo(x, y + sy * c); hctx.lineTo(x, y); hctx.lineTo(x + sx * c, y); hctx.stroke();
    });

    // scanning beam
    const sy = 50 + ((t * 78) % (h - 100));
    const grad = hctx.createLinearGradient(0, sy - 22, 0, sy + 4);
    grad.addColorStop(0, "rgba(55,230,188,0)");
    grad.addColorStop(1, "rgba(55,230,188,.22)");
    hctx.fillStyle = grad;
    hctx.fillRect(40, sy - 22, w - 80, 26);
    hctx.strokeStyle = "rgba(55,230,188,.9)";
    hctx.lineWidth = 1;
    hctx.beginPath(); hctx.moveTo(40, sy); hctx.lineTo(w - 40, sy); hctx.stroke();

    requestAnimationFrame(drawHero);
  }
  requestAnimationFrame(drawHero);
  setInterval(() => {
    if (!heroAuto || document.hidden) return;
    heroStepT++;
    if (heroStepT % 2 === 0) setHeroStage((heroActive + 1) % 6);
  }, 1700);

  /* ========================================================================
     02 / ATTACK TAXONOMY TREE
     ======================================================================== */
  const taxFilters = $("#taxFilters");
  const taxTree = $("#taxTree");
  const taxDetail = $("#taxDetail");
  const taxCount = $("#taxCount");
  let taxGroup = "All";
  let taxSelected = "Photo";
  let taxRows = [];

  function renderTaxonomy() {
    taxTree.innerHTML = "";
    taxRows = [];
    const groups = ["Print", "Replay", "3D Mask", "Live"];
    const active = taxGroup === "All" ? D.taxonomy : D.taxonomy.filter(x => x.group === taxGroup);
    const shownGroups = taxGroup === "All" ? groups : [taxGroup];
    const rowH = shownGroups.reduce((s, g) => s + active.filter(x => x.group === g).length * 27 + 34, 18) + 24;
    taxTree.setAttribute("viewBox", `0 0 760 ${Math.max(300, rowH)}`);

    // root node
    taxTree.appendChild(svg("rect", { x: 16, y: 18, width: 116, height: 38, fill: "#111724", stroke: "#37e6bc" }));
    taxTree.appendChild(svg("text", { x: 74, y: 41, "text-anchor": "middle", fill: "#37e6bc", "font-size": 11, "font-weight": 700 }, "FACECOT"));
    taxTree.appendChild(svg("text", { x: 74, y: 70, "text-anchor": "middle", fill: "#6b7891", "font-size": 9 }, "1,082,468"));

    let y = 18;
    shownGroups.forEach(g => {
      const items = active.filter(x => x.group === g);
      const gCount = items.reduce((s, x) => s + x.gold + x.silver, 0);
      const gy = y + (items.length * 27) / 2 - 6;
      taxTree.appendChild(svg("path", {
        d: `M132 37 C 170 37, 170 ${gy}, 196 ${gy}`, fill: "none", stroke: "#2b3952", "stroke-width": 1.4
      }));
      taxTree.appendChild(svg("rect", { x: 196, y: gy - 15, width: 124, height: 30, fill: "#111724", stroke: "#2b3952" }));
      taxTree.appendChild(svg("text", { x: 208, y: gy + 4, fill: g === "Live" ? "#37e6bc" : "#edf1f8", "font-size": 11, "font-weight": 600 }, g.toUpperCase()));
      taxTree.appendChild(svg("text", { x: 310, y: gy + 4, "text-anchor": "end", fill: "#6b7891", "font-size": 9 }, (gCount / 1000).toFixed(0) + "k"));

      items.forEach((item, idx) => {
        const ry = y + idx * 27;
        const cy = ry + 12;
        taxTree.appendChild(svg("path", {
          d: `M320 ${gy} C 344 ${gy}, 344 ${cy}, 366 ${cy}`, fill: "none", stroke: "#2b3952", "stroke-width": 1
        }));
        const sel = item.name === taxSelected;
        const rect = svg("rect", {
          x: 366, y: ry, width: 378, height: 24,
          fill: sel ? "rgba(55,230,188,.12)" : "#0c1019",
          stroke: sel ? "#37e6bc" : "#1d2738",
          style: "cursor:pointer"
        });
        rect.addEventListener("click", () => { taxSelected = item.name; renderTaxonomy(); });
        taxTree.appendChild(rect);
        taxTree.appendChild(svg("text", { x: 378, y: ry + 16, fill: sel ? "#37e6bc" : "#edf1f8", "font-size": 10.5 }, item.name));
        const total = item.gold + item.silver;
        // stacked bar: gold + silver
        const maxTotal = 392000;
        const bw = Math.max(2, Math.min(150, (total / maxTotal) * 150));
        const goldW = bw * (item.gold / total);
        taxTree.appendChild(svg("rect", { x: 545, y: ry + 7, width: goldW, height: 10, fill: "#37e6bc" }));
        taxTree.appendChild(svg("rect", { x: 545 + goldW, y: ry + 7, width: bw - goldW, height: 10, fill: "#6f8bff" }));
        taxTree.appendChild(svg("text", { x: 732, y: ry + 16, "text-anchor": "end", fill: "#a9b5ca", "font-size": 10 }, total.toLocaleString()));
        taxRows.push({ item, rect });
      });
      y += items.length * 27 + 34;
    });

    const item = D.taxonomy.find(x => x.name === taxSelected) || D.taxonomy[0];
    const total = item.gold + item.silver;
    const gPct = (item.gold / total * 100).toFixed(1);
    taxCount.textContent = `${active.length} / ${D.taxonomy.length}`;
    taxDetail.innerHTML = `
      <div class="tag">${esc(item.group.toUpperCase())} SUBTYPE</div>
      <h3>${esc(item.name)}</h3>
      <div class="kv"><span>Gold (GPT-4o + expert)</span><b class="mint">${item.gold.toLocaleString()}</b></div>
      <div class="kv"><span>Silver (RL caption model)</span><b>${item.silver.toLocaleString()}</b></div>
      <div class="kv"><span>Combined</span><b>${total.toLocaleString()}</b></div>
      <div class="kv"><span>Gold share</span><b>${gPct}%</b></div>
      <div class="bar-track"><div class="bar-fill" style="width:${gPct}%"></div></div>
      <div class="bar-track"><div class="bar-fill silver" style="width:100%"></div></div>
      <div class="hint-box"><span class="lbl">GOLD-ANNOTATION HINT · APPENDIX TABLE 5</span>${item.hint ? '"' + esc(item.hint) + '"' : 'No additional hint specified in the paper ("Else | -" in Appendix Table 5)'}</div>
      <p class="lab-note">Group totals: ${["Print","Replay","3D Mask","Live"].map(g => g + " " + D.taxonomy.filter(x=>x.group===g).reduce((s,x)=>s+x.gold+x.silver,0).toLocaleString()).join(" · ")}</p>
    `;
  }
  taxFilters.addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    $$("#taxFilters .chip").forEach(c => c.classList.toggle("on", c === b));
    taxGroup = b.dataset.group;
    renderTaxonomy();
  });
  renderTaxonomy();

  /* ========================================================================
     03 / SIX-STAGE EVIDENCE LAB
     ======================================================================== */
  const STAGES = [
    {
      name: "Caption", xml: "<Caption>",
      role: "Establish the global scene before touching any face detail. A held-up print or a screen in the frame is already a strong prior.",
      quote: "A person is holding a printed photograph up to the camera; a white paper border and slightly bent edge are visible against the wall.",
      cues: [["ok", "FRAME", "uniform white border around portrait"], ["alert", "RULE OUT", "unconstrained live capture"], ["ok", "SCALE", "full-frame context before zoom"]],
      tag: "STAGE 01 / 06 · CAPTION", readout: "ZOOM 1.0× · FIELD: FULL FRAME", flag: "SCENE: PRINTED SURFACE"
    },
    {
      name: "Facial Description", xml: "<Facial Description>",
      role: "Isolate the face region and describe its geometry. Flat depth transition and a rigid oval boundary hint at a 2D support.",
      quote: "The face is bounded by an oval contour with a flat depth transition to the surrounding paper; the head outline does not change with viewpoint.",
      cues: [["ok", "ROI", "oval face region isolated"], ["alert", "RULE OUT", "3D head parallax"], ["ok", "GEOMETRY", "rigid boundary, no depth falloff"]],
      tag: "STAGE 02 / 06 · FACIAL DESCRIPTION", readout: "ZOOM 1.8× · FIELD: FACE ROI", flag: "DEPTH: FLAT"
    },
    {
      name: "Facial Attributes", xml: "<Facial Attributes>",
      role: "Inspect fine texture under magnification. Halftone dots, absent specular eye highlights and printed lip edges are local artifacts.",
      quote: "Skin shows a regular halftone dot pattern; the eyes lack wet specular highlights and the lip edge is a sharp printed boundary.",
      cues: [["alert", "ARTIFACT", "periodic halftone dot grid"], ["alert", "ARTIFACT", "no corneal specular highlight"], ["alert", "ARTIFACT", "printed lip edge aliasing"]],
      tag: "STAGE 03 / 06 · FACIAL ATTRIBUTES", readout: "ZOOM 4.0× · FIELD: SKIN / EYES / LIPS", flag: "TEXTURE: HALFTONE"
    },
    {
      name: "Reasoning", xml: "<Reasoning>",
      role: "Fuse global and local evidence. The scene prior and the local print artifacts must agree before naming an attack mechanism.",
      quote: "Combining the paper border with halftone skin texture and missing liveness signals: the face is a 2D reproduction rather than a live person.",
      cues: [["ok", "FUSE", "global border + local halftone"], ["ok", "FUSE", "no parallax, no micro-motion"], ["ok", "CHECK", "two independent cues agree"]],
      tag: "STAGE 04 / 06 · REASONING", readout: "FUSION · GLOBAL + LOCAL", flag: "HYPOTHESIS: 2D PRINT"
    },
    {
      name: "Spoofing Description", xml: "<Spoofing Description>",
      role: "Assign the attack category and mechanism. This is what makes the verdict actionable instead of a bare yes/no.",
      quote: "2D print attack: a facial photograph printed on paper and presented to the camera (A4 / facial-print style).",
      cues: [["alert", "CLASS", "2D Print → Photo / A4"], ["ok", "MECHANISM", "flat printed support"], ["ok", "TAXONOMY", "one of 14 annotated subtypes"]],
      tag: "STAGE 05 / 06 · SPOOFING DESCRIPTION", readout: "CLASSIFY · 14 SUBTYPES", flag: "ATTACK: 2D PRINT"
    },
    {
      name: "Conclusion", xml: "<Conclusion>",
      role: "Commit to the binary verdict. In FaceCoT's convention the question asks whether spoofing is present, so Yes means attack.",
      quote: "Yes.",
      cues: [["alert", "VERDICT", "Yes — spoofing attack present"], ["ok", "TOKEN", "first-token Yes/No logits → p_real"], ["ok", "OUTPUT", "verdict + full reasoning chain"]],
      tag: "STAGE 06 / 06 · CONCLUSION", readout: "VERDICT · FIRST-TOKEN LOGITS", flag: "YES / SPOOF"
    }
  ];
  const labCanvas = $("#labCanvas");
  const lctx = labCanvas.getContext("2d");
  let stageIdx = 0, playTimer = null;

  function drawLab() {
    const w = labCanvas.width, h = labCanvas.height;
    const s = STAGES[stageIdx];
    lctx.clearRect(0, 0, w, h);
    lctx.fillStyle = "#05070c";
    lctx.fillRect(0, 0, w, h);

    const zoom = [1, 1.8, 4, 2.2, 2.6, 1][stageIdx];
    const rand = seeded(2026 + stageIdx * 31);
    const cx = w / 2, cy = h / 2;

    // procedural artifact field, intensity depends on stage
    const step = stageIdx === 2 ? 9 : 12;
    for (let y = 20; y < h - 20; y += step) {
      for (let x = 20; x < w - 20; x += step) {
        const dx = (x - cx) / (190 / Math.sqrt(zoom)), dy = (y - cy) / (235 / Math.sqrt(zoom));
        const inFace = dx * dx + dy * dy < 1;
        const v = rand();
        if (stageIdx === 2 && inFace) {
          // halftone dot lattice: the key print artifact
          const gx = Math.round((x - 20) / step), gy = Math.round((y - 20) / step);
          const r = 1.2 + 1.9 * (0.5 + 0.5 * Math.sin(gx * .9) * Math.cos(gy * .9));
          lctx.fillStyle = "rgba(255,95,82,.62)";
          lctx.beginPath(); lctx.arc(x, y, r, 0, Math.PI * 2); lctx.fill();
        } else if (stageIdx === 4) {
          // screen / print support lines
          const on = (Math.floor(y / step) % 3 === 0);
          lctx.fillStyle = on ? "rgba(55,230,188,.22)" : "rgba(111,139,255,.09)";
          lctx.fillRect(x, y, step - 3, 2);
        } else if (inFace) {
          lctx.fillStyle = stageIdx === 5 ? "rgba(255,95,82,.20)" : "rgba(55,230,188,.16)";
          lctx.beginPath(); lctx.arc(x, y, 1 + v * 1.2, 0, Math.PI * 2); lctx.fill();
        } else {
          lctx.fillStyle = "rgba(111,139,255,.08)";
          lctx.fillRect(x, y, 1.5, 1.5);
        }
      }
    }

    // face contour at current zoom
    const rx = 190 / Math.sqrt(zoom), ry = 235 / Math.sqrt(zoom);
    lctx.strokeStyle = stageIdx === 5 ? "rgba(255,95,82,.85)" : "rgba(237,241,248,.62)";
    lctx.lineWidth = 1.6;
    lctx.beginPath(); lctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); lctx.stroke();
    lctx.strokeStyle = "rgba(237,241,248,.16)";
    lctx.setLineDash([5, 6]);
    lctx.beginPath(); lctx.moveTo(20, cy); lctx.lineTo(w - 20, cy); lctx.moveTo(cx, 20); lctx.lineTo(cx, h - 20); lctx.stroke();
    lctx.setLineDash([]);

    // measurement ticks
    lctx.strokeStyle = "rgba(55,230,188,.5)";
    for (let x = 40; x < w - 40; x += 40) {
      lctx.beginPath(); lctx.moveTo(x, h - 42); lctx.lineTo(x, h - 34); lctx.stroke();
    }
    lctx.fillStyle = "#37e6bc";
    lctx.font = "10px Consolas, monospace";
    lctx.fillText(`MAG ${zoom.toFixed(1)}×`, 24, h - 24);
    lctx.fillText("SYNTHETIC EVIDENCE FIELD", w - 200, h - 24);

    // ROI bracket
    const boxes = [
      [30, 30, w - 60, h - 60],
      [cx - rx, cy - ry, rx * 2, ry * 2],
      [cx - 110, cy - 70, 220, 150],
      [cx - 150, cy - 160, 300, 320],
      [cx - 160, cy - 90, 320, 180],
      [30, 30, w - 60, h - 60]
    ];
    const [bx, by, bw, bh] = boxes[stageIdx];
    lctx.strokeStyle = stageIdx >= 4 ? "#ff5f52" : "#37e6bc";
    lctx.lineWidth = 2;
    lctx.strokeRect(bx, by, bw, bh);
    const c = 18;
    [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]].forEach(([x, y, sx, sy]) => {
      lctx.lineWidth = 4;
      lctx.beginPath(); lctx.moveTo(x, y + sy * c); lctx.lineTo(x, y); lctx.lineTo(x + sx * c, y); lctx.stroke();
    });
  }

  function setStage(i) {
    stageIdx = (i + STAGES.length) % STAGES.length;
    const s = STAGES[stageIdx];
    $$("#stageTabs button").forEach((b, k) => b.classList.toggle("on", k === stageIdx));
    $("#stageTitle").textContent = s.name;
    $("#stageXml").textContent = s.xml;
    $("#stageRole").textContent = s.role;
    $("#stageQuote").textContent = "“" + s.quote + "”";
    $("#stageEvidence").innerHTML = s.cues.map(([kind, k, v]) =>
      `<li><b class="${kind === 'ok' ? 'ok' : ''}">${esc(k)}</b><span>${esc(v)}</span></li>`).join("");
    $("#labStageTag").textContent = s.tag;
    $("#labReadout").textContent = s.readout;
    $("#labFlag").textContent = s.flag;
    drawLab();
  }
  $("#stageTabs").innerHTML = STAGES.map((s, i) =>
    `<button class="stage-tab${i === 0 ? ' on' : ''}" data-i="${i}">0${i + 1}</button>`).join("");
  $("#stageTabs").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    stopPlay(); setStage(+b.dataset.i);
  });
  window.labPrevClick = () => { stopPlay(); setStage(stageIdx - 1); };
  window.labNextClick = () => { stopPlay(); setStage(stageIdx + 1); };
  $("#labPrev").addEventListener("click", window.labPrevClick);
  $("#labNext").addEventListener("click", window.labNextClick);
  function stopPlay() { if (playTimer) { clearInterval(playTimer); playTimer = null; $("#labPlay").textContent = "▶ Auto-play"; } }
  $("#labPlay").addEventListener("click", () => {
    if (playTimer) { stopPlay(); return; }
    $("#labPlay").textContent = "❚❚ Pause";
    playTimer = setInterval(() => setStage(stageIdx + 1), 2200);
  });
  setStage(0);

  /* ========================================================================
     04 / RL DUAL-REWARD AUDIT SIMULATOR
     ======================================================================== */
  const RL_SAMPLES = [
    {
      id: "A / 0142", truth: "SPOOF",
      code: "<Caption>...printed photo held to camera...</Caption> … <Spoofing Description>2D print attack</Spoofing Description> <Conclusion>Yes</Conclusion>",
      acc: 1, fmt: 1, why: "Conclusion matches spoof label and all six tags are present. Both rewards fire."
    },
    {
      id: "B / 0871", truth: "REAL",
      code: "<Caption>...live face, outdoor light...</Caption> … <Reasoning>skin micro-texture and eye highlights present</Reasoning> <Conclusion>Yes</Conclusion>",
      acc: 0, fmt: 1, why: "Template is valid, but the conclusion says Yes on a real face. Accuracy reward = 0 → rejected."
    },
    {
      id: "C / 1105", truth: "SPOOF",
      code: "<Caption>...phone screen replay...</Caption> <Conclusion>Yes</Conclusion>",
      acc: 1, fmt: 0, why: "Conclusion is right, but four required XML stages are missing. Format reward = 0 → rejected."
    },
    {
      id: "D / 1938", truth: "REAL",
      code: "<Caption>...live subject...</Caption> <Facial Description>...</Facial Description> <Facial Attributes>...</Facial Attributes> <Reasoning>...</Reasoning> <Spoofing Description>none</Spoofing Description> <Conclusion>No</Conclusion>",
      acc: 1, fmt: 1, why: "All six tags present and conclusion matches the real label. Accepted into Silver."
    }
  ];
  let rlIdx = 0, rlApplied = false;
  const auditRand = seeded(999);
  // 250 schematic cells: exactly 30 failures (88.0%) before RL, 1 residual (99.6%) after RL
  // — the same proportions as the paper's 2,000-sample audit, not a model run.
  const auditBad = new Set();
  while (auditBad.size < 30) auditBad.add(Math.floor(auditRand() * 250));
  const auditFlags = Array.from({ length: 250 }, (_, i) => auditBad.has(i));

  function renderRL() {
    $("#rlSamples").innerHTML = RL_SAMPLES.map((s, i) => `
      <div class="rl-sample${i === rlIdx ? ' on' : ''}" data-i="${i}">
        <div class="rl-top"><span>CASE ${esc(s.id)}</span><span>GROUND TRUTH: ${s.truth}</span></div>
        <div class="rl-code">${esc(s.code)}</div>
        <div class="rl-verdict">
          <span class="${s.acc ? 'pass' : 'fail'}">r_acc = ${s.acc}</span>
          <span class="${s.fmt ? 'pass' : 'fail'}">r_fmt = ${s.fmt}</span>
          <span class="${s.acc && s.fmt ? 'pass' : 'fail'}">${s.acc && s.fmt ? 'ACCEPT' : 'REJECT'}</span>
        </div>
      </div>`).join("");
    const s = RL_SAMPLES[rlIdx];
    $("#rlFormula").innerHTML = `<b>r_acc</b> = 1[regex(&lt;Conclusion&gt;) == label] = ${s.acc}<br><b>r_fmt</b> = 1[all six XML tags valid] = ${s.fmt}<br><span style="color:#a9b5ca">${esc(s.why)}</span>`;
    drawAudit();
  }
  function drawAudit() {
    const grid = $("#auditGrid");
    grid.innerHTML = "";
    const residualBad = auditFlags.indexOf(true); // 1 / 250 = 99.6%, matching the paper's audit proportion
    auditFlags.forEach((bad, i) => {
      const cell = document.createElement("div");
      const effectiveBad = rlApplied ? (i === residualBad) : bad;
      cell.className = "audit-cell " + (effectiveBad ? "bad" : "good");
      cell.style.transitionDelay = (i * 1.1) + "ms";
      grid.appendChild(cell);
    });
    const shown = rlApplied ? 99.6 : 88.0;
    $("#auditAcc").textContent = shown.toFixed(1) + "%";
    $("#auditAcc").style.color = rlApplied ? "#37e6bc" : "#ff5f52";
    $("#auditStatus").textContent = rlApplied ? "SFT + RL" : "SFT ONLY";
    $("#rlApply").textContent = rlApplied ? "RL applied ✓" : "Apply RL rewards →";
  }
  $("#rlSamples").addEventListener("click", e => {
    const c = e.target.closest(".rl-sample"); if (!c) return;
    rlIdx = +c.dataset.i; renderRL();
  });
  $("#rlApply").addEventListener("click", () => { rlApplied = true; drawAudit(); });
  $("#rlReset").addEventListener("click", () => { rlApplied = false; drawAudit(); });
  renderRL();

  /* ========================================================================
     05 / CEPL WEIGHT FLOW
     ======================================================================== */
  let ceplStage = 0;
  function drawCEPL() {
    const s = $("#ceplFlow");
    s.innerHTML = "";
    const W = 1200, H = 390;
    // header band
    s.appendChild(svg("rect", { x: 0, y: 0, width: W, height: 44, fill: "#0c1019" }));
    s.appendChild(svg("text", { x: 28, y: 28, fill: ceplStage === 0 ? "#37e6bc" : "#6b7891", "font-size": 11, "font-weight": 700 }, "STAGE 1 · VISUAL ENHANCEMENT PRE-TRAINING (VEP)"));
    s.appendChild(svg("text", { x: 620, y: 28, fill: ceplStage === 1 ? "#37e6bc" : "#6b7891", "font-size": 11, "font-weight": 700 }, "STAGE 2 · MULTI-TASK JOINT TRAINING (MJT)"));
    s.appendChild(svg("line", { x1: 600, y1: 0, x2: 600, y2: H, stroke: "#2b3952", "stroke-dasharray": "6 6" }));

    const modules = [
      { x: 60,  label: "VISION ENCODER",  sub: "ViT / backbone" },
      { x: 270, label: "CONNECTOR",       sub: "projection layer" },
      { x: 480, label: "LANGUAGE DECODER",sub: "LLM" }
    ];
    const state = ceplStage === 0
      ? ["FULL SFT", "FULL SFT", "FULL SFT"]
      : ceplStage === 1
      ? ["RETAINED", "RESET → LoRA", "RESET → LoRA"]
      : ["SHARPENED", "DISCARDED", "DISCARDED"];

    const colX = [[60, 265, 470], [660, 865, 1070]];
    for (let c = 0; c < 2; c++) {
      const activeCol = (ceplStage === 0 && c === 0) || (ceplStage === 1 && c === 1);
      for (let i = 0; i < 3; i++) {
        const x = colX[c][i], y = 108, w = 180, h = 116;
        const st = c === 0 ? (ceplStage === 0 ? "FULL SFT" : "COT WARM") : (ceplStage === 1 ? state[i] : "—");
        const reset = c === 1 && ceplStage >= 1 && i > 0;
        const inherited = c === 1 && ceplStage === 1 && i === 0;
        const stroke = activeCol ? (reset ? "#ff5f52" : "#37e6bc") : "#2b3952";
        const fill = activeCol ? (reset ? "rgba(255,95,82,.07)" : "rgba(55,230,188,.06)") : "#0c1019";
        s.appendChild(svg("rect", { x, y, width: w, height: h, fill, stroke, "stroke-width": activeCol ? 1.6 : 1 }));
        s.appendChild(svg("text", { x: x + 14, y: y + 28, fill: activeCol ? "#edf1f8" : "#6b7891", "font-size": 11, "font-weight": 700 }, modules[i].label));
        s.appendChild(svg("text", { x: x + 14, y: y + 47, fill: "#6b7891", "font-size": 9.5 }, modules[i].sub));
        s.appendChild(svg("line", { x1: x + 14, y1: y + 62, x2: x + w - 14, y2: y + 62, stroke: "#1d2738" }));
        s.appendChild(svg("text", { x: x + 14, y: y + 86, fill: stroke === "#ff5f52" ? "#ff5f52" : (activeCol ? "#37e6bc" : "#6b7891"), "font-size": 10.5, "font-weight": 700 }, st));
        if (c === 1 && ceplStage === 1 && i > 0) {
          s.appendChild(svg("text", { x: x + 14, y: y + 104, fill: "#a9b5ca", "font-size": 9.5 }, "+ LoRA bypass (r << d)"));
        }
        if (inherited) s.appendChild(svg("text", { x: x + 14, y: y + 104, fill: "#a9b5ca", "font-size": 9.5 }, "retained from Stage 1"));
        if (i < 2) {
          const ax = x + w, bx = colX[c][i + 1];
          const lineColor = activeCol ? (reset ? "#ff5f52" : "#37e6bc") : "#2b3952";
          s.appendChild(svg("path", { d: `M${ax} ${y + 58} L${bx} ${y + 58}`, stroke: lineColor, "stroke-width": 1.6, fill: "none", "marker-end": "url(#arrow)" }));
        }
      }
      // supervision bar
      s.appendChild(svg("rect", { x: colX[c][0], y: 268, width: colX[c][2] + 180 - colX[c][0], height: 74, fill: "#0c1019", stroke: "#2b3952" }));
      s.appendChild(svg("text", { x: colX[c][0] + 16, y: 294, fill: "#37e6bc", "font-size": 10.5, "font-weight": 700 },
        c === 0 ? "SUPERVISION: six-stage CoT text only" : "SUPERVISION: CoT generation + binary real/spoof label"));
      s.appendChild(svg("text", { x: colX[c][0] + 16, y: 322, fill: "#a9b5ca", "font-size": 10 },
        c === 0 ? "Language-guided gradients sharpen sensitivity to subtle spoof artifacts." : "Reset prevents the fast binary objective from overwriting the visual reasoning path."));
    }
    // inheritance arc from Stage 1 encoder to Stage 2 encoder
    const arcOn = ceplStage >= 1;
    s.appendChild(svg("path", {
      d: "M240 108 C 240 60, 750 60, 750 108", fill: "none",
      stroke: arcOn ? "#37e6bc" : "#2b3952", "stroke-width": arcOn ? 2 : 1,
      "stroke-dasharray": arcOn ? "none" : "5 5"
    }));
    s.appendChild(svg("text", { x: 495, y: 66, "text-anchor": "middle", fill: arcOn ? "#37e6bc" : "#6b7891", "font-size": 10 },
      arcOn ? "INHERIT SHARPENED ENCODER" : "WEIGHTS PASS TO STAGE 2"));
    // defs arrow
    const defs = svg("defs");
    const mk = svg("marker", { id: "arrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto" });
    mk.appendChild(svg("path", { d: "M0 0 L10 5 L0 10 z", fill: "#37e6bc" }));
    defs.appendChild(mk); s.appendChild(defs);

    const notes = [
      ["WHY VEP FIRST", "Training on six-tag CoT alone forces the vision encoder to localize printing halftone, screen moiré and mask seams instead of device shortcuts."],
      ["WHY RESET", "If connector and LLM keep the Stage-1 weights, the short binary label converges quickly and suppresses long CoT generation. Resetting + LoRA protects the reasoning path."],
      ["MEASURED EFFECT", "On FaceCoT-Gold100K: single-stage MJT 8.84% HTER / 95.91% AUC vs. CEPL 7.65% / 96.59% (−1.19 HTER, +0.68 AUC)."]
    ];
    $("#ceplNotes").innerHTML = notes.map(([h, p]) => `<div class="cepl-note"><h4>${h}</h4><p>${p}</p></div>`).join("");
    $("#ceplAblation").innerHTML = D.cepl.map((r, i) => `
      <div class="abl-row${i === 1 ? ' best' : ''}"><span>${esc(r.name)}</span>
      <b>${fmt(r.hter)}% HTER &nbsp;·&nbsp; ${fmt(r.auc)}% AUC</b>
      <span style="color:#6b7891">${esc(r.note)}</span></div>`).join("");
  }
  $("#ceplControls").addEventListener("click", e => {
    const b = e.target.closest(".cepl-stage"); if (!b) return;
    ceplStage = +b.dataset.stage;
    $$("#ceplControls .cepl-stage").forEach(x => x.classList.toggle("on", x === b));
    drawCEPL();
  });
  drawCEPL();

  /* ========================================================================
     06 / RESULTS — paired slope & full heatmap
     ======================================================================== */
  let resView = "slope", resMetric = "auc";
  const METHODS = Object.keys(D.methods);
  const B = D.benchmarks;
  const colorOf = {
    "ViTAF": "#5c6a85", "ViT-B": "#6b7b99", "ViT-L": "#7f8fb0", "FLIP": "#96a4c0",
    "I-FAS": "#f5b942", "Ours-CelebA": "#5c9df0", "Ours-100K": "#37e6bc", "Ours-All": "#37e6bc"
  };

  function drawSlope() {
    const s = $("#resChart");
    s.innerHTML = "";
    const W = 1200, H = 540, L = 78, R = 150, T = 46, BOT = 60;
    const mi = resMetric === "auc" ? 1 : 0;
    const all = B.map((_, i) => D.methods["I-FAS"][i][mi]).concat(B.map((_, i) => D.methods["Ours-All"][i][mi]));
    const vmin = resMetric === "auc" ? Math.floor(Math.min(...all) - 3) : 0;
    const vmax = resMetric === "auc" ? 100 : Math.ceil(Math.max(...all) + 3);
    const yOf = v => T + (vmax - v) / (vmax - vmin) * (H - T - BOT);
    const x1 = 250, x2 = 900;

    // axes
    [x1, x2].forEach((x, k) => {
      s.appendChild(svg("line", { x1: x, y1: T, x2: x, y2: H - BOT, stroke: "#2b3952" }));
      s.appendChild(svg("text", { x, y: T - 14, "text-anchor": "middle", fill: k === 0 ? "#f5b942" : "#37e6bc", "font-size": 11, "font-weight": 700 },
        k === 0 ? "PRIOR SOTA · I-FAS" : "FACECOT + CEPL · OURS-ALL"));
    });
    for (let v = Math.ceil(vmin / 10) * 10; v <= vmax; v += (resMetric === "auc" ? 10 : 5)) {
      const y = yOf(v);
      s.appendChild(svg("line", { x1: L, y1: y, x2: W - R, y2: y, stroke: "#1d2738", "stroke-dasharray": "3 5" }));
      s.appendChild(svg("text", { x: L - 10, y: y + 4, "text-anchor": "end", fill: "#6b7891", "font-size": 10 }, v + "%"));
    }

    // label collision avoidance for the 11 right-hand names and 11 left-hand deltas
    function relax(items, gap, top, bottom) {
      items.sort((u, v) => u.y - v.y);
      for (let k = 1; k < items.length; k++) items[k].y = Math.max(items[k].y, items[k - 1].y + gap);
      if (items.length && items[items.length - 1].y > bottom) {
        const shift = items[items.length - 1].y - bottom;
        items.forEach(it => it.y -= shift);
        for (let k = items.length - 2; k >= 0; k--) items[k].y = Math.min(items[k].y, items[k + 1].y - gap);
      }
      if (items.length && items[0].y < top) {
        for (let k = 1; k < items.length; k++) items[k].y = Math.max(items[k].y, top + k * gap);
      }
      const map = {}; items.forEach(it => { map[it.i] = it.y; }); return map;
    }
    const rightY = relax(B.map((_, i) => ({ i, y: yOf(D.methods["Ours-All"][i][mi]) })), 16, T + 8, H - BOT - 8);
    const leftY = relax(B.map((_, i) => ({ i, y: (yOf(D.methods["I-FAS"][i][mi]) + yOf(D.methods["Ours-All"][i][mi])) / 2 })), 15, T + 8, H - BOT - 8);

    B.forEach((name, i) => {
      const a = D.methods["I-FAS"][i][mi], b = D.methods["Ours-All"][i][mi];
      const ya = yOf(a), yb = yOf(b);
      const improved = resMetric === "auc" ? b > a : b < a;
      const stroke = improved ? "#37e6bc" : "#ff5f52";
      const g = svg("g", { style: "cursor:pointer" });
      const line = svg("path", { d: `M${x1} ${ya} C ${x1 + 230} ${ya}, ${x2 - 230} ${yb}, ${x2} ${yb}`, fill: "none", stroke, "stroke-width": 2, opacity: .78 });
      g.appendChild(line);
      g.appendChild(svg("circle", { cx: x1, cy: ya, r: 4.2, fill: "#f5b942" }));
      g.appendChild(svg("circle", { cx: x2, cy: yb, r: 4.2, fill: stroke }));
      const delta = resMetric === "auc" ? (b - a) : (a - b);
      const ry = rightY[i], ly = leftY[i];
      if (Math.abs(ry - yb) > 3) g.appendChild(svg("line", { x1: x2 + 6, y1: yb, x2: x2 + 15, y2: ry, stroke: "#333d47", "stroke-width": 1 }));
      if (Math.abs(ly - (ya + yb) / 2) > 3) g.appendChild(svg("line", { x1: x1 - 6, y1: (ya + yb) / 2, x2: x1 - 15, y2: ly, stroke: "#333d47", "stroke-width": 1 }));
      const lbl = svg("text", { x: x2 + 18, y: ry + 4, fill: "#a9b5ca", "font-size": 10.5 }, name);
      const dl = svg("text", { x: x1 - 18, y: ly + 4, "text-anchor": "end", fill: stroke, "font-size": 10 },
        (delta >= 0 ? "+" : "") + fmt(delta) + " " + (resMetric === "auc" ? "AUC" : "HTER↓"));
      g.appendChild(lbl); g.appendChild(dl);
      g.addEventListener("mouseenter", () => { line.setAttribute("stroke-width", 4); line.setAttribute("opacity", 1); lbl.setAttribute("fill", "#37e6bc"); });
      g.addEventListener("mouseleave", () => { line.setAttribute("stroke-width", 2); line.setAttribute("opacity", .78); lbl.setAttribute("fill", "#a9b5ca"); });
      s.appendChild(g);
    });
    $("#resLegend").innerHTML = `<span><i style="background:#37e6bc"></i>Improved by FaceCoT + CEPL</span><span><i style="background:#ff5f52"></i>Regressed</span><span><i style="background:#f5b942"></i>I-FAS baseline</span><span>Hover a line to highlight · Δ relative to I-FAS</span>`;
  }

  function drawHeatmap() {
    const s = $("#resChart");
    s.innerHTML = "";
    const W = 1200, H = 540, L = 150, T = 52, CW = 92, CH = 50;
    const mi = resMetric === "auc" ? 1 : 0;
    const vals = METHODS.flatMap(m => B.map((_, i) => D.methods[m][i][mi]));
    const vmin = Math.min(...vals), vmax = Math.max(...vals);
    const norm = v => (v - vmin) / (vmax - vmin || 1);

    s.appendChild(svg("text", { x: L, y: T - 16, fill: "#37e6bc", "font-size": 10, "font-weight": 700 },
      resMetric === "auc" ? "AUC (%) — HIGHER IS BETTER" : "HTER (%) — LOWER IS BETTER"));
    B.forEach((b, j) => {
      const x = L + j * CW;
      s.appendChild(svg("text", { x: x + CW / 2, y: T + CH * METHODS.length + 22, "text-anchor": "middle", fill: "#a9b5ca", "font-size": 9 },
        b.replace("-", "-\n").split("\n")[0]));
      s.appendChild(svg("text", { x: x + CW / 2, y: T + CH * METHODS.length + 35, "text-anchor": "middle", fill: "#6b7891", "font-size": 8.5 },
        b.includes("-") ? b.split("-").slice(1).join("-") : ""));
    });
    METHODS.forEach((m, i) => {
      const y = T + i * CH;
      s.appendChild(svg("text", { x: L - 12, y: y + CH / 2 + 4, "text-anchor": "end", fill: m.startsWith("Ours") ? "#37e6bc" : "#a9b5ca", "font-size": 10.5, "font-weight": m.startsWith("Ours") ? 700 : 400 }, m));
      B.forEach((_, j) => {
        const v = D.methods[m][j][mi];
        const n = resMetric === "auc" ? norm(v) : 1 - norm(v);
        const a = 0.10 + n * 0.72;
        const x = L + j * CW;
        const cell = svg("rect", { x, y, width: CW - 3, height: CH - 3, fill: `rgba(55,230,188,${a.toFixed(3)})`, stroke: "#1d2738", style: "cursor:pointer" });
        const t = svg("text", { x: x + (CW - 3) / 2, y: y + CH / 2 + 4, "text-anchor": "middle", fill: n > .55 ? "#06110e" : "#edf1f8", "font-size": 10.5 }, fmt(v, 1));
        const title = svg("title", {}, `${m} · ${B[j]} · ${resMetric.toUpperCase()} ${fmt(v)} · Δ vs I-FAS ${fmt(resMetric === "auc" ? v - D.methods["I-FAS"][j][mi] : D.methods["I-FAS"][j][mi] - v)}`);
        cell.appendChild(title);
        s.appendChild(cell); s.appendChild(t);
      });
    });
    $("#resLegend").innerHTML = `<span>Cell = published value · tooltip = Δ vs. I-FAS</span><span>Brighter = ${resMetric === "auc" ? "higher AUC" : "lower HTER"}</span>`;
  }

  /* Published Table 1 in paper-readable form; synced with the AUC / HTER toggle. */
  function drawMainTable() {
    const mi = resMetric === "auc" ? 1 : 0;
    const best = B.map((_, j) => resMetric === "auc"
      ? Math.max(...METHODS.map(m => D.methods[m][j][mi]))
      : Math.min(...METHODS.map(m => D.methods[m][j][mi])));
    const head = `<thead><tr><th>Method</th>${B.map(b => `<th>${b}</th>`).join("")}<th class="avg-col">Pub. Avg.</th></tr></thead>`;
    const rows = METHODS.map(m => {
      const cls = m === "I-FAS" ? "ref-row" : m === "Ours-All" ? "ours-row" : "";
      const cells = B.map((_, j) => {
        const v = D.methods[m][j][mi];
        return `<td${v === best[j] ? " class=\"best-cell\"" : ""}>${fmt(v)}</td>`;
      }).join("");
      return `<tr class="${cls}"><td>${m}</td>${cells}<td class="avg-col">${fmt(D.methods[m][11][mi])}</td></tr>`;
    }).join("");
    $("#mainResultTable").innerHTML = head + "<tbody>" + rows + "</tbody>";
  }

  function drawResults() {
    resView === "slope" ? drawSlope() : drawHeatmap();
    drawMainTable();
  }
  $("#resView").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    resView = b.dataset.view;
    $$("#resView button").forEach(x => x.classList.toggle("on", x === b));
    drawResults();
  });
  $("#resMetric").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    resMetric = b.dataset.metric;
    $$("#resMetric button").forEach(x => x.classList.toggle("on", x === b));
    drawResults();
  });
  drawResults();

  $("#resCallouts").innerHTML = `
    <div class="callout"><div class="n">+14.13</div><h4>Unseen 3D masks gain most</h4><p>HiFiMask AUC 77.17% → 91.30%, HTER 28.23% → 15.93%. Transparent, plaster and resin masks are absent from the training sources.</p></div>
    <div class="callout"><div class="n">96.37%</div><h4>Not just a data-volume effect</h4><p>Using CelebA-Spoof alone under the same source condition as prior work, Ours-CelebA already beats I-FAS (93.71% AUC / 11.30% HTER).</p></div>
    <div class="callout"><div class="n">−5.79</div><h4>CoT helps most at 224 px</h4><p>Adding CoT at 224×224 cuts HTER by 5.79 and adds 3.63 AUC, larger than at 448×448 (−1.42 / +1.54).</p></div>`;

  function miniTable(id, head, rows) {
    $(id).innerHTML = `<thead><tr>${head.map((h, i) => `<th class="${i ? 'num' : ''}">${h}</th>`).join("")}</tr></thead><tbody>` +
      rows.map(r => `<tr>${r.map((c, i) => `<td class="${i ? 'num' : ''}">${c}</td>`).join("")}</tr>`).join("") + "</tbody>";
  }
  miniTable("#backboneTable", ["Backbone", "Mode", "HTER ↓", "AUC ↑"],
    D.backbones.map(x => [x.name, x.mode, fmt(x.hter), fmt(x.auc)]));
  miniTable("#roseTable", ["Attack", "Zero-shot", "FaceCoT SFT", "Δ", "n"],
    D.roseYoutu.map(x => [x.code + " · " + x.desc, fmt(x.zero, 1) + "%", fmt(x.sft, 1) + "%",
      `<span class="${x.sft >= x.zero ? 'delta-pos' : 'delta-neg'}">${x.sft - x.zero >= 0 ? '+' : ''}${fmt(x.sft - x.zero, 1)}</span>`, x.n]));
  miniTable("#dgTable", ["Leave-one-out split", "I-FAS AUC", "Ours AUC", "Δ"],
    D.dg.map(x => [x.split, fmt(x.ifasA), fmt(x.oursA),
      `<span class="${x.oursA >= x.ifasA ? 'delta-pos' : 'delta-neg'}">${x.oursA - x.ifasA >= 0 ? '+' : ''}${fmt(x.oursA - x.ifasA)}</span>`]));
  miniTable("#ablTable", ["Ablation setting", "HTER ↓", "AUC ↑"],
    [...D.ablations.cot448, ...D.ablations.lowRes, ...D.ablations.rlData].map(x => [x.name, fmt(x.hter), fmt(x.auc)]));

  /* ========================================================================
     07 / FIRST-TOKEN DECISION PLANE
     ======================================================================== */
  const decCanvas = $("#decCanvas");
  const dctx = decCanvas.getContext("2d");
  let lno = 2.4, lyes = -0.8, thr = 0.5;
  const sigmoid = x => 1 / (1 + Math.exp(-x)); // p_real = sigmoid(lno - lyes)
  const pReal = () => sigmoid(lno - lyes);

  function drawDec() {
    const w = decCanvas.width, h = decCanvas.height;
    const L = 62, T = 30, R = 30, B = 54;
    const pw = w - L - R, ph = h - T - B;
    const lim = 6;
    const X = v => L + (v + lim) / (2 * lim) * pw;
    const Y = v => T + (lim - v) / (2 * lim) * ph;
    dctx.clearRect(0, 0, w, h);
    dctx.fillStyle = "#0c1019"; dctx.fillRect(0, 0, w, h);

    // decision field
    const tauLogit = Math.log(thr / (1 - thr));
    for (let py = T; py < T + ph; py += 4) {
      for (let px = L; px < L + pw; px += 4) {
        const a = lim - (py - T) / ph * 2 * lim;
        const b = (px - L) / pw * 2 * lim - lim;
        const p = sigmoid(a - b);
        const real = p >= thr;
        dctx.fillStyle = real ? `rgba(55,230,188,${(0.06 + Math.abs(p - thr) * .22).toFixed(3)})`
                              : `rgba(255,95,82,${(0.07 + Math.abs(p - thr) * .24).toFixed(3)})`;
        dctx.fillRect(px, py, 4, 4);
      }
    }
    // grid + axes
    dctx.strokeStyle = "rgba(43,57,82,.8)"; dctx.lineWidth = 1;
    for (let v = -6; v <= 6; v += 2) {
      dctx.beginPath(); dctx.moveTo(X(v), T); dctx.lineTo(X(v), T + ph); dctx.stroke();
      dctx.beginPath(); dctx.moveTo(L, Y(v)); dctx.lineTo(L + pw, Y(v)); dctx.stroke();
    }
    // iso-contour p_real = thr  =>  lno - lyes = logit(tau)
    dctx.strokeStyle = "#f5b942"; dctx.lineWidth = 2; dctx.setLineDash([8, 5]);
    dctx.beginPath(); dctx.moveTo(X(-6), Y(-6 + tauLogit)); dctx.lineTo(X(6), Y(6 + tauLogit)); dctx.stroke();
    dctx.setLineDash([]);
    dctx.fillStyle = "#f5b942"; dctx.font = "10px Consolas, monospace";
    dctx.fillText(`p_real = τ = ${thr.toFixed(2)}`, L + 12, Math.max(T + 16, Y(6 + tauLogit) - 8));

    dctx.fillStyle = "#a9b5ca";
    dctx.fillText("ℓ_Yes (spoof token) →", L + pw / 2 - 70, h - 16);
    dctx.save(); dctx.translate(16, T + ph / 2); dctx.rotate(-Math.PI / 2);
    dctx.fillText("ℓ_No (real token) →", 0, 0); dctx.restore();

    // current point
    const px = X(lyes), py = Y(lno);
    const p = pReal(), real = p >= thr;
    dctx.strokeStyle = real ? "#37e6bc" : "#ff5f52"; dctx.lineWidth = 2;
    dctx.beginPath(); dctx.arc(px, py, 9, 0, Math.PI * 2); dctx.stroke();
    dctx.fillStyle = real ? "#37e6bc" : "#ff5f52";
    dctx.beginPath(); dctx.arc(px, py, 4, 0, Math.PI * 2); dctx.fill();
    dctx.fillStyle = "#edf1f8";
    dctx.fillText(`(${fmt(lyes, 1)}, ${fmt(lno, 1)})`, Math.min(px + 14, w - 120), Math.max(py - 12, T + 16));

    // legend
    dctx.fillStyle = "#37e6bc"; dctx.fillText("REAL REGION", L + 10, T + ph - 12);
    dctx.fillStyle = "#ff5f52"; dctx.fillText("SPOOF REGION", L + pw - 105, T + ph - 12);

    $("#lnoV").textContent = (lno >= 0 ? "+" : "") + fmt(lno, 1);
    $("#lyesV").textContent = (lyes >= 0 ? "+" : "") + fmt(lyes, 1);
    $("#thrV").textContent = fmt(thr, 2);
    $("#pval").textContent = fmt(p, 4);
    $("#pBig").textContent = fmt(p, 4);
    $("#pBig").style.color = real ? "#37e6bc" : "#ff5f52";
    $("#verdict").textContent = real ? "PREDICTION: REAL" : "PREDICTION: SPOOF";
    $("#verdict").style.color = real ? "#37e6bc" : "#ff5f52";
  }
  function syncDec() {
    lno = +$("#lno").value; lyes = +$("#lyes").value; thr = +$("#thr").value;
    drawDec();
  }
  ["#lno", "#lyes", "#thr"].forEach(id => $(id).addEventListener("input", syncDec));
  decCanvas.addEventListener("click", e => {
    const r = decCanvas.getBoundingClientRect();
    const sx = decCanvas.width / r.width, sy = decCanvas.height / r.height;
    const x = (e.clientX - r.left) * sx, y = (e.clientY - r.top) * sy;
    const L = 62, T = 30, R = 30, B = 54, pw = decCanvas.width - L - R, ph = decCanvas.height - T - B;
    if (x < L || x > L + pw || y < T || y > T + ph) return;
    lyes = Math.round(((x - L) / pw * 12 - 6) * 10) / 10;
    lno = Math.round((6 - (y - T) / ph * 12) * 10) / 10;
    $("#lno").value = lno; $("#lyes").value = lyes;
    drawDec();
  });
  drawDec();

  /* ========================================================================
     01b / BIBTEX COPY
     ======================================================================== */
  const copyBtn = $("#copyBib");
  if (copyBtn) copyBtn.addEventListener("click", () => {
    const txt = $("#bibtex").innerText;
    const done = () => { copyBtn.textContent = "COPIED ✓"; copyBtn.classList.add("done"); setTimeout(() => { copyBtn.textContent = "COPY BIBTEX"; copyBtn.classList.remove("done"); }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done).catch(done);
    else {
      const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta);
      ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); done();
    }
  });

  /* ========================================================================
     01c / PRESENTATION MODE — 10-slide lecture deck
     ======================================================================== */
  const cell = (lbl, big, desc, cls = "") =>
    `<div class="deck-cell"><div class="lbl">${lbl}</div>${big ? `<div class="big ${cls}">${big}</div>` : ""}${desc || ""}</div>`;
  const slide = (kicker, title, body) => `<div class="deck-slide"><div class="deck-kicker">${kicker}</div><h2 class="deck-h">${title}</h2><div class="deck-body">${body}</div></div>`;

  const grp = {};
  D.taxonomy.forEach(x => { grp[x.group] = grp[x.group] || { gold: 0, silver: 0, n: 0 }; grp[x.group].gold += x.gold; grp[x.group].silver += x.silver; grp[x.group].n++; });
  const avg = (m, i) => D.methods[m][11][i];
  const aucRows = D.benchmarks.map((b, i) => {
    const a = D.methods["I-FAS"][i][1], o = D.methods["Ours-All"][i][1];
    return { b, a, o, d: o - a };
  }).sort((x, y) => y.d - x.d);
  const barRows = aucRows.slice(0, 6).map(x =>
    `<div class="deck-bar-row"><span>${x.b}</span><div class="deck-bar-track"><div class="deck-bar-fill" style="width:${x.a.toFixed(1)}%"></div><div class="deck-bar-fill ours" style="height:3px;margin-top:2px;width:${x.o.toFixed(1)}%"></div></div><span class="mint">+${fmt(x.d)}</span></div>`
  ).join("");

  const stageShort = [
    ["01 &lt;Caption&gt;", "Global scene and capture context", "Printed photo / screen / mask in frame"],
    ["02 &lt;Facial Description&gt;", "Localize the face region", "Contour, pose, bounding geometry"],
    ["03 &lt;Facial Attributes&gt;", "Inspect surface micro-cues", "Halftone dots, moiré, specular edges"],
    ["04 &lt;Reasoning&gt;", "Fuse global + local evidence", "Rule out live-skin and depth signals"],
    ["05 &lt;Spoofing Description&gt;", "Name the attack mechanism", "2D print, screen replay, 3D mask"],
    ["06 &lt;Conclusion&gt;", "Commit to Yes / No", "Spoofing present → binary verdict"]
  ];
  const stageCell = ([tag, h4, p]) => `<div class="deck-cell"><div class="lbl">${tag}</div><h4>${h4}</h4><p>${p}</p></div>`;

  const slides = [
    slide("CVPR 2026 · ARXIV:2506.01783 · INTERACTIVE PROJECT PAGE",
      "Harnessing <em>Chain-of-Thought</em> Reasoning for Face Anti-Spoofing",
      `<div class="deck-lead">Honglu Zhang<sup>1,*</sup>, Zhiqin Fang<sup>2,*</sup>, Ningning Zhao<sup>1,*</sup>, Saihui Hou<sup>3,†</sup>, Long Ma<sup>1</sup>, Renwang Pei<sup>1</sup>, Zhaofeng He<sup>2,†</sup> &nbsp;·&nbsp; <sup>1</sup>Didi Chuxing, <sup>2</sup>BUPT, <sup>3</sup>BNU &nbsp;·&nbsp; * Equal contribution, † Corresponding author</div>
       <div class="deck-grid">
         ${cell("FACECOT DATASET", "1.08M", "<p>Structured six-tag CoT VQA samples over 14 spoofing attack types.</p>", "mint")}
         ${cell("AVG. AUC · 11 SETS", "97.77%", "<p>Against 93.71% for I-FAS, the strongest baseline in Table 1.</p>", "mint")}
         ${cell("AVG. HTER · 11 SETS", "6.30%", "<p>Down from 11.30% for I-FAS; −5.00 percentage points.</p>", "mint")}
       </div>`),

    slide("01 / MOTIVATION", "A detector that cannot say <em>why</em> cannot generalize",
      `<div class="deck-grid">
         ${cell("A · SINGLE-MODALITY FAS", "72.58%", "<h4>Texture shortcuts</h4><p>ViT-L AUC on HiFiMask (3D). RGB-only models latch onto sensor and lighting artifacts.</p>", "alert")}
         ${cell("B · ZERO-SHOT MLLM", "17.91 / 19.60%", "<h4>Fluent words, weak decisions</h4><p>Average HTER of MiniCPMV / Qwen2.5-VL; I-FAS is 11.30%. Language ability alone is not FAS ability.</p>", "alert")}
         ${cell("C · FACECOT + CEPL", "6.30%", "<h4>Supervision for how to look</h4><p>Six structured stages force the encoder to examine scene, face, texture and attack mechanism.</p>", "mint")}
       </div>`),

    slide("01 / PIPELINE · FIG. 1", "One data-and-training chain, <em>five stages</em>",
      `<div class="deck-grid">
         ${cell("01 SOURCES", "14 types", "<p>CelebA-Spoof + Wild-FAS; in-the-lab and in-the-wild images.</p>")}
         ${cell("02 GOLD100K", "100,000", "<p>GPT-4o annotation with attack-type hints; 98,976 first-pass matches, 581 hard cases corrected by hand.</p>", "mint")}
         ${cell("03 SILVER982K", "982,468", "<p>SFT caption model + RL on unlabeled target corpus; 88% → 99.6% audited accuracy.</p>")}
       </div>
       <div class="deck-grid two">
         ${cell("04 CEPL", "VEP → MJT", "<p>Stage 1 full-parameter SFT on CoT; Stage 2 keeps the vision encoder, resets connector + LLM, adds LoRA.</p>", "mint")}
         ${cell("05 EVALUATION", "11 sets", "<p>Cross-domain protocol across CASIA, OULU, SIW, WMCA, HiFiMask, Rose-Youtu and more.</p>")}
       </div>`),

    slide("02 / CORPUS · APPENDIX TABLES 5 &amp; 6", "An atlas of <em>14 attack types</em>",
      `<div class="deck-grid four">
         ${cell("PRINT · 7 TYPES", (grp["Print"].gold + grp["Print"].silver).toLocaleString(), `<p>Photo, Newspaper, Poster, Album, A4, Facial print, Upper body</p>`)}
         ${cell("REPLAY · 3 TYPES", (grp["Replay"].gold + grp["Replay"].silver).toLocaleString(), `<p>Phone, Pad, PC screens</p>`)}
         ${cell("3D MASK · 4 TYPES", (grp["3D Mask"].gold + grp["3D Mask"].silver).toLocaleString(), `<p>3D mask, Region mask, Garagekit, Adultdull</p>`)}
         ${cell("LIVING · 1 CLASS", (grp["Live"].gold + grp["Live"].silver).toLocaleString(), `<p>Genuine faces in unconstrained scenes</p>`, "mint")}
       </div>
       <div class="deck-grid two">
         ${cell("GOLD100K", grp["Print"].gold + grp["Replay"].gold + grp["3D Mask"].gold + grp["Live"].gold, "<p>Exact human-calibrated CoT annotations used to train the caption model.</p>", "mint")}
         ${cell("SILVER982K", (grp["Print"].silver + grp["Replay"].silver + grp["3D Mask"].silver + grp["Live"].silver).toLocaleString(), "<p>RL-refined caption-model annotations; the scale that makes CEPL work.</p>")}
       </div>`),

    slide("03 / METHOD · §3.2 COT STRUCTURE", "Inside the <em>global → local → verdict</em> chain",
      `<div class="deck-grid">${stageShort.slice(0, 3).map(stageCell).join("")}</div>
       <div class="deck-grid">${stageShort.slice(3).map(stageCell).join("")}</div>`),

    slide("04 / DATA QC · §3.3 &amp; APPENDIX 2.1 / 3.4", "How 88% became <em>99.6%</em> annotation accuracy",
      `<div class="deck-grid two">
         ${cell("TWO VERIFIABLE REWARDS", "r_acc + r_fmt", "<ul><li><b>r_acc</b> = 1[regex(&lt;Conclusion&gt;) == ground-truth label]</li><li><b>r_fmt</b> = 1[output matches all six XML tags]</li><li>KL penalty to the fixed SFT reference</li></ul>", "mint")}
         ${cell("2,000-SAMPLE AUDIT", "88% → 99.6%", "<ul><li>No learned judge model, no human-in-the-loop per sample</li><li>Makes the 982K Silver set usable for CEPL</li></ul>", "mint")}
       </div>
       <div class="deck-lead">Rule-checkable rewards turn a noisy caption model into a scalable annotation engine — that is what allowed the corpus to grow to 1.08M.</div>`),

    slide("05 / TRAINING · §4.1–4.2 CEPL", "Separate <em>learning to see</em> from learning to decide",
      `<div class="deck-grid">
         ${cell("STAGE 1 · VEP", "CoT only", "<p>Full-parameter SFT on CoT text. Sharpens the vision encoder on spoofing artifacts without binary-label interference.</p>")}
         ${cell("STAGE 2 · MJT", "Reset + LoRA", "<p>Keep Stage-1 encoder; restore connector and LLM to pretrained weights; attach LoRA; train CoT + binary labels jointly.</p>", "mint")}
         ${cell("GOLD100K ABLATION", "−1.19 HTER", "<p>Single-stage 8.84 / 95.91 → CEPL 7.65 / 96.59 (HTER / AUC). An optional Stage-3 RL lifts AUC to 96.82.</p>", "mint")}
       </div>`),

    slide("06 / RESULTS · TABLE 1 · AUC ↑", "Where the <em>+4.06 AUC</em> actually comes from",
      `<div class="deck-grid two">
         ${cell("TOP GAINS OVER I-FAS (AUC)", "+4.06 avg.", `<div class="deck-bars">${barRows}</div><p style="margin-top:12px;font-size:11.5px;color:var(--ink-3)">Blue bar = I-FAS · Mint bar = Ours-All · Δ in percentage points</p>`, "mint")}
         ${cell("ELEVEN CROSS-DOMAIN SETS", "97.77%", `<p>Average AUC and 6.30% average HTER across CASIA-MFSD, CASIA-SURF-3DMask, HKBU-MARs-V1+, HiFiMask, MSU-MFSD, OULU-NPU, Replay-Attack, Rose-Youtu, SIW, SIW-M-V2 and WMCA.</p><p style="margin-top:10px;color:var(--ink-3);font-size:11.5px">Every Δ computed against I-FAS (93.71% avg. AUC, 11.30% avg. HTER), the strongest baseline in Table 1.</p>`, "mint")}
       </div>`),

    slide("07 / GENERALITY · APPENDIX TABLES 7–9", "It transfers across <em>backbones, attacks, domains</em>",
      `<div class="deck-grid">
         ${cell("BACKBONE · QWEN2.5-VL-7B", "19.60 → 9.32", "<h4>Avg. HTER ↓</h4><p>Zero-shot → FaceCoT + CEPL; AUC 83.75 → 95.72.</p>", "mint")}
         ${cell("BACKBONE · MINICPMV-2.6-8B", "17.91 → 6.30", "<h4>Avg. HTER ↓</h4><p>Zero-shot → FaceCoT + CEPL; AUC 87.32 → 97.77.</p>", "mint")}
         ${cell("ROSE-YOUTU · PRINTED PAPER", "0.0 → 95.5%", "<h4>Per-attack accuracy</h4><p>Quivering print (Pq, n=200): zero-shot completely fails; FaceCoT SFT succeeds.</p>", "mint")}
       </div>
       <div class="deck-grid two">
         ${cell("4-DOMAIN LEAVE-ONE-OUT", "99.50 → 99.85%", "<p>Average AUC over four splits; average HTER 1.33% → 1.06% (Appendix Table 7).</p>", "mint")}
         ${cell("DATA-SCALE TREND", "8.56 → 6.30%", "<p>CelebA-only → 100K → full 1.08M corpus on average HTER across the 11 benchmarks.</p>", "mint")}
       </div>`),

    slide("08 / SCORE &amp; LIMITS · EQ. (2)", "From generated tokens to a <em>continuous score</em>",
      `<div class="deck-grid two">
         ${cell("FIRST-TOKEN LOGITS · BEAM = 1", "p_real = σ(ℓ_No − ℓ_Yes)", "<p>Eq. (2) assigns ℓ_No to the real class and ℓ_Yes to spoof (inferred from the formula; exact question wording is not printed). Continuous p_real makes ROC / AUC / HTER computation possible; the interactive plane is in Section 07.</p>", "mint")}
         ${cell("LIMITS", "Not reproduced", "<p>Source datasets bound demographic diversity; rare subtypes such as Adultdull remain small; model weights and training code are not released. This page provides analysis, diagrams and verified published results rather than model inference.</p>")}
       </div>
       <div class="deck-lead">Paper: arxiv.org/abs/2506.01783 &nbsp;·&nbsp; Official dataset: github.com/zhanghl0/FaceCoT &nbsp;·&nbsp; Press ESC to return to the interactive page.</div>`)
  ];

  const deckStage = $("#deckStage");
  const slideEls = slides.map(h => {
    const d = document.createElement("div"); d.innerHTML = h; return d.firstElementChild;
  });
  slideEls.forEach(el => deckStage.appendChild(el));
  $("#deckTotal").textContent = String(slideEls.length).padStart(2, "0");
  let deckIdx = 0;
  function showSlide(i) {
    deckIdx = Math.max(0, Math.min(slideEls.length - 1, i));
    slideEls.forEach((el, k) => el.classList.toggle("active", k === deckIdx));
    $("#deckNum").textContent = String(deckIdx + 1).padStart(2, "0");
  }
  function openDeck() {
    document.body.classList.add("present-mode");
    showSlide(0);
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }
  function closeDeck() {
    document.body.classList.remove("present-mode");
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  }
  $("#presentOpen").addEventListener("click", openDeck);
  $("#deckClose").addEventListener("click", closeDeck);
  $("#deckPrev").addEventListener("click", () => showSlide(deckIdx - 1));
  $("#deckNext").addEventListener("click", () => showSlide(deckIdx + 1));
  document.addEventListener("keydown", e => {
    const inPresent = document.body.classList.contains("present-mode");
    if (inPresent) {
      if (e.key === "Escape") closeDeck();
      else if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") { e.preventDefault(); showSlide(deckIdx + 1); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); showSlide(deckIdx - 1); }
      else if (e.key === "f" || e.key === "F") {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
      }
      return;
    }
    if (e.key === "p" || e.key === "P") {
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag !== "INPUT" && tag !== "TEXTAREA") openDeck();
    }
    // arrow keys step through the six-stage evidence lab when not in a form control
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowRight" && window.labNextClick) window.labNextClick();
    if (e.key === "ArrowLeft" && window.labPrevClick) window.labPrevClick();
  });
  showSlide(0);

  window.__facecotReady = true;
})();
