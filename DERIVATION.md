# A normalization check for the Appendix A projection bound

Source: Casacuberta, Gopalan, Kanade and Reingold, *How Global Calibration Strengthens Multiaccuracy*, [arXiv 2504.15206v2](https://arxiv.org/abs/2504.15206v2), printed pages 44–45. This note concerns the quantitative conclusion in Corollary A.2 as written, with no extra optimality condition on its approximate projection. It does not challenge Theorem A.1 or the paper's main qualitative reductions.

Let `t = 2y − 1`, `r = 2p − 1`, `q = Σ λ_j c_j` and `h = clip(q, −1, 1)`. Write `L = Σ |λ_j|` and let `τ` bound every signed residual correlation `|E[c_j(y − p)]|`. The observed projection gain is `G = E[r²] − E[(r − q)²]`.

Expanding the squares gives:

```
G = 2 E[rq] − E[q²]
  = 2 E[tq] − E[q²] + 4 E[(p − y)q]
  ≤ 2 E[tq] − E[q²] + 4 τ L.
```

Clipping reduces squared loss against `t ∈ {−1,1}`. Therefore:

```
G − 4 τ L ≤ 1 − E[(t − h)²]
          = 2 E[th] − E[h²].
```

Consequently, the direct certificate is:

```
cor(y,h) = E[th] ≥ (G − 4 τ L + E[h²]) / 2
                      ≥ (G − 4 τ L) / 2.
```

The square-aware form is at least as strong as the weaker half bound and uses an observable moment of `h`. The supplied proof of Theorem A.1 is consistent with this derivation. Obtaining `cor(y,h) ≥ G − 4 τ L` for arbitrary improving `q` would need another argument or an additional condition; it does not follow from the squared-loss inequality alone.

For a concrete check, give two points equal probability, with deterministic labels and an exact predictor `y = p = (0,1)`. Let `c = (−1,1)` and `C = {1,−1,c,−c}`. Choose `q = c/10`, hence `h = q` and `L = 1/10`. The predictor is exactly multiaccurate; declaring the strictly positive tolerance `τ = 1/1000` still satisfies the assumption.

| Quantity | Exact value |
|---|---:|
| Projection gain `G` | `19/100` |
| `G − 4τL`, permitted positive β in the stated condition | `237/1250` |
| Actual label correlation | `1/10` |
| `E[h²]` | `1/100` |
| Direct square-aware certificate | `499/5000` |
| Label squared loss | `81/100` |

Thus the example meets the displayed sufficient condition with `β = 237/1250`, while its actual correlation is smaller. Theorem A.1's loss bound still holds. At actual tolerance zero, the direct square-aware certificate is exact for this example. The issue also appears for `q = a c`, `0 < a < 1`: gain is `2a − a²`, while correlation is `a`. An exact optimal projection is a different requirement from the improving approximation allowed by the displayed statement.

The weaker half bound preserves the implication of positive certified correlation when the penalty-adjusted gain is positive. This is a scaling question, not a claim that the overall weak-learning implication fails. No new sparse-regression method or general hardness result is asserted.

The first finite census uses the predeclared 316,875 rational two-point cases. Its first collector reports 7,816 positive original bounds, including 1,616 larger than actual correlation; it reports no violations of Theorem A.1 or the direct certificate on this grid. These are exact authored-grid counts, not a population error rate. Independent reconstruction is a separate gate; its status must be checked before publication.

Independent validation subsequently passed: a separate implementation decoded the entire Cartesian cohort and expanded the four binary-outcome atoms for each row, without importing the collector. All 316,875 rows, the exact derived values and aggregate counts matched. The CSV SHA-256 is `543fda7a30d43e3cf33faf623ba43a0118ca72f69894a9c116bd61840b4576ca`; the receipt is `results/bound-independent-check.json`. This establishes internal exact-arithmetic consistency, not external review or author agreement.
