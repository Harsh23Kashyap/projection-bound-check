# Projection-bound audit — development observation and prospective finite check

17December2026. Full arXiv2504.15206v2 was read before this audit. An analytic two-point witness was noticed during AppendixA review, before executing this audit. Its numerical values were derived by hand; this is not a blinded discovery or preregistration of an unknown positive result. The subsequent exhaustive finite check is fixed here before collection. It must not be represented as a new general learning algorithm or a disproof of the paper's main qualitative results.

## Observation to verify

CorollaryA.2, printedpage45/physicalpage47, states that if projection gainγ is at least4τ||λ||1+β, thenh=clip(q) has label correlation at leastβ. TheoremA.1 instead supplies E[(t−h)^2]≤1−γ+4τ||λ||1 for t=2y−1. Since E[(t−h)^2]=1−2E[th]+E[h²], the direct implication is correlation≥(γ−4τ||λ||1+E[h²])/2, and hence the weaker bound(γ−4τ||λ||1)/2. The extra square term is observable fromh without labels. This algebra should be checked independently before calling it a correction.

Proposed witness: equal mass on two points, y=p=(0,1), c=(−1,1), class{±1,±c}, q=c/10, λconstant0/λc1/10. Exact MA error0; take declaredτ=1/1000 to avoid relying onτ=0. Gainγ=19/100, statedβ=γ−4τ/10=237/1250, actualcorrelation1/10. TheoremA.1 still holds; the proposed direct bound is499/5000. Check every assumption, squared loss and normalization with rational arithmetic. No public accusation or outreach based on an unverified calculation.

## Frozen finite cohort

All independent pairs of Bayes probabilitiespstar and predictor probabilitiesp in{0,1/4,1/2,3/4,1}²; allq pairs in{−3/2,−5/4,…,3/2}²; first-point mass in{1/4,1/2,3/4}.316875cases. Outcome y is conditionally Bernoulli(pstar), so expectations are exact, not sampled labels. C is{±1,±c} withc=(−1,1). Coefficients uniquely representq in theconstant/cbasis; norm is|λ0|+|λ1|. Compute actual MA toleranceτ over allfourclassfunctions. No fitting, search for preferred instances, replacement samples or random seeds.

For every case record exact rational inputs, coefficient norm, actualMAerror, projection gain, original sufficient boundB=γ−4τ||λ||1, actual clipped correlation, E[h²], proposed square-aware and weaker half bounds, and TheoremA.1 squared-loss slack. A violation of the original positive guarantee isB>0 andcorrelation<B. Count denominator and every case; no significance test or population confidence interval. Include negative/vacuous bounds, zero/one probability endpoints, nonuniform mass and clippedq. Compare all three formulas on the same cases; increasing the strength of a sufficient condition is not a measured generalization improvement.

## Gates

Use Fraction arithmetic in first collection; save immutable CSV and aggregate receipt. Independently reconstruct every row with a separate integer/rational implementation and derive the inequality directly from binary-label squared loss. Verify the canonical witness separately, actual source wording fromPDF and its declared assumptions, all316875uniquecases, aggregate tallies and minslacks. A valid sourceA.1 or proposed bound violation stops publication and is retained. No claim of an exhaustive proof over arbitrary domains from a finite grid; present the general algebra separately. Do not silently fix the initial benchmark or source quotation after outcomes.

## Scope/application

A useful application is an exact two-point certificate workbench with editable probabilities/projection and clear assumption checks, paired old/direct bounds, a source-page reference, complete cohort table/download and exportable personal note. It must expose actual correlation, not only a claimed lower bound. Present the finding as a narrowly scoped normalization question in the revised preprint; qualitative weak-learning positivity and unrelated main theorems are not challenged. No clinical/fairness certification, professor affiliation or endorsement. No email or Gmail.
