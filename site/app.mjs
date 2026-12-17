import {calculate,R} from './exact.mjs';
const $=id=>document.getElementById(id);
const keys=['mass0','truth0','truth1','prediction0','prediction1','projection0','projection1','tau'];
const labels={mass0:'Point A mass',truth0:'Point A label probability',truth1:'Point B label probability',prediction0:'Point A prediction',prediction1:'Point B prediction',projection0:'Point A projection',projection1:'Point B projection',tau:'Declared tolerance'};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const decimal=v=>v.number().toFixed(4);
const table=(headers,rows)=>`<table><thead><tr>${headers.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(value=>`<td>${esc(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const svg=(body,label,w=700,h=270)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
let audit,hashes,result,selectedId='canonical',opened=location.hash==='#desk',loaded=false,evidenceChecked=false;
let noteDraft='',undoNote=null,proofIndex=0,proofTimer=null,proofObserver;
let draftInputs=Object.fromEntries(keys.map(key=>[key,$(key).value]));
try{noteDraft=localStorage.getItem('half-step:project-note')||'';}catch{}
const rawInputs=()=>Object.fromEntries(keys.map(key=>[key,$(key).value]));
function fillInputs(values){for(const key of keys)$(key).value=values[key];draftInputs=rawInputs();}
function readInputs(ignoreTolerance=false){
  const raw=rawInputs();if(ignoreTolerance)raw.tau='0';
  for(const key of keys){
    try{
      if(key!=='tau'&&raw[key].includes('/')&&!/^[+-]?\d{1,12}\/\d{1,12}$/.test(raw[key].trim()))throw Error('use at most twelve digits in each fraction integer.');
      const value=R(raw[key]);let low=R(0),high=R(1);
      if(key.startsWith('projection')){low=R('-3/2');high=R('3/2');}
      if(value.cmp(low)<0||value.cmp(high)>0||(key==='mass0'&&(value.cmp(low)===0||value.cmp(high)===0)))throw Error(key==='mass0'?'must be strictly between 0 and 1.':`must be between ${low.text()} and ${high.text()}.`);
    }catch(error){const failure=Error(`${labels[key]}: ${error.message}`);failure.field=key;throw failure;}
  }
  return raw;
}
function stopProof(){clearInterval(proofTimer);proofTimer=null;$('proof-strip')?.classList.remove('playing');if($('play-proof'))$('play-proof').textContent='Play conversion';}
function showProof(){
  const steps=[['The loss bound','1 − E[(t − h)²] ≥ G − 4τL','This is the squared-loss conclusion, conditional on the residual assumption.'],['The binary-label identity','1 − E[(t − h)²] = 2 E[t h] − E[h²]','The correlation appears with coefficient two. Keeping the square term matters.'],['Rearrange for correlation','E[t h] ≥ (G − 4τL + E[h²]) / 2','Dropping the nonnegative square term gives the weaker half bound. Positive certified correlation can still survive.']];
  const [title,equation,copy]=steps[proofIndex];$('proof-counter').textContent=`Step ${proofIndex+1} of 3: ${title}`;$('proof-equation').textContent=equation;$('proof-copy').textContent=copy;$('previous-step').disabled=proofIndex===0;$('next-step').disabled=proofIndex===2;
}
function drawRuler(r){
  const series=[['Stated rule',r.original_bound,'square'],['Actual correlation',r.actual_correlation,'solid'],['Direct certificate',r.direct_bound,'outline']];
  const values=series.map(v=>v[1].number());const minimum=Math.floor(Math.min(0,...values)*10)/10,maximum=Math.ceil(Math.max(.2,...values)*10)/10;
  const x=value=>180+440*(value-minimum)/(maximum-minimum);
  let body=`<line x1="${x(0)}" y1="20" x2="${x(0)}" y2="215" stroke="#8293a5" stroke-dasharray="3 5"/>`;
  series.forEach(([label,value,shape],i)=>{const y=48+i*72,position=x(value.number());body+=`<text x="12" y="${y+6}" fill="#263b50" font-size="17">${label}</text><line x1="180" y1="${y}" x2="620" y2="${y}" stroke="#8293a5" stroke-width="1"/>`;if(shape==='square')body+=`<rect x="${position-6}" y="${y-6}" width="12" height="12" fill="#763c4d"/>`;else body+=`<circle cx="${position}" cy="${y}" r="6" fill="${shape==='solid'?'#263b50':'#f8fafc'}" stroke="#263b50" stroke-width="2"/>`;});
  body+=`<text x="180" y="247" fill="#4c6075" font-size="16">${minimum.toFixed(2)}</text><text x="620" y="247" text-anchor="end" fill="#4c6075" font-size="16">${maximum.toFixed(2)}</text>`;
  $('ruler').innerHTML=svg(body,'Exact stated-rule value, actual correlation and direct certificate on the same axis');
}
function updateUrl(r){const query=new URLSearchParams({case:selectedId});const aliases=['m','t0','t1','p0','p1','q0','q1','tau'];keys.forEach((key,i)=>query.set(aliases[i],r.inputs[key].text()));const url=new URL(location.href);url.search=query.toString();if(opened)url.hash='desk';history.replaceState(null,'',url);}
function render(){
  stopProof();if(!audit||!evidenceChecked)return;
  $('desk').hidden=!opened;$('note').value=noteDraft;$('example').value=selectedId;
  for(const key of keys)$(key).removeAttribute('aria-invalid');
  try{
    result=calculate(readInputs());draftInputs=rawInputs();$('input-error').hidden=true;$('results').hidden=false;$('export').disabled=false;$('mass1').textContent=result.mass1.text();
    $('assumption-copy').textContent=`Actual residual tolerance: ${result.actual_tau.text()}. Declared: ${result.inputs.tau.text()}. ${result.assumption_met?'The residual assumption holds.':'The declared tolerance is too small; this is not a counterexample under the stated assumptions.'}`;
    let verdict,kind;if(!result.assumption_met){verdict='Assumption not met. The entered tolerance does not cover the residual tests.';kind='assumption';}else if(result.stated_bound_exceeds_actual){verdict='The positive stated bound exceeds actual correlation on this case.';kind='exceeds';}else if(!result.positive_original){verdict='The stated sufficient bound is nonpositive here; it makes no positive-correlation promise.';kind='nonpositive';}else{verdict='The positive stated bound holds on this case.';kind='holds';}
    $('verdict').textContent=verdict;$('verdict').dataset.kind=kind;drawRuler(result);
    $('result-values').innerHTML=table(['Quantity','Exact','Decimal'],[['Stated rule, G − 4τL',result.original_bound.text(),decimal(result.original_bound)],['Actual correlation',result.actual_correlation.text(),decimal(result.actual_correlation)],['Direct certificate',result.direct_bound.text(),decimal(result.direct_bound)],['Weaker half bound',result.half_bound.text(),decimal(result.half_bound)]]);
    $('detail-values').innerHTML=table(['Derived quantity','Exact value'],[['Constant coefficient',result.coefficients[0].text()],['c coefficient',result.coefficients[1].text()],['Coefficient norm L',result.norm1.text()],['Actual MA tolerance',result.actual_tau.text()],['Declared tolerance',result.inputs.tau.text()],['Projection gain G',result.gain.text()],['E[h²]',result.square_mean.text()],['Label squared loss',result.label_squared_loss.text()],['Theorem A.1 slack',result.theorem_a1_slack.text()]]);
    const symmetric=result.inputs.projection0.cmp(result.inputs.projection1.neg())===0&&result.inputs.projection1.cmp(R(0))>=0;
    if(symmetric)$('scale').value=String(Math.round(result.inputs.projection1.number()*100));
    $('scale-copy').textContent=symmetric?`Current symmetric a = ${result.inputs.projection1.text()}. Moving the control replaces both q values.`:'Current q is not symmetric. Moving the control replaces both q values with (−a, +a).';
    updateUrl(result);
  }catch(error){result=null;$('input-error').hidden=false;$('input-error').textContent=error.message;$('results').hidden=true;$('export').disabled=true;$('assumption-copy').textContent='Assumptions cannot be checked until every input is valid.';$('mass1').textContent='—';$('scale-copy').textContent='Correct the inputs before comparing the projection.';if(error.field)$(error.field).setAttribute('aria-invalid','true');}
  showProof();
}
function choose(id){const example=id==='canonical'?audit.canonical:audit.examples.find(e=>e.id===id);if(!example)return;selectedId=id;fillInputs(example.inputs);$('selection-copy').textContent=example.selection;proofIndex=0;render();}
function edited(){selectedId='authored';draftInputs=rawInputs();$('selection-copy').textContent='Your edited finite distribution. The full audit remains a separate, frozen source.';render();}
function wholeAudit(){
  const summary=audit.summary;$('audit-copy').innerHTML=`<p>Of ${summary.completed_cases.toLocaleString()} cases, ${summary.positive_original_bound.toLocaleString()} had a positive stated bound. In ${summary.original_positive_bound_violations.toLocaleString()} of those, it exceeded actual correlation. The underlying squared-loss bound and the direct certificate had no violations on this grid.</p>`;
  const groups=Object.entries(summary.by_mass),maximum=Math.max(...groups.map(([,g])=>g.positive_original));let body='';
  groups.forEach(([mass,g],i)=>{const y=40+i*60,bad=440*g.original_violations/maximum,good=440*(g.positive_original-g.original_violations)/maximum;body+=`<text x="12" y="${y+16}" fill="#263b50" font-size="17">Mass A: ${mass}</text><rect x="160" y="${y}" width="${bad}" height="22" fill="#763c4d"/><rect x="${160+bad}" y="${y}" width="${good}" height="22" fill="#8293a5"/><text x="${170+bad+good}" y="${y+16}" fill="#263b50" font-size="16">${g.positive_original}</text>`;});
  body+='<rect x="160" y="228" width="12" height="12" fill="#763c4d"/><text x="180" y="239" fill="#263b50" font-size="15">Exceeds correlation</text><rect x="390" y="228" width="12" height="12" fill="#8293a5"/><text x="410" y="239" fill="#263b50" font-size="15">Holds on this case</text>';$('audit-chart').innerHTML=svg(body,'Positive stated bounds only, split by whether they exceed actual correlation');
  $('audit-table').innerHTML=table(['Point A mass','All cases','Positive stated bounds','Exceeds actual'],groups.map(([mass,g])=>[mass,g.cases,g.positive_original,g.original_violations]));$('csv-hash').textContent=audit.download.raw_sha256;
}
function initializeFromUrl(){
  const query=new URLSearchParams(location.search);const requested=query.get('case')||'canonical';const example=requested==='canonical'?audit.canonical:audit.examples.find(e=>e.id===requested);
  selectedId=example?requested:'authored';fillInputs((example||audit.canonical).inputs);
  const aliases=['m','t0','t1','p0','p1','q0','q1','tau'];aliases.forEach((alias,i)=>{if(query.has(alias))$(keys[i]).value=query.get(alias);});draftInputs=rawInputs();$('selection-copy').textContent=example?example.selection:'Your edited finite distribution, restored from the URL.';
}
async function load(){
  stopProof();evidenceChecked=false;$('open-desk').disabled=true;$('export').disabled=true;
  try{
    let response=await fetch('data/hashes.json',{cache:'no-store'});if(!response.ok)throw Error(`Manifest HTTP ${response.status}`);hashes=await response.json();response=await fetch('data/audit.json',{cache:'no-store'});if(!response.ok)throw Error(`Audit HTTP ${response.status}`);
    const body=await response.arrayBuffer(),digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',body))].map(v=>v.toString(16).padStart(2,'0')).join('');if(digest!==hashes['audit.json'])throw Error('Audit checksum mismatch');audit=JSON.parse(new TextDecoder().decode(body));
    if(audit.summary.completed_cases!==316875||audit.examples.length!==12)throw Error('Incomplete saved audit');
    for(const example of [audit.canonical,...audit.examples]){const computed=calculate(example.inputs);for(const [key,value]of Object.entries(example.expected))if(computed[key].cmp(R(value))!==0)throw Error(`Saved example ${example.id} differs: ${key}`);}
    $('example').innerHTML=[audit.canonical,...audit.examples].map(e=>`<option value="${e.id}">${esc(e.label)}</option>`).join('')+'<option value="authored" disabled>Your edited inputs</option>';
    $('opening-values').innerHTML='<div class="opening-pair"><div><strong>0.1896</strong><span>Permitted stated lower bound</span></div><div><strong>0.1000</strong><span>Actual correlation</span></div></div><p>For the same valid two-point inputs, the direct square-aware certificate is 0.0998.</p>';
    if(!loaded){initializeFromUrl();loaded=true;}else fillInputs(draftInputs);
    evidenceChecked=true;wholeAudit();render();$('load-error').hidden=true;$('open-desk').disabled=false;
  }catch(error){result=null;$('load-error').hidden=false;$('load-error-copy').textContent=`${error.message}. Retry to request a fresh checked copy.`;$('opening-values').textContent='No checked finding is available until the saved evidence loads.';$('desk').hidden=true;}
}
function bind(){
  for(const key of keys)$(key)?.addEventListener('input',edited);
  const actions={
    'open-desk':()=>{opened=true;render();$('desk').focus();},
    reset:()=>choose('canonical'),retry:load,
    theme:()=>{const dark=document.documentElement.dataset.theme!=='dark';document.documentElement.dataset.theme=dark?'dark':'light';$('theme').textContent=dark?'Day view':'Night view';},
    'use-minimum':()=>{try{const computed=calculate(readInputs(true));$('tau').value=computed.actual_tau.text();edited();}catch(error){$('input-error').hidden=false;$('input-error').textContent=error.message;}},
    'previous-step':()=>{stopProof();proofIndex=Math.max(0,proofIndex-1);showProof();},
    'next-step':()=>{stopProof();proofIndex=Math.min(2,proofIndex+1);showProof();},
    'play-proof':()=>{if(proofTimer){stopProof();return;}if(matchMedia('(prefers-reduced-motion: reduce)').matches){proofIndex=0;showProof();$('proof-copy').textContent+=' Use Next for a static step.';return;}proofIndex=0;showProof();$('proof-strip').classList.add('playing');$('play-proof').textContent='Pause conversion';proofTimer=setInterval(()=>{if(proofIndex<2){proofIndex++;showProof();}else stopProof();},1200);},
    'save-note':()=>{noteDraft=$('note').value;try{localStorage.setItem('half-step:project-note',noteDraft);$('note-status').textContent='Saved on this device.';}catch{$('note-status').textContent='Could not save locally. Export your current note instead.';}},
    'clear-note':()=>{undoNote=noteDraft;noteDraft='';$('note').value='';try{localStorage.removeItem('half-step:project-note');}catch{}$('undo-note').disabled=false;$('note-status').textContent='Project note cleared. Undo is available.';},
    'undo-note':()=>{if(undoNote===null)return;noteDraft=undoNote;$('note').value=noteDraft;try{localStorage.setItem('half-step:project-note',noteDraft);}catch{}undoNote=null;$('undo-note').disabled=true;$('note-status').textContent='Previous project note restored.';},
    export:()=>{if(!result||!audit||!evidenceChecked)return;const payload={study:audit.source,audit_sha256:hashes['audit.json'],raw_cohort_sha256:audit.download.raw_sha256,selection:selectedId,exact_calculation:result,note:noteDraft,scope:'Authored finite-distribution calculation. Unmet assumptions are not counterexamples; no population guarantee or author agreement is claimed.'};const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)+'\n'],{type:'application/json'}));link.href=url;link.download=`half-step-${selectedId}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('note-status').textContent='Exported exact inputs, assumptions, values and your project note.';}
  };
  for(const [id,action]of Object.entries(actions))$(id)?.addEventListener('click',action);
  $('note')?.addEventListener('input',()=>{noteDraft=$('note').value;});
  $('example')?.addEventListener('change',()=>choose($('example').value));
  $('scale')?.addEventListener('input',()=>{const a=R(`${$('scale').value}/100`);$('projection0').value=a.neg().text();$('projection1').value=a.text();edited();});
  document.querySelector('.skip')?.addEventListener('click',event=>{event.preventDefault();if(audit&&evidenceChecked){opened=true;render();$('desk').focus();}});
  proofObserver?.disconnect();proofObserver=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stopProof();});proofObserver.observe($('proof-strip'));
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopProof();});
document.addEventListener('study:restore',()=>{stopProof();bind();fillInputs(draftInputs);$('note').value=noteDraft;if(audit){wholeAudit();render();}});
bind();showProof();load();
