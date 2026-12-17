import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import {calculate,R} from '../site/exact.mjs';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const csv=path.join(root,'results/bound-first/cases.csv');
const stream=fs.existsSync(csv)?fs.createReadStream(csv):fs.createReadStream(`${csv}.gz`).pipe(zlib.createGunzip());
const hash=crypto.createHash('sha256');stream.on('data',chunk=>hash.update(chunk));
let headers,count=0,violations=0;
for await(const line of readline.createInterface({input:stream,crlfDelay:Infinity})){
  if(!headers){headers=line.split(',');continue;}
  const values=line.split(',');const row=Object.fromEntries(headers.map((key,i)=>[key,values[i]]));
  const result=calculate(row);
  for(const key of ['norm1','gain','original_bound','actual_correlation','square_mean','direct_bound','half_bound','label_squared_loss','theorem_a1_slack']){
    if(result[key].cmp(R(row[key]))!==0)throw Error(`Case ${row.id}: ${key} differs`);
  }
  if(result.actual_tau.cmp(R(row.tau))!==0||!result.assumption_met)throw Error(`Case ${row.id}: tolerance differs`);
  count++;if(result.stated_bound_exceeds_actual)violations++;
}
const summary=JSON.parse(fs.readFileSync(path.join(root,'results/bound-first/summary.json')));
if(count!==316875||count!==summary.completed_cases||violations!==summary.original_positive_bound_violations||hash.digest('hex')!==summary.cases_sha256)throw Error('Census/hash differs');
const witness=calculate({mass0:'1/2',truth0:'0',truth1:'1',prediction0:'0',prediction1:'1',projection0:'-1/10',projection1:'1/10',tau:'1/1000'});
if(witness.original_bound.text()!=='237/1250'||witness.actual_correlation.text()!=='1/10'||witness.direct_bound.text()!=='499/5000')throw Error('Canonical witness differs');
const result={passed:true,cases:count,positive_original_bound_violations:violations,method:'Independent browser calculator using BigInt rational arithmetic, compared with every frozen Python row and first CSV hash',canonical_witness_checked:true};
const folder=path.join(root,'qa');fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(path.join(folder,process.argv[2]||'calculator-first-check.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(result));
