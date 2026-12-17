"""Check preserved scientific bodies and exact public download/projections."""
from pathlib import Path
import hashlib,json,gzip
ROOT=Path(__file__).resolve().parents[1]
seals=json.loads((ROOT/'science-seals.json').read_text())
for name,expected in seals.items():assert hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==expected,name
summary=json.loads((ROOT/'results/bound-first/summary.json').read_text())
raw=(ROOT/'results/bound-first/cases.csv').read_bytes()
assert hashlib.sha256(raw).hexdigest()==summary['cases_sha256']
assert gzip.decompress((ROOT/'site/data/cases.csv.gz').read_bytes())==raw
projection=json.loads((ROOT/'site/data/audit.json').read_text())
assert projection['summary']==summary and len(projection['examples'])==12
assert json.loads((ROOT/'results/bound-independent-check.json').read_text())['passed']
assert json.loads((ROOT/'validation/calculator-refinement-check.json').read_text())['passed']
for name,expected in json.loads((ROOT/'site/data/hashes.json').read_text()).items():assert hashlib.sha256((ROOT/'site/data'/name).read_bytes()).hexdigest()==expected
print(f'Preserved {len(seals)} scientific bodies and complete lossless download.')
