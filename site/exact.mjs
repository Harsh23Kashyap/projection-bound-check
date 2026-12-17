const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b];}return a;};
export class Rational {
  constructor(n,d=1n){n=BigInt(n);d=BigInt(d);if(!d)throw Error('A fraction denominator cannot be zero.');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);this.n=n/g;this.d=d/g;}
  add(b){return new Rational(this.n*b.d+b.n*this.d,this.d*b.d);}
  sub(b){return new Rational(this.n*b.d-b.n*this.d,this.d*b.d);}
  mul(b){return new Rational(this.n*b.n,this.d*b.d);}
  div(b){return new Rational(this.n*b.d,this.d*b.n);}
  neg(){return new Rational(-this.n,this.d);}
  abs(){return new Rational(this.n<0n?-this.n:this.n,this.d);}
  cmp(b){const v=this.n*b.d-b.n*this.d;return v<0n?-1:v>0n?1:0;}
  square(){return this.mul(this);}
  number(){return Number((this.n*1000000000000n)/this.d)/1000000000000;}
  text(){return this.d===1n?String(this.n):`${this.n}/${this.d}`;}
  toJSON(){return this.text();}
}
export const R=value=>{
  if(value instanceof Rational)return value;
  const text=String(value).trim();
  if(/^[+-]?\d{1,64}\/\d{1,64}$/.test(text)){const [n,d]=text.split('/');return new Rational(n,d);}
  if(!/^[+-]?(?:\d{1,6}(?:\.\d{0,6})?|\.\d{1,6})$/.test(text))throw Error('Use a decimal with at most six places, or an integer fraction.');
  const sign=text.startsWith('-')?-1n:1n;const unsigned=text.replace(/^[+-]/,'');const [whole,fraction='']=unsigned.split('.');const denominator=10n**BigInt(fraction.length);return new Rational(sign*(BigInt(whole||'0')*denominator+BigInt(fraction||'0')),denominator);
};
const zero=R(0),one=R(1),two=R(2),four=R(4);
const max=(a,b)=>a.cmp(b)>=0?a:b;
const clip=a=>a.cmp(one)>0?one:a.cmp(one.neg())<0?one.neg():a;
function bounded(v,low,high,label){if(v.cmp(low)<0||v.cmp(high)>0)throw Error(`${label} must be between ${low.text()} and ${high.text()}.`);}
export function calculate(input){
  const m=R(input.mass0),truth=[R(input.truth0),R(input.truth1)],p=[R(input.prediction0),R(input.prediction1)],q=[R(input.projection0),R(input.projection1)],tau=R(input.tau);
  if(m.cmp(zero)<=0||m.cmp(one)>=0)throw Error('Point A must have probability strictly between 0 and 1.');
  truth.forEach(v=>bounded(v,zero,one,'Label probability'));p.forEach(v=>bounded(v,zero,one,'Prediction'));q.forEach(v=>bounded(v,R('-3/2'),R('3/2'),'Projection'));bounded(tau,zero,one,'Declared tolerance');
  const mean=(a,b)=>m.mul(a).add(one.sub(m).mul(b));
  const residual=truth.map((v,i)=>v.sub(p[i]));
  const actualTau=max(mean(...residual).abs(),mean(residual[0].neg(),residual[1]).abs());
  const coefficients=[q[0].add(q[1]).div(two),q[1].sub(q[0]).div(two)];
  const norm=coefficients[0].abs().add(coefficients[1].abs()),h=q.map(clip),r=p.map(v=>two.mul(v).sub(one));
  const gain=mean(...r.map((v,i)=>v.square().sub(v.sub(q[i]).square())));
  const original=gain.sub(four.mul(tau).mul(norm));
  const actual=mean(...truth.map((v,i)=>two.mul(v).sub(one).mul(h[i])));
  const square=mean(...h.map(v=>v.square()));
  const direct=original.add(square).div(two),half=original.div(two);
  const loss=mean(...truth.map((v,i)=>one.sub(two.mul(two.mul(v).sub(one)).mul(h[i])).add(h[i].square())));
  const valid=tau.cmp(actualTau)>=0;
  return {inputs:{mass0:m,truth0:truth[0],truth1:truth[1],prediction0:p[0],prediction1:p[1],projection0:q[0],projection1:q[1],tau},
    mass1:one.sub(m),coefficients,norm1:norm,actual_tau:actualTau,gain,original_bound:original,actual_correlation:actual,square_mean:square,
    direct_bound:direct,half_bound:half,label_squared_loss:loss,theorem_a1_slack:one.sub(original).sub(loss),
    assumption_met:valid,positive_original:original.cmp(zero)>0,stated_bound_exceeds_actual:valid&&original.cmp(zero)>0&&original.cmp(actual)>0};
}
