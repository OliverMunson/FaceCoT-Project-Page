# FaceCoT Project Page — Forensic Dossier

An English, self-contained academic project page for the CVPR 2026 paper:

**Harnessing Chain-of-Thought Reasoning in Multimodal Large Language Models for Face Anti-Spoofing**  
Honglu Zhang, Zhiqin Fang, Ningning Zhao, Saihui Hou, Long Ma, Renwang Pei, Zhaofeng He  
[arXiv:2506.01783](https://arxiv.org/abs/2506.01783) · [Official FaceCoT dataset](https://github.com/zhanghl0/FaceCoT)

## Live site

https://olivermunson.github.io/FaceCoT-Project-Page/

## What is in this repository

- `index.html` — English project page with a dark forensic-dossier design system
- `styles.css` — responsive editorial layout, custom typography and motion (no external CSS/JS/CDN)
- `data.js` — exact quantitative values transcribed from arXiv:2506.01783v3
- `app.js` — procedural canvas graphics and all interactive modules
- `assets/facecot_walkthrough.mp4` — original 12 s 1280×720 explanatory animation
- `assets/demo_poster.png` — poster frame

## Interactive modules

1. **Hero live trace** — procedural forensic scan canvas with staged six-tag XML reasoning log.
2. **Attack atlas** — lineage tree of 14 attack subtypes + Living with exact Gold/Silver counts and verbatim GPT-4o hints (Appendix Table 7).
3. **Six-stage Evidence Lab** — procedural halftone/screen artifact field, zoomable ROI brackets, per-stage role, illustrative CoT text and ruled-in/ruled-out cues.
4. **RL dual-reward audit** — inspect candidate caption outputs against `r_acc` and `r_fmt`, then watch a 200-cell audit grid transition from 88.0% to 99.6%.
5. **CEPL weight-flow diagram** — stage switch showing full SFT, encoder inheritance, connector/LLM reset and LoRA bypass, plus Gold100K ablations.
6. **Eleven-benchmark explorer** — paired slope view (I-FAS → Ours-All) and full 8 × 11 heatmap, AUC/HTER toggle, live per-benchmark Δ.
7. **First-token decision plane** — 2D ℓ_No / ℓ_Yes field with threshold contour reproducing Eq. (2).
8. **Supplementary walkthrough video** — dark forensic style animation aligned with the page.

## Local preview

```bash
python -m http.server 8000
# open http://localhost:8000
```

## Data provenance

All metrics and counts come from `arXiv:2506.01783v3`. Derived deltas and probabilities are computed client-side. All schematic textures, CoT excerpts and diagrams are original explanatory content — not paper figures, dataset samples or real face photographs. Published baseline "Avg." columns that differ from the arithmetic mean of their 11 entries are preserved unchanged with an on-page note.
