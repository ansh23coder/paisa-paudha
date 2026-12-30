'use strict';
function tax(p){
 if(p<0||p>5000000)throw RangeError();
 p=Math.round(p/10)*10;
 const gross=[0,.05,.1,.15,.2,.25,.3].reduce((s,r,i)=>s+r*Math.min(i===6?Infinity:400000,Math.max(0,p-i*400000)),0);
 const base=Math.min(gross,Math.max(0,p-1200000));
 return [Math.round(base*1.04/10)*10,gross,gross-base,base*.04]
}
function loan(p,r,n,a){
 if(a>p)throw RangeError();
 const m=emi(p,r,n);
 const before=amortize(p,r,n,m),after=amortize(p-a,r,n,m);
 return [Math.max(0,before.interest-after.interest),m,after.count,after.interest]
}
function epf(b,u,v,r,y){
 let s=b;
 for(let j=0;j<y;j++)b+=12*(u+v)+(b+5.5*(u+v))*r/100;
 return [b,s+12*y*(u+v),b-s-12*y*(u+v)]
}
function future(b,m,r,y){
 const i=r/1200;
 return b*(1+i)**(12*y)+m*(i?Math.expm1(12*y*Math.log1p(i))/i:12*y)
}
function nps(b,m,r,y,a,p){
 const c=future(b,m,r,y);
 return [c,c*(1-a/100),c*a/100,c*a*p/120000]
}
function fire(m,i,y,w,b,s,r){
 const t=m*12*(1+i/100)**y*100/w,c=future(b,s,r,y);
 return [t,c,Math.max(0,t-c),Math.max(0,(t-future(b,0,r,y))/future(0,1,r,y))]
}
function irr(rows){
 const dates=new Map();
 for(const [d,v] of rows){const t=Date.parse(d);if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(t+v)||new Date(t).toISOString().slice(0,10)!==d)throw RangeError('xirr');dates.set(t,(dates.get(t)||0)+v)}
 const a=[...dates].filter(x=>x[1]).sort((x,y)=>x[0]-y[0]);
 if(a.length<2||a.slice(1).filter((x,i)=>Math.sign(x[1])!==Math.sign(a[i][1])).length!==1)throw RangeError();
 // Scaling all discounted flows by the same positive factor prevents overflow.
 const npv=z=>{const anchor=z<0?a.at(-1)[0]:a[0][0];return a.reduce((s,[d,v])=>s+v*Math.exp(-z*(d-anchor)/31536000000),0)*Math.sign(a[0][1])};
 let l=-20,h=20;
 if(!(npv(l)<0&&npv(h)>0))throw RangeError();
 for(let i=0;i<100;i++){const m=(l+h)/2;if(npv(m)>0)h=m;else l=m}
 const result=Math.expm1(h)*100;
 if(result<=-99.995)throw RangeError();
 return [result,a.reduce((s,x)=>s+x[1],0)]
}

