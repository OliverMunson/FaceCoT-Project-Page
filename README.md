# FaceCoT Project Page — Forensic Dossier

An English, self-contained supplementary project page for the CVPR 2026 paper:

**Harnessing Chain-of-Thought Reasoning in Multimodal Large Language Models for Face Anti-Spoofing**  
Honglu Zhang<sup>1,\*</sup> · Zhiqin Fang<sup>2,\*</sup> · Ningning Zhao<sup>1,\*</sup> · Saihui Hou<sup>3,†</sup> · Long Ma<sup>1</sup> · Renwang Pei<sup>1</sup> · Zhaofeng He<sup>2,†</sup>  
<sup>1</sup> Didi Chuxing · <sup>2</sup> Beijing University of Posts and Telecommunications · <sup>3</sup> Beijing Normal University  
\* Equal contribution · † Corresponding author

[arXiv:2506.01783](https://arxiv.org/abs/2506.01783) · [Official FaceCoT repository](https://github.com/zhanghl0/FaceCoT)

**Live page:** https://olivermunson.github.io/FaceCoT-Project-Page/

## Repository layout

```
.
├── index.html                      # semantic page structure (English only)
├── styles.css                      # design system + responsive layout
├── data.js                         # single source of quantitative truth, with source map
├── app.js                          # procedural SVG/Canvas graphics + interactive modules
├── assets/
│   ├── facecot_walkthrough.mp4     # original 12 s, 1280 x 720 explanatory animation
│   └── demo_poster.png             # poster frame for the video
└── README.md
```

No build step, package manager, external font, CDN, or analytics script is used. Typography is set in Georgia (serif display) with system monospace annotations; opening `index.html` directly or serving the folder statically produces the same result.

## Interactive / visual modules

| # | Module | What it adds beyond the paper |
|---|---|---|
| 00 | **FIG. 1 pipeline overview** | Reconstructed clickable five-stage schematic: sources → Gold100K → Silver982K → CEPL → 11 benchmarks |
| 01 | **Hero live trace** | Procedural forensic scan canvas + clickable six-tag XML log (auto / manual inspection) |
| 01b | **Presentation Mode** | Ten-slide lecture deck (`Present ▸` button or `P` key); ← / → / Space to navigate, `F` for fullscreen, `Esc` to exit |
| 02 | **Attack atlas** | Lineage tree of 14 attack subtypes + Living with exact Gold/Silver counts (Appendix Table 6) and the paper's verbatim hints where specified (Appendix Table 5; all other categories are `Else \| -`) |
| 03 | **Six-stage Evidence Lab** | Procedural artifact textures, zoom brackets, stage roles, illustrative CoT text written for this page and ruled-in / ruled-out cues |
| 04 | **RL dual-reward demonstration** | Four illustrative caption outputs checked against `r_acc` and `r_fmt`; a 250-cell schematic grid (30/250 = 88.0% → 1/250 = 99.6%) mirrors the proportions of the published 2,000-sample audit, clearly labelled as a rule demonstration, not a model run |
| 05 | **CEPL weight-flow + method specification** | Stage 1 / Stage 2 / ablation switch; one-page specification of the six-tag template, what is retained vs. reset, and the KL-anchored dual reward |
| 06 | **Eleven-benchmark explorer** | Paired slope view (I-FAS → Ours-All), full 8 × 11 heatmap, published Table 1 replica, plus four supplementary comparison tables (Appendix Tables 7–9 and ablations); AUC/HTER toggle with live Δ |
| 07 | **First-token decision plane** | 2D ℓ_No / ℓ_Yes field with the `p_real = τ` contour reproducing Eq. (2) |
| 08 | **Walkthrough video** | Original animation in the same visual identity; no paper figure, no real face photograph, no model-inference capture |

## Data provenance

Every quantitative value in `data.js` is transcribed from **arXiv:2506.01783v3 (01 Mar 2026)**:

| Data block | Source |
|---|---|
| 8 methods × 11 benchmarks + published Avg. | Table 1 |
| CEPL stage / single-stage / Stage-3 RL ablations | Table 2 |
| 15-category exact Gold / Silver counts | Appendix Table 6 |
| Category-specific Gold-annotation hints (`Else \| -` otherwise) | Appendix Table 5 |
| Rose-Youtu per-attack zero-shot vs. fine-tuned accuracy | Appendix Table 8 |
| Alternative-backbone generality | Appendix Table 9 |
| Four-domain leave-one-out generalization | Appendix Table 7 |
| CoT data / resolution / 224 px / RL-annotation ablations | Tables 3–4; Appendix Tables 10–11 |
| `p_real` first-token probability | Eq. (2) |
| 88% → 99.6% annotation audit, 2,000 held-out items | §3.3 and Appendix 2.1 / 3.4 |

Derived deltas, probabilities and chart geometry are computed on the client. Where the published "Avg." column of a baseline differs from the arithmetic mean of its 11 per-dataset entries, the published value is preserved and an on-page audit note explains the discrepancy.

## Scope and honesty note

The official repository has not released model weights or training code at the time of writing, so this page does **not** claim any model reproduction. It follows the "difficult-to-reproduce" route in the assignment: method decomposition, equation-level specification, original diagrams, interactive analysis of published tables, and an original explanatory animation. CoT excerpts, illustrative caption cases, textures and schematic grids were created for this page and are explicitly labelled as illustrative.

## Local preview

```bash
python -m http.server 8000
# http://localhost:8000
```

## Citation

```bibtex
@inproceedings{zhang2026facecot,
  title     = {Harnessing Chain-of-Thought Reasoning in Multimodal
               Large Language Models for Face Anti-Spoofing},
  author    = {Zhang, Honglu and Fang, Zhiqin and Zhao, Ningning and
               Hou, Saihui and Ma, Long and Pei, Renwang and He, Zhaofeng},
  booktitle = {Proceedings of the IEEE/CVF Conference on Computer Vision
               and Pattern Recognition (CVPR)},
  month     = {June},
  year      = {2026},
  pages     = {33566--33576},
  eprint    = {2506.01783},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CV},
  url       = {https://arxiv.org/abs/2506.01783}
}
```
