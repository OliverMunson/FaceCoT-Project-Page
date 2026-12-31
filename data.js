/* ==========================================================================
   FaceCoT / Project Page — all quantitative values used by the page
   Paper: "Harnessing Chain-of-Thought Reasoning in Multimodal Large Language
   Models for Face Anti-Spoofing", Zhang et al., CVPR 2026,
   arXiv:2506.01783v3 (01 Mar 2026). https://arxiv.org/abs/2506.01783

   Every value below is transcribed from the published tables. Nothing here is
   a model reproduction: the authors have not released weights or training
   code. Derived deltas, means and chart geometry are computed in app.js.

   Source map
     benchmarks / methods .................. Table 1 (11 cross-domain sets)
     taxonomy counts ....................... Appendix Table 6 (exact counts)
     taxonomy hints ........................ Appendix Table 5 (Else | - for others)
     cepl ................................. Table 2 (CEPL ablations)
     dg ................................... Appendix Table 7 (4-domain LOO)
     roseYoutu ............................ Appendix Table 8 (per-attack acc)
     backbones ............................ Appendix Table 9 (backbone generality)
     ablations.cot448 ...................... Table 3 (CoT data ablation, 448 px)
     ablations.resSingle ................... Table 4 (resolution ablation)
     ablations.lowRes ...................... Appendix Table 11 (CoT ablation, 224 px)
     ablations.rlData ...................... Appendix Table 10 (SFT vs. SFT+RL CoT)
   Array convention for methods: 11 entries of [HTER %, AUC %], then the
   published "Avg." entry [avg HTER %, avg AUC %].
   ========================================================================== */
