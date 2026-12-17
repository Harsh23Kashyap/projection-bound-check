"""Independently expand four binary-outcome atoms for every frozen input row."""
from fractions import Fraction as R
from pathlib import Path
import csv,hashlib,json
ROOT=Path(__file__).resolve().parents[1]
folder=ROOT/'results/bound-first'
summary=json.loads((folder/'summary.json').read_text())
assert hashlib.sha256((folder/'cases.csv').read_bytes()).hexdigest()==summary['cases_sha256']
probabilities=[R(k,4) for k in range(5)]
projections=[R(k,4) for k in range(-6,7)]
masses=[R(1,4),R(1,2),R(3,4)]
total=positive=violations=0;minimum_a1=minimum_direct=None;by_mass={str(m):{'cases':0,'positive_original':0,'original_violations':0} for m in masses}
with (folder/'cases.csv').open(newline='') as handle:
    for index,row in enumerate(csv.DictReader(handle)):
        # Decode the entire frozen Cartesian grid independently, without a large set.
        ordinal=index
        indices=[]
        for radix in (13,13,5,5,5,5,3):
            indices.append(ordinal%radix);ordinal//=radix
        assert ordinal==0
        iq1,iq0,ip1,ip0,it1,it0,im=indices
        expected=[masses[im],probabilities[it0],probabilities[it1],probabilities[ip0],probabilities[ip1],projections[iq0],projections[iq1]]
        keys=['mass0','truth0','truth1','prediction0','prediction1','projection0','projection1']
        assert [R(row[k]) for k in keys]==expected
        assert int(row['id'])==index+1
        mass,t0,t1,p0,p1,q0,q1=expected
        truth=[t0,t1];prediction=[p0,p1];q=[q0,q1];weights=[mass,1-mass]
        h=[min(R(1),max(R(-1),value)) for value in q]
        atoms=[(point,label,weights[point]*(truth[point] if label else 1-truth[point])) for point in range(2) for label in (0,1)]
        functions=[(R(1),R(1)),(R(-1),R(-1)),(R(-1),R(1)),(R(1),R(-1))]
        tau=max(abs(sum(probability*c[point]*(label-prediction[point]) for point,label,probability in atoms)) for c in functions)
        norm=(abs(q0+q1)+abs(q1-q0))/2
        gain=sum(weights[i]*(2*(2*prediction[i]-1)*q[i]-q[i]**2) for i in range(2))
        correlation=sum(probability*(2*label-1)*h[point] for point,label,probability in atoms)
        loss=sum(probability*((2*label-1)-h[point])**2 for point,label,probability in atoms)
        square=sum(weights[i]*h[i]**2 for i in range(2))
        original=gain-4*tau*norm;direct=(original+square)/2;half=original/2;slack=1-original-loss
        derived=[norm,tau,gain,original,correlation,square,direct,half,loss,slack]
        names=['norm1','tau','gain','original_bound','actual_correlation','square_mean','direct_bound','half_bound','label_squared_loss','theorem_a1_slack']
        assert derived==[R(row[k]) for k in names],row['id']
        assert slack>=0 and correlation>=direct>=half
        violated=original>0 and correlation<original
        total+=1;positive+=int(original>0);violations+=int(violated)
        group=by_mass[str(mass)];group['cases']+=1;group['positive_original']+=int(original>0);group['original_violations']+=int(violated)
        minimum_a1=slack if minimum_a1 is None else min(minimum_a1,slack)
        minimum_direct=correlation-direct if minimum_direct is None else min(minimum_direct,correlation-direct)
assert total==316875==summary['completed_cases']
assert positive==summary['positive_original_bound'] and violations==summary['original_positive_bound_violations']
assert by_mass==summary['by_mass']
assert str(minimum_a1)==summary['minimum_a1_slack'] and str(minimum_direct)==summary['minimum_direct_slack']
result={'passed':True,'rows_independently_reconstructed':total,'original_positive_bound_violations':violations,
    'cases_sha256':summary['cases_sha256'],'method':'Four-outcome-atom expansion, independent grid index decoding and polynomial gain; exact Fractions, without importing collector',
    'scope':'Finite grid validation and stated quantitative corollary, not all paper theorems or external review'}
with (ROOT/'results/bound-independent-check.json').open('x') as handle:json.dump(result,handle,indent=2);handle.write('\n')
print(json.dumps(result,indent=2))
