# FaceCoT Project Page

An English, self-contained academic project page for the CVPR 2026 paper:

**Harnessing Chain-of-Thought Reasoning in Multimodal Large Language Models for Face Anti-Spoofing**  
Honglu Zhang, Zhiqin Fang, Ningning Zhao, Saihui Hou, Long Ma, Renwang Pei, Zhaofeng He  
[arXiv:2506.01783](https://arxiv.org/abs/2506.01783) · [Official FaceCoT dataset](https://github.com/zhanghl0/FaceCoT)

## What this repository contains

- `index.html` — complete English project page (paper link, dataset explorer, six-stage CoT walkthrough, CEPL diagram, interactive benchmark charts, first-token logit lab, demo video, citation)
- `styles.css` — responsive academic styling (no external CSS/JS CDN dependencies)
- `data.js` — exact quantitative values transcribed from arXiv:2506.01783v3, with derived deltas computed in-browser
- `app.js` — all interactive visualizations and controls
- `assets/facecot_walkthrough.mp4` — original explanatory demo animation (1280x720)
- `assets/demo_poster.png` — video poster frame

## Live site

Hosted with GitHub Pages at: https://olivermunson.github.io/FaceCoT-Project-Page/

## How to preview locally

```bash
python -m http.server 8000
# open http://localhost:8000
```

## Data provenance

All reported metrics and dataset counts come from the paper (`arXiv:2506.01783v3`). Derived values (per-benchmark deltas, score probabilities) are computed client-side from the transcribed numbers. The six-stage CoT text excerpts and the schematic face illustration are original explanatory examples created for this page, not copies of dataset samples or paper figures.