window.FACECOT_DATA = {
  benchmarks: [
    "CASIA-MFSD", "CASIA-SURF-3DMask", "HKBU-MARs-V1+", "HiFiMask",
    "MSU-MFSD", "OULU-NPU", "Replay-Attack", "Rose-Youtu",
    "SIW", "SIW-M-V2", "WMCA"
  ],
  // [HTER %, AUC %] per benchmark in the order above; last item is reported average.
  methods: {
    "ViTAF":        [[3.11,99.48],[6.18,98.40],[49.29,57.28],[37.30,67.10],[12.86,93.14],[26.73,81.28],[12.38,95.73],[69.34,74.22],[14.74,92.51],[26.72,80.70],[29.88,77.14],[23.85,82.82]],
    "ViT-B":        [[0.70,99.86],[24.89,84.26],[45.08,62.28],[37.33,67.35],[16.67,89.89],[28.53,78.59],[24.80,84.47],[82.69,63.22],[9.13,96.24],[22.60,84.59],[34.72,73.10],[23.48,82.98]],
    "ViT-L":        [[0.93,99.95],[23.54,84.22],[33.33,73.88],[32.81,72.58],[20.87,85.65],[29.42,78.07],[16.58,92.00],[80.47,71.69],[9.03,96.56],[17.26,90.37],[34.39,75.13],[21.08,85.61]],
    "FLIP":         [[4.88,98.48],[8.83,96.93],[17.25,88.31],[28.32,76.50],[19.37,89.98],[20.57,87.30],[25.67,81.37],[80.73,73.60],[11.01,95.40],[25.95,80.78],[19.36,88.73],[18.73,87.90]],
    "I-FAS":        [[1.11,99.88],[6.18,98.40],[18.64,88.77],[28.23,77.17],[5.63,98.73],[14.86,91.68],[9.15,95.12],[5.52,98.48],[4.02,98.34],[10.89,95.02],[20.07,89.17],[11.30,93.71]],
    "Ours-CelebA":  [[0.00,100.00],[6.21,98.73],[6.96,99.41],[28.68,79.74],[8.33,98.29],[9.47,96.01],[9.87,96.84],[2.45,99.66],[0.79,99.98],[9.85,96.29],[11.51,95.12],[8.56,96.37]],
    "Ours-100K":    [[0.00,100.00],[1.33,99.79],[11.74,96.37],[18.63,88.52],[4.58,99.56],[12.70,92.99],[7.37,97.07],[5.51,98.57],[0.03,99.97],[9.50,95.93],[12.77,93.66],[7.65,96.59]],
    "Ours-All":     [[0.00,100.00],[0.40,99.98],[7.34,98.39],[15.93,91.30],[5.00,99.35],[5.86,97.72],[12.75,95.53],[4.56,99.12],[0.48,99.96],[6.81,97.61],[10.16,96.52],[6.30,97.77]]
  },
  // 14 spoofing subtypes + living; exact counts from Appendix Table 6,
  // verbatim hints from Appendix Table 5 (all other categories: "Else | -")
  taxonomy: [
    { group: "Print",      name: "Photo",        gold: 5000,  silver: 138373, hint: "Photographing a printed photo constitutes spoofing." },
    { group: "Print",      name: "Newspaper",    gold: 3000,  silver: 14425,  hint: "Photographing a newspaper page constitutes spoofing." },
    { group: "Print",      name: "Poster",       gold: 5000,  silver: 72079,  hint: "Photographing a poster constitutes spoofing." },
    { group: "Print",      name: "Album",        gold: 3000,  silver: 56490,  hint: "Photographing an album page constitutes spoofing." },
    { group: "Print",      name: "A4",           gold: 3000,  silver: 31776,  hint: "Photographing an A4-printed image constitutes spoofing." },
    { group: "Print",      name: "Facial print", gold: 3000,  silver: 33647,  hint: "Photographing a facial photo constitutes spoofing." },
    { group: "Print",      name: "Upper body",   gold: 3000,  silver: 30167,  hint: "Photographing a printed upper-body image constitutes spoofing." },
    { group: "Replay",     name: "Phone",        gold: 10000, silver: 66434,  hint: "Photographing a phone screen constitutes spoofing." },
    { group: "Replay",     name: "Pad",          gold: 10000, silver: 48516,  hint: "Photographing a tablet display constitutes spoofing." },
    { group: "Replay",     name: "PC",           gold: 5000,  silver: 31072,  hint: "Photographing a computer screen constitutes spoofing." },
    { group: "3D Mask",    name: "3D mask",      gold: 12768, silver: 52637,  hint: null },
    { group: "3D Mask",    name: "Region mask",  gold: 10579, silver: 33285,  hint: null },
    { group: "3D Mask",    name: "Garagekit",    gold: 1488,  silver: 4505,   hint: null },
    { group: "3D Mask",    name: "Adultdull",    gold: 165,   silver: 1454,   hint: null },
    { group: "Live",       name: "Living",       gold: 25000, silver: 367608, hint: null }
  ],
  // CEPL ablations on FaceCoT-Gold100K (Table 2)
  cepl: [
    { name: "Single-stage (MJT)",       hter: 8.84, auc: 95.91, note: "Joint CoT + label from scratch" },
    { name: "CEPL (VEP → MJT)",         hter: 7.65, auc: 96.59, note: "Vision-encoder pre-training then multi-task joint training" },
    { name: "CEPL + Stage-3 RL",        hter: 7.80, auc: 96.82, note: "Extra RL on reused Stage-2 data" }
  ],
  // 4-domain domain-generalization protocol (Appendix Table 7)
  dg: [
    { split: "O&C&I → M", ifasH: 0.32, ifasA: 99.88, oursH: 0.42, oursA: 99.92 },
    { split: "O&M&I → C", ifasH: 0.04, ifasA: 99.99, oursH: 0.00, oursA: 100.00 },
    { split: "O&C&M → I", ifasH: 3.22, ifasA: 98.48, oursH: 1.00, oursA: 99.83 },
    { split: "I&C&M → O", ifasH: 1.74, ifasA: 99.66, oursH: 2.81, oursA: 99.63 },
    { split: "Average",   ifasH: 1.33, ifasA: 99.50, oursH: 1.06, oursA: 99.85 }
  ],
  // Rose-Youtu fine-grained attack robustness (Appendix Table 8)
  roseYoutu: [
    { code: "Mc", desc: "Mask: cut eyes & mouth", n: 202, zero: 100.00, sft: 100.00 },
    { code: "Mf", desc: "Mask: full face",        n: 100, zero: 74.00,  sft: 100.00 },
    { code: "Mu", desc: "Mask: upper part cut",   n: 198, zero: 93.43,  sft: 100.00 },
    { code: "Pq", desc: "Printed paper (quivering)", n: 200, zero: 0.00, sft: 95.50 },
    { code: "Ps", desc: "Printed paper (still)",  n: 200, zero: 0.00,  sft: 68.00 },
    { code: "Vl", desc: "Video (Lenovo LCD)",     n: 201, zero: 0.00,  sft: 96.02 },
    { code: "Vm", desc: "Video (Mac LCD)",        n: 199, zero: 0.00,  sft: 71.36 }
  ],
  // Backbone generality (Appendix Table 9)
  backbones: [
    { name: "Qwen2.5-VL-7B",   mode: "Zero-shot", hter: 19.60, auc: 83.75 },
    { name: "Qwen2.5-VL-7B",   mode: "FaceCoT+CEPL", hter: 9.32, auc: 95.72 },
    { name: "MiniCPMV-2.6-8B", mode: "Zero-shot", hter: 17.91, auc: 87.32 },
    { name: "MiniCPMV-2.6-8B", mode: "FaceCoT+CEPL", hter: 6.30, auc: 97.77 }
  ],
  // CoT data / resolution / RL annotation quality ablations
  // cot448: Table 3; resSingle: Table 4; lowRes: Appendix Table 11; rlData: Appendix Table 10
  ablations: {
    cot448:  [ { name: "Binary labels only", hter: 9.07, auc: 95.05 }, { name: "Label + CoT", hter: 7.65, auc: 96.59 } ],
    resSingle:[ { name: "224 x 224", hter: 11.28, auc: 94.05 }, { name: "448 x 448", hter: 8.84, auc: 95.91 } ],
    lowRes:  [ { name: "224 px, labels only", hter: 17.07, auc: 90.42 }, { name: "224 px, Label + CoT", hter: 11.28, auc: 94.05 } ],
    rlData:  [ { name: "SFT-generated CoT", hter: 8.00, auc: 96.97 }, { name: "SFT+RL-generated CoT", hter: 6.87, auc: 97.27 } ]
  }
};
