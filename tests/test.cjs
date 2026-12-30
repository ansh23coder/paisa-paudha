const {tax,loan,epf,nps,fire,irr}=require('../public/finance.js'),a=require('node:assert/strict');
const near=(x,y)=>a.ok(Math.abs(x-y)<1e-5,x+' vs '+y);
for(const [x,y] of [[0,0],[1200000,0],[1210000,10400],[1500000,109200],[2400000,312000],[5000000,1123200]])near(tax(x)[0],y);
a.throws(()=>tax(5000001));
near(loan(100000,10,120,0)[0],0);near(loan(120000,0,12,60000)[2],6);
near(loan(100000,12,1,100000)[0],1000);a.throws(()=>loan(100,5,12,101));
near(epf(100000,500,500,8,1)[0],120440);near(epf(0,200,300,0,2)[0],12000);
near(nps(40000,5000,0,1,40,6)[3],200);near(nps(40000,5000,0,1,40,6)[1],60000);
near(fire(1000,0,10,4,0,0,0)[3],2500);near(fire(1000,0,10,4,0,2500,0)[2],0);
for(const r of [0,10,-20])near(irr([['2026-01-01',100+r],['2025-01-01',-100]])[0],r);
a.throws(()=>irr([['2025-01-01',10],['2026-01-01',10]]));
a.throws(()=>irr([['2025-01-01',10],['2026-01-01',-50],['2027-01-01',20]]));
console.log('Finance checks passed')
const {calculate,emi,growth,amortize}=require('../public/finance.js');
const vm=require('node:vm'),fs=require('node:fs');
const catalog=vm.runInNewContext(fs.readFileSync(require.resolve('../public/catalog.js'),'utf8')+'\nCATALOG');
const primary=(id,v)=>calculate(id,v).metrics[0].value;
for(const c of catalog.tools){
 const v=Object.fromEntries(c.fields.map(x=>[x.key,x.value]));v.mode='sip';
 if(c.id==='xirr')v.flows=[['2025-01-01',-100],['2026-01-01',110]];
 const out=calculate(c.id,v);
 a.ok(out.metrics.length>0&&out.metrics.every(x=>Number.isFinite(x.value)),c.id);
 a.ok(!out.visual||out.visual.rows.every(x=>Number.isFinite(x.value)&&x.value>=0),c.id+' chart');
}
// Independently calculable examples and edge cases for every calculator.
near(primary('index',{p:5000,r:0,y:10,st:0,inf:0,mode:'sip'}),600000);
near(primary('index',{p:10000,r:10,y:2,st:0,inf:0,mode:'lump'}),12100);
near(primary('index',{p:100,r:0,y:2,st:10,inf:0}),2520);
near(primary('compare',{p:100,r:0,y:10,st:0,inf:0}),12000);
near(primary('goal-sip',{t:12000,y:1,r:0}),1000);
near(primary('inflation',{p:100,r:10,y:2}),121);
near(primary('roi',{p:100,v:75}),-25);
near(primary('emi',{p:1200,r:0,n:12}),100);
near(primary('fd',{p:100,r:4,y:1}),100*1.01**4);
near(primary('rd',{p:100,r:0,n:12}),1200);
const swp=calculate('swp',{p:250,w:100,r:0,y:1});
near(swp.metrics[0].value,0);near(swp.metrics[1].value,250);near(swp.metrics[2].value,3);
near(primary('ppf',{p:1000,r:0,y:15}),15000);
near(primary('sukanya',{p:1000,r:0}),15000);
near(primary('gst',{p:1000,r:18}),1180);
near(primary('cagr',{p:100,v:121,y:2}),10);
near(primary('cagr',{p:100,v:0,y:2}),-100);
near(primary('emergency-fund',{p:1000,n:3,v:5000}),0);
near(primary('compound-interest',{p:100,r:10,y:2}),121);
near(primary('stock-average',{a:10,b:100,c:20,d:115}),110);
a.throws(()=>calculate('stock-average',{a:0,b:100,c:0,d:115}));
near(primary('xirr',{flows:[['2025-01-01',-100],['2026-01-01',110]]}),10);
near(primary('xirr',{flows:[['2025-01-01',-60],['2025-01-01',-40],['2026-01-01',110]]}),10);
a.throws(()=>irr([['2025-02-30',-100],['2026-01-01',110]]));
near(primary('fire',{p:1000,inf:0,y:10,w:4,b:0,m:0,r:0}),300000);
near(primary('nps',{b:40000,m:5000,r:0,y:1,a:40,p:6}),100000);
near(primary('epf',{b:100000,u:500,v:500,r:8,y:1}),120440);
near(primary('income-tax',{p:1200000}),0);
near(primary('loan-prepayment',{p:100000,r:12,n:1,a:100000}),1000);
near(primary('goals',{t:1000,b:1200}),120);
a.ok(amortize(1000000,9,120).rows.at(-1)[1]<1e-6);
console.log('All 23 tool defaults, chart values and arithmetic/edge-case regression checks passed')
