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
