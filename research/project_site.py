"""Project validated rational evidence and a lossless full-cohort download."""
from pathlib import Path
from fractions import Fraction as F
import csv,gzip,hashlib,json,shutil
ROOT=Path(__file__).resolve().parents[1];folder=ROOT/'results/bound-first'
summary=json.loads((folder/'summary.json').read_text())
assert json.loads((ROOT/'results/bound-independent-check.json').read_text())['passed']
assert json.loads((ROOT/'validation/calculator-first-check.json').read_text())['passed']
assert json.loads((ROOT/'validation/calculator-refinement-check.json').read_text())['passed']
assert hashlib.sha256((folder/'cases.csv').read_bytes()).hexdigest()==summary['cases_sha256']
packed=folder/'cases.csv.gz'
if not packed.exists():
    with packed.open('xb') as target,gzip.GzipFile(filename='',mode='wb',fileobj=target,mtime=0) as output:output.write((folder/'cases.csv').read_bytes())
assert gzip.decompress(packed.read_bytes())==(folder/'cases.csv').read_bytes()
inputs=['mass0','truth0','truth1','prediction0','prediction1','projection0','projection1','tau']
metrics=['norm1','gain','original_bound','actual_correlation','square_mean','direct_bound','half_bound','label_squared_loss','theorem_a1_slack']
witness=json.loads((folder/'analytic-witness.json').read_text())
canonical={'id':'canonical','label':'Analytic two-point witness','inputs':{'mass0':witness['mass0'],'truth0':witness['truth'][0],'truth1':witness['truth'][1],'prediction0':witness['prediction'][0],'prediction1':witness['prediction'][1],'projection0':witness['projection'][0],'projection1':witness['projection'][1],'tau':witness['tau']},'expected':{k:witness[k] for k in metrics},'selection':'Analytic example noticed during reading, not a blinded discovery or a row in the finite grid.'}
examples=[];chosen={};seen=set()
with (folder/'cases.csv').open(newline='') as source:
    for row in csv.DictReader(source):
        mass=row['mass0'];b,c=F(row['original_bound']),F(row['actual_correlation'])
        tests=[('exceeds',b>0 and c<b),('holds',b>0 and c>=b),('nonpositive',b<=0 and F(row['gain'])>0 and F(row['tau'])>0),('clipped',abs(F(row['projection0']))>1 or abs(F(row['projection1']))>1)]
        for kind,allowed in tests:
            if allowed and (mass,kind) not in chosen and row['id'] not in seen:
                chosen[mass,kind]=row['id'];seen.add(row['id'])
                descriptions={'exceeds':'stated bound exceeds correlation','holds':'positive bound holds here','nonpositive':'positive gain, nonpositive bound','clipped':'projection is clipped'}
                examples.append({'id':'grid-'+row['id'],'label':f"Case {row['id']}: {descriptions[kind]}",'mass':mass,'kind':kind,'inputs':{k:row[k] for k in inputs},'expected':{k:row[k] for k in metrics},'selection':f'First not-already-selected row for mass {mass} and display category {kind}; selection is for illustration, not a new cohort or prevalence estimate.'})
assert len(examples)==12
out=ROOT/'site/data';out.mkdir(exist_ok=True)
projection={'source':'arXiv2504.15206v2, Corollary A.2 as written','summary':summary,'canonical':canonical,'examples':examples,'download':{'filename':'cases.csv.gz','compressed_sha256':hashlib.sha256(packed.read_bytes()).hexdigest(),'raw_sha256':summary['cases_sha256'],'raw_bytes':(folder/'cases.csv').stat().st_size}}
(out/'audit.json').write_text(json.dumps(projection,separators=(',',':'))+'\n')
shutil.copy2(packed,out/'cases.csv.gz')
(out/'hashes.json').write_text(json.dumps({'audit.json':hashlib.sha256((out/'audit.json').read_bytes()).hexdigest()},indent=2)+'\n')
if (ROOT/'site/page.html').exists():
    page=(ROOT/'site/page.html').read_text().replace('{{STYLE}}',(ROOT/'site/style.css').read_text()).replace('{{INFRA}}',(ROOT/'site/infra.html').read_text());(ROOT/'site/index.html').write_text(page)
print('Projected analytic witness, twelve disclosed display examples and all316875lossless rows.')
