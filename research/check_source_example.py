"""Exact arithmetic check of the published Theorem 4.1 example, n=3.
This is a source-reading check, not the prospective extension's evaluation cohort.
"""
from fractions import Fraction as F
from itertools import product
from pathlib import Path
import json

points=list(product((-1,1),repeat=3))
truth=[int(sum(x)>0) for x in points]
prediction=[int(x[0]+x[1]-x[2]>0) for x in points]
mean=lambda values:sum(values,F(0))/len(points)
# Every function of the first two coordinates is orthogonal to the residual
# if the residual sums to zero within each of its four level sets.
for prefix in product((-1,1),repeat=2):
    assert sum(y-p for x,y,p in zip(points,truth,prediction) if x[:2]==prefix)==0
for value in (0,1):
    group=[y for y,p in zip(truth,prediction) if p==value]
    assert F(sum(group),len(group))==F(1,2)
linear=mean([(2*p-1)*(2*y-1) for p,y in zip(prediction,truth)])
assert linear==0
# The feature-aware projection in Appendix A is a different operation from k(p).
q=[F(x[0]+x[1],2) for x in points]
gain=mean([(2*p-1)**2-(F(2*p-1)-v)**2 for p,v in zip(prediction,q)])
correlation=mean([(2*y-1)*v for y,v in zip(truth,q)])
assert gain==correlation==F(1,2)
loss=mean([(F(2*y-1)-v)**2 for y,v in zip(truth,q)])
assert loss==F(1,2)
out={'passed':True,'source':'arXiv2504.15206v2 Theorem4.1 and AppendixA',
    'scope':'Eight-point published example; authored extension has not been run',
    'point_count':8,'exact_multiaccuracy_residual':'0',
    'prediction_level_label_rate':'1/2 at both levels',
    'prediction_only_best_correlation':'0','feature_projection_correlation':str(correlation),
    'projection_squared_gain':str(gain),'projection_label_squared_loss':str(loss)}
root=Path(__file__).resolve().parents[1]
(root/'qa/source-example-check.json').write_text(json.dumps(out,indent=2)+'\n')
print(json.dumps(out,indent=2))
