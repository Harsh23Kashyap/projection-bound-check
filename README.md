# Half Step

[Study website](https://harsh23kashyap.github.io/projection-bound-check/)

An exact two-point workbench for the conversion from a squared-loss guarantee to a correlation guarantee in *How Global Calibration Strengthens Multiaccuracy*, arXiv:2504.15206v2, Corollary A.2.

The application lets you edit probabilities, predictors, projection values and the declared multiaccuracy tolerance; inspect all residual assumptions; compare the stated expression with actual correlation and the direct square-aware certificate; and export exact rational values with a personal note.

## What the check found

On the authored analytic example, the permitted stated lower bound is **237/1250 (0.1896)**, actual correlation is **1/10 (0.1)**, and the directly rearranged certificate is **499/5000 (0.0998)**. The underlying squared-loss inequality still holds.

The binary-label identity is

```
1 − E[(t − h)²] = 2 E[t h] − E[h²].
```

Thus a lower bound `G − 4τL` on the left gives correlation at least `(G − 4τL + E[h²])/2`, rather than the same unhalved expression. The example concerns the approximate improving projection allowed by the displayed corollary; an additional exact-optimal-projection condition is not silently assumed.

The witness was noticed analytically while reading, **before** the finite audit. It is not a blinded discovery. A subsequently frozen grid contains **316,875 exact cases**, with **7,816 positive stated bounds**, of which **1,616 exceed actual correlation**. Neither Theorem A.1's squared-loss inequality nor the direct certificate has a violation on this grid. Grid counts are not prevalence estimates.

This is a narrow normalization question about the revised preprint as written, not a claim against its unrelated main theorems, a new general learning algorithm, or an author-confirmed correction. A weaker positive-correlation conclusion survives.

## Read and reproduce

- [Derivation and analytic witness](DERIVATION.md)
- [Prospective finite-audit protocol](BOUND_AUDIT_PROTOCOL.md)
- [Source preprint](https://arxiv.org/abs/2504.15206v2), Appendix A, physical PDF page 47
- Full first-run data: `results/bound-first/cases.csv` and lossless `cases.csv.gz`.
- Independent atom-expansion receipt: `results/bound-independent-check.json`.

Python uses only its standard library; the browser and cross-language calculator use native JavaScript BigInt rational arithmetic. No backend, credentials or model service is required.

```sh
mkdir -p qa
python3 research/verify_release.py
python3 research/check_source_example.py
python3 research/check_bound_audit.py
node research/check_calculator.mjs reproduction-check.json
python3 research/project_site.py
python3 scripts/build_site.py
python3 -m http.server 4804 --directory _site
```

The independent checker expands every input distribution into four binary-outcome atoms, verifies the complete frozen Cartesian ordering and all exact metrics, and does not import the collector. The JavaScript calculator was separately compared with every frozen Python row and the raw CSV hash. Its reproduction receipt is created once under `qa/`; choose a new receipt filename for a deliberate additional run.

The saved first-run collection need not be rerun. To deliberately recollect into a fresh output directory, inspect the collector's output guard and the protocol first; preserve all original evidence. UI examples are the analytic witness plus twelve explicitly disclosed display selections, not a representative sample.

## Application limits

The editable surface is restricted to two positive-mass points, probabilities in [0,1], projection values in [−1.5,1.5], and declared tolerance in [0,1]. Decimals accept at most six places; point fractions accept at most twelve digits per integer. Calculations and exported science values remain exact fractions. Display decimals are rounded. Notes stay in this browser unless explicitly exported. No population, fairness, clinical, admissions or endorsement claim is made.

Native checks covered all thirteen saved illustrations, assumption failures, invalid input recovery, actual export contents, note persistence, editor Cancel recovery, phone layout and 200% page-text reflow. Manual spoken screen-reader, OS reduced-motion, full editor-formatting and exhaustive state-contrast checks remain unperformed.

## Attribution

Paper: Sílvia Casacuberta, Parikshit Gopalan, Varun Kanade and Omer Reingold. Source figures and the PDF are not redistributed here. The interface uses original diagrams and locally bundled Newsreader and Source Sans 3 fonts; their OFL notices are under `site/fonts/`. This independent study does not imply affiliation or endorsement.