function emi(p,r,n){const i=r/1200;return i?p*i/-Math.expm1(-n*Math.log1p(i)):p/n}
function amortize(p,r,n,payment=emi(p,r,n)){
 let b=p,interest=0,count=0,rows=[];
 for(let k=1;k<=n&&b>Math.max(1e-8,p*1e-13);k++){
  const cost=b*r/1200,paid=Math.min(b+cost,payment); b=Math.max(0,b+cost-paid); interest+=cost;count++;
  if(k%12===0||k===n||b<=Math.max(1e-8,p*1e-13))rows.push([k,b]);
 }
 return {interest,count,rows};
}
const metric=(label,value,kind='money')=>({label,value,kind});
const chart=(label,rows,stacked=false)=>({label,rows,stacked});
const pair=(label,value)=>({label,value});
function growth(p,r,y,st=0,mode='sip'){
 let b=0,invested=0,rows=[];
 for(let k=1;k<=y;k++){
   if(mode==='lump'){invested=p;b=p*Math.pow(1+r/100,k)}
   else for(let m=0;m<12;m++){const deposit=p*Math.pow(1+st/100,k-1);invested+=deposit;b=(b+deposit)*(1+r/1200)}
   rows.push([k,invested,b]);
 }
 return rows;
}
const result=(metrics,visual=null,table=null)=>({metrics,visual,table});
const growthResult=(rows,extra=[])=>{
 const [,p,b]=rows.at(-1);
 return result([metric('Projected value|अनुमानित मूल्य',b),metric('Total invested|कुल निवेश',p),metric('Growth / interest|वृद्धि / ब्याज',b-p),...extra],
 chart('Value by year|वर्षवार मूल्य',rows.map(([y,p,b])=>({label:String(y),value:b,base:p})),true),
 {headers:['Year|वर्ष','Invested|निवेश','Value|मूल्य'],rows,kinds:['number','money','money']});
};
function annual(p,r,y,deposits=0,contributionYears=y){
 let b=p,invested=p,rows=[];
 for(let k=1;k<=y;k++){const a=k<=contributionYears?deposits:0;invested+=a;b=(b+a)*(1+r/100);rows.push([k,invested,b])}return rows;
}
function calculate(id,v){
 const {p,r,y,n,b,m,a,t,w,inf,st,mode='sip'}=v;
 const breakdown=(label,items)=>chart(label,items.map(([label,value])=>pair(label,value)));
 switch(id){
 case 'index':{const rows=growth(p,r,y,st,mode),out=growthResult(rows,[metric('Value in today’s money|आज के मूल्य में',rows.at(-1)[2]/(1+inf/100)**y)]);out.table.headers.push('Today’s value|आज के मूल्य में');out.table.kinds.push('money');out.table.rows=rows.map(([k,p,b])=>[k,p,b,b/(1+inf/100)**k]);return out}
 case 'compare':{const rates=[...new Set([Math.max(0,r-2),r,r+2])],base=growth(p,r,y,st,mode).at(-1)[2],late=y>5?growth(p,r,y-5,st,mode).at(-1)[2]:null;
  const metrics=[metric('Selected rate projection|चुनी दर का अनुमान',base),metric('Value in today’s money|आज के मूल्य में',base/(1+inf/100)**y),...rates.filter(x=>x!==r).map(x=>metric(x+'% return|'+x+'% रिटर्न',growth(p,x,y,st,mode).at(-1)[2])),...(late===null?[]:[metric('Start after 5 years|5 वर्ष बाद शुरुआत',late),metric('Difference from waiting|देरी से अंतर',base-late)])];
  return result(metrics,breakdown('Scenario values|परिदृश्य मूल्य',rates.map(x=>[x+'%',growth(p,x,y,st,mode).at(-1)[2]]).concat(late===null?[]:[['5-year delay|5 वर्ष की देरी',late]])))}
 case 'goal-sip':{const i=r/1200,k=y*12,annuity=i?Math.expm1(k*Math.log1p(i))/i*(1+i):k,deposit=t/annuity;
  return result([metric('Monthly SIP needed|आवश्यक मासिक SIP',deposit),metric('Total contributions|कुल निवेश',deposit*k),metric('Estimated growth|अनुमानित वृद्धि',t-deposit*k)],breakdown('Target composition|लक्ष्य का विभाजन',[['Contributions|निवेश',deposit*k],['Growth|वृद्धि',Math.max(0,t-deposit*k)]]))}
 case 'inflation':{const z=p*(1+r/100)**y;return result([metric('Future cost|भविष्य की लागत',z),metric('Increase in cost|लागत में वृद्धि',z-p)],breakdown('Cost comparison|लागत तुलना',[['Today|आज',p],['Future|भविष्य',z]]))}
 case 'roi':case 'cagr':{const gain=v.v-p,rate=id==='roi'?(v.v/p-1)*100:(Math.pow(v.v/p,1/y)-1)*100;
  return result([metric(id==='roi'?'Total return|कुल रिटर्न':'Annualised return|वार्षिक रिटर्न',rate,'percent'),metric('Net gain / loss|शुद्ध लाभ / हानि',gain)],breakdown('Investment values|निवेश मूल्य',[['Invested|निवेश',p],['Current value|वर्तमान मूल्य',v.v]]))}
 case 'emi':{const payment=emi(p,r,n),loan=amortize(p,r,n,payment);
  return result([metric('Monthly EMI|मासिक किस्त',payment),metric('Total interest|कुल ब्याज',loan.interest),metric('Total repayment|कुल भुगतान',p+loan.interest)],breakdown('Repayment breakdown|भुगतान विभाजन',[['Principal|मूलधन',p],['Interest|ब्याज',loan.interest]]),{headers:['Month|महीना','Remaining principal|शेष मूलधन'],rows:loan.rows,kinds:['number','money']})}
 case 'fd':return growthResult(Array.from({length:y},(_,k)=>[k+1,p,p*(1+r/400)**(4*(k+1))]));
 case 'rd':{let total=0,rows=[];for(let k=1;k<=n;k++){total+=p*(1+r/400)**(k/3);if(k%12===0||k===n)rows.push([k,p*k,total])}
  return result([metric('Maturity value|परिपक्वता राशि',total),metric('Total deposits|कुल जमा',p*n),metric('Interest|ब्याज',total-p*n)],chart('Balance by month|महीनेवार राशि',rows.map(([k,p,b])=>({label:String(k),value:b,base:p})),true),{headers:['Month|महीना','Deposited|जमा','Value|मूल्य'],rows,kinds:['number','money','money']})}
 case 'swp':{let c=p,withdrawn=0,count=0,rows=[];for(let k=1;k<=y*12;k++){let take=Math.min(c,w);c=(c-take)*(1+r/1200);withdrawn+=take;if(take>0)count++;if(k%12===0)rows.push([k/12,c,withdrawn])}
  return result([metric('Remaining balance|शेष राशि',c),metric('Total withdrawn|कुल निकासी',withdrawn),metric('Months with withdrawals|निकासी के महीने',count,'number')],chart('Remaining savings by year|वर्षवार शेष बचत',rows.map(([k,c])=>pair(String(k),c))),{headers:['Year|वर्ष','Balance|राशि','Withdrawn total|कुल निकासी'],rows,kinds:['number','money','money']})}
 case 'ppf':return growthResult(annual(0,r,y,p));
 case 'sukanya':return growthResult(annual(0,r,21,p,15));
 case 'gst':{const tax=p*r/100;return result([metric('Price including GST|GST सहित मूल्य',p+tax),metric('GST amount|GST राशि',tax)],breakdown('Price breakdown|मूल्य विभाजन',[['Base price|मूल मूल्य',p],['GST',tax]]))}
 case 'emergency-fund':case 'goals':{const target=id==='goals'?t:p*n,saved=id==='goals'?b:v.v,needed=Math.max(0,target-saved),pct=target?100*saved/target:0;
  return result(id==='goals'?[metric('Goal reached|लक्ष्य की प्रगति',pct,'percent'),metric('Still needed|शेष राशि',needed),metric('Saved|बचत',saved)]:[metric('Still needed|शेष राशि',needed),metric('Target|लक्ष्य',target),metric('Already saved|मौजूदा बचत',saved)],breakdown('Savings progress|बचत प्रगति',[['Target|लक्ष्य',target],['Saved|बचत',saved]]))}
 case 'compound-interest':return growthResult(annual(p,r,y));
 case 'stock-average':{if(!(a+v.c>0))throw RangeError('quantity');const total=a*b+v.c*v.d;const visual=breakdown('Purchase prices|खरीद मूल्य',[['First|पहला',b],['Second|दूसरा',v.d],['Average|औसत',total/(a+v.c)]]);visual.kind='price';return result([metric('Average price per unit|प्रति इकाई औसत भाव',total/(a+v.c),'price'),metric('Total cost|कुल लागत',total),metric('Total quantity|कुल मात्रा',a+v.c,'number')],visual)}
 case 'xirr':{const out=irr(v.flows),paid=-v.flows.reduce((s,[d,n])=>s+Math.min(n,0),0),received=v.flows.reduce((s,[d,n])=>s+Math.max(n,0),0);return result([metric('Annualised return|वार्षिक रिटर्न',out[0],'percent'),metric('Net cash flow|शुद्ध नकदी प्रवाह',out[1]),metric('Total invested|कुल निवेश',paid),metric('Total received / final value|कुल प्राप्ति / अंतिम मूल्य',received)],breakdown('Cash flow totals|कुल नकदी प्रवाह',[['Invested|निवेश',paid],['Received|प्राप्ति',received]]))}
 case 'fire':{const out=fire(p,inf,y,w,b,m,r);return result([metric('Retirement target|सेवानिवृत्ति लक्ष्य',out[0]),metric('Projected savings|अनुमानित बचत',out[1]),metric('Shortfall|कमी',out[2]),metric('Total monthly investment needed|आवश्यक कुल मासिक निवेश',out[3])],breakdown('Target vs projected savings|लक्ष्य और अनुमानित बचत',[['Target|लक्ष्य',out[0]],['Projected|अनुमान',out[1]]]))}
 case 'nps':{const out=nps(b,m,r,y,a,p);return result([metric('Projected corpus|अनुमानित कोष',out[0]),metric('Lump sum|एकमुश्त राशि',out[1]),metric('Annuity purchase|वार्षिकी राशि',out[2]),metric('Monthly pension estimate|अनुमानित मासिक पेंशन',out[3])],breakdown('Corpus allocation|कोष विभाजन',[['Lump sum|एकमुश्त',out[1]],['Annuity|वार्षिकी',out[2]]]))}
 case 'epf':{const out=epf(b,v.u,v.v,r,y);return result([metric('Projected EPF|अनुमानित EPF',out[0]),metric('Opening balance + deposits|शुरुआती राशि और जमा',out[1]),metric('Interest earned|अर्जित ब्याज',out[2])],breakdown('EPF balance|EPF राशि',[['Deposits|जमा',out[1]],['Interest|ब्याज',out[2]]]))}
 case 'income-tax':{const out=tax(p);return result([metric('Estimated annual tax|अनुमानित वार्षिक कर',out[0]),metric('Slab tax|स्लैब कर',out[1]),metric('Rebate / relief|छूट / राहत',out[2]),metric('Health and education cess|स्वास्थ्य एवं शिक्षा उपकर',out[3])],breakdown('Tax components|कर विभाजन',[['Slab tax|स्लैब कर',out[1]],['Relief|छूट',out[2]],['Final tax|अंतिम कर',out[0]]]))}
 case 'loan-prepayment':{if(a>p)throw RangeError('prepayment');const out=loan(p,r,n,a);return result([metric('Interest saved|ब्याज बचत',out[0]),metric('Regular EMI|मासिक किस्त',out[1]),metric('Months after prepayment|पूर्व भुगतान के बाद महीने',out[2],'number'),metric('Remaining interest|शेष ब्याज',out[3])],breakdown('Interest comparison|ब्याज तुलना',[['Without prepayment|बिना पूर्व भुगतान',out[0]+out[3]],['After prepayment|पूर्व भुगतान के बाद',out[3]]]))}
 default:throw RangeError('unknown');
 }
}
if(typeof module!=='undefined')module.exports={tax,loan,epf,nps,fire,irr,emi,amortize,growth,calculate};
