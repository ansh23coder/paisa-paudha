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
 const i=r/1200,m=i?p*i/-Math.expm1(-n*Math.log1p(i)):p/n;
 let b=p-a,total=0,k=0;
 while(k<n&&b>1e-6){total+=b*i;b=b*(1+i)-m;k++}
 return [Math.max(0,m*n-p-total),m,k,total]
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
 for(const [d,v] of rows){const t=Date.parse(d);if(!Number.isFinite(t+v))throw RangeError();dates.set(t,(dates.get(t)||0)+v)}
 const a=[...dates].filter(x=>x[1]).sort((x,y)=>x[0]-y[0]);
 if(a.length<2||a.slice(1).filter((x,i)=>Math.sign(x[1])!==Math.sign(a[i][1])).length!==1)throw RangeError();
 const npv=z=>a.reduce((s,[d,v])=>s+v*Math.exp(-z*(d-a[0][0])/31536000000),0)*Math.sign(a[0][1]);
 let l=-20,h=20;
 if(!(npv(l)<0&&npv(h)>0))throw RangeError();
 for(let i=0;i<100;i++){const m=(l+h)/2;if(npv(m)>0)h=m;else l=m}
 const result=Math.expm1(h)*100;
 if(result<=-99.995)throw RangeError();
 return [result,a.reduce((s,x)=>s+x[1],0)]
}
if(typeof module!=='undefined')module.exports={tax,loan,epf,nps,fire,irr};
