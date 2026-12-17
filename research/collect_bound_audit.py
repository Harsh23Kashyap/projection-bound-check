"""Frozen finite projection-bound census, using exact rational expectations."""
from fractions import Fraction as F
from itertools import product
from pathlib import Path
import csv,hashlib,json,time
ROOT=Path(__file__).resolve().parents[1]
fields=['id','mass0','truth0','truth1','prediction0','prediction1','projection0','projection1',
        'norm1','tau','gain','original_bound','actual_correlation','square_mean',
        'direct_bound','half_bound','label_squared_loss','theorem_a1_slack']


def evaluate(mass,truth,prediction,q,declared_tau=None):
    mean=lambda a,b:mass*a+(1-mass)*b
    residual=[y-p for y,p in zip(truth,prediction)]
    tau=max(abs(mean(*residual)),abs(mean(-residual[0],residual[1])))
    if declared_tau is not None:
        assert declared_tau>=tau
        tau=declared_tau
    constant=(q[0]+q[1])/2;coordinate=(q[1]-q[0])/2
    norm=abs(constant)+abs(coordinate)
    r=[2*p-1 for p in prediction];h=[max(F(-1),min(F(1),value)) for value in q]
    gain=mean(r[0]**2-(r[0]-q[0])**2,r[1]**2-(r[1]-q[1])**2)
    original=gain-4*tau*norm
    correlation=mean((2*truth[0]-1)*h[0],(2*truth[1]-1)*h[1])
    square=mean(h[0]**2,h[1]**2)
    loss=mean(1-2*(2*truth[0]-1)*h[0]+h[0]**2,1-2*(2*truth[1]-1)*h[1]+h[1]**2)
    direct=(original+square)/2;half=original/2
    slack=1-original-loss
    return [norm,tau,gain,original,correlation,square,direct,half,loss,slack]


def main():
    out=ROOT/'results/bound-first';out.mkdir(parents=True,exist_ok=False)
    witness=evaluate(F(1,2),[F(0),F(1)],[F(0),F(1)],[F(-1,10),F(1,10)],F(1,1000))
    assert witness[3]==F(237,1250) and witness[4]==F(1,10)
    assert witness[6]==F(499,5000) and witness[9]>=0
    (out/'analytic-witness.json').write_text(json.dumps({'scope':'Analytic witness noticed during reading; not a blinded discovery',
        'mass0':'1/2','truth':['0','1'],'prediction':['0','1'],'projection':['-1/10','1/10'],
        **{k:str(v) for k,v in zip(fields[8:],witness)}},indent=2)+'\n')
    probabilities=[F(k,4) for k in range(5)]
    projections=[F(k,4) for k in range(-6,7)]
    total=positive=violations=0;min_a1=min_direct=None;begun=time.monotonic()
    subgroup={}
    with (out/'cases.csv').open('x',newline='') as handle:
        writer=csv.writer(handle);writer.writerow(fields)
        for mass in (F(1,4),F(1,2),F(3,4)):
            counts={'cases':0,'positive_original':0,'original_violations':0}
            for t0,t1,p0,p1,q0,q1 in product(probabilities,probabilities,probabilities,probabilities,projections,projections):
                values=evaluate(mass,[t0,t1],[p0,p1],[q0,q1])
                norm,tau,gain,original,correlation,square,direct,half,loss,slack=values
                assert slack>=0,'Theorem A.1 failed; preserve this first attempt'
                assert correlation>=direct>=half,'Direct algebra bound failed; preserve this first attempt'
                violation=original>0 and correlation<original
                total+=1;positive+=int(original>0);violations+=int(violation)
                counts['cases']+=1;counts['positive_original']+=int(original>0);counts['original_violations']+=int(violation)
                min_a1=slack if min_a1 is None else min(min_a1,slack)
                direct_slack=correlation-direct
                min_direct=direct_slack if min_direct is None else min(min_direct,direct_slack)
                writer.writerow([total,*map(str,[mass,t0,t1,p0,p1,q0,q1,*values])])
            subgroup[str(mass)]=counts
            print(json.dumps({'completed_mass':str(mass),'cases_so_far':total}),flush=True)
    assert total==316875
    result={'registered_cases':316875,'completed_cases':total,'positive_original_bound':positive,
        'original_positive_bound_violations':violations,'theorem_a1_violations':0,'direct_bound_violations':0,
        'minimum_a1_slack':str(min_a1),'minimum_direct_slack':str(min_direct),'by_mass':subgroup,
        'cases_sha256':hashlib.sha256((out/'cases.csv').read_bytes()).hexdigest(),
        'elapsed_seconds':time.monotonic()-begun,
        'scope':'Exact finite grid and analytic normalization witness, not a new general learning algorithm, population experiment or critique of unrelated main theorems.'}
    (out/'summary.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps(result,indent=2),flush=True)

if __name__=='__main__':main()
