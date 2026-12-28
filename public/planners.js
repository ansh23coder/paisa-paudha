const el=id=>document.getElementById(id),hi=document.documentElement.lang==='hi',T=s=>s.split('|')[+hi]||s.split('|')[0],money=x=>'₹'+Math.round(x).toLocaleString('en-IN');
const key=document.body.dataset.tool,years=['Years|वर्ष',15,1,60],rate=['Annual return %|वार्षिक रिटर्न %',9,0,40],balance=['Current balance ₹|वर्तमान राशि ₹',100000],monthly=['Monthly investment ₹|मासिक निवेश ₹',5000];
const configs={
'income-tax':[tax,[['Taxable income ₹|कर योग्य आय ₹',1500000,0,5000000]],['Estimated annual tax|अनुमानित वार्षिक कर','Slab tax|स्लैब के अनुसार कर','Rebate or relief|छूट या राहत','Health and education cess|स्वास्थ्य एवं शिक्षा उपकर']],
'loan-prepayment':[loan,[['Outstanding principal ₹|बकाया मूलधन ₹',2500000,1],['Annual interest %|वार्षिक ब्याज %',8.5,0,50],['Months left|शेष महीने',180,1,600],['Prepayment today ₹|आज का अग्रिम भुगतान ₹',200000]],['Interest saved|ब्याज की बचत','Regular EMI|मासिक किस्त','Months after prepayment|भुगतान के बाद महीने','Remaining interest|शेष ब्याज']],
epf:[epf,[balance,['Employee EPF per month ₹|कर्मचारी का मासिक EPF ₹',2400],['Employer EPF excluding EPS per month ₹|नियोक्ता का मासिक EPF (EPS हटाकर) ₹',1150],['Assumed interest %|अनुमानित ब्याज %',8,0,30],years],['Projected EPF|अनुमानित EPF','Opening balance + deposits|शुरुआती राशि और जमा','Interest earned|अर्जित ब्याज']],
nps:[nps,[balance,monthly,rate,years,['Annuity allocation %|वार्षिकी में हिस्सा %',40,0,100],['Annuity rate %|वार्षिकी दर %',6,0,30]],['Projected NPS corpus|अनुमानित NPS कोष','Lump sum|एकमुश्त राशि','Annuity purchase|वार्षिकी खरीद','Monthly pension estimate|अनुमानित मासिक पेंशन']],
fire:[fire,[['Current monthly spending ₹|आज का मासिक खर्च ₹',35000,1],['Annual inflation %|वार्षिक महँगाई %',6,0,30],years,['Initial withdrawal rate %|पहले वर्ष की निकासी दर %',4,.1,100],balance,monthly,rate],['Retirement target|सेवानिवृत्ति लक्ष्य','Projected savings|अनुमानित बचत','Shortfall|कमी','Total monthly investment needed|आवश्यक कुल मासिक निवेश']],
xirr:[irr,[],['Annualised return|वार्षिक रिटर्न','Net cash flow|शुद्ध नकदी प्रवाह']],
goals:[(t,b)=>[100*b/t,Math.max(0,t-b)],[['Target ₹|लक्ष्य ₹',1000000,1],['Saved so far ₹|अब तक की बचत ₹',200000]],['Goal reached|लक्ष्य की प्रगति','Still needed|शेष राशि']]
};
const [calc,fields,labels]=configs[key],form=el('inputs'),out=el('results');
function input(title,value,min=0,max=1e12,type='number',parent=form){
 const label=document.createElement('label'),i=document.createElement('input');
 label.textContent=T(title);i.type=type;i.value=value;i.required=true;
 if(type==='number')Object.assign(i,{min,max,step:max===600||max===60?'1':'any'});
 label.append(i);parent.append(label);return i
}
const inputs=fields.map(x=>input(...x));
function button(s,fn,parent=form){const b=document.createElement('button');b.textContent=T(s);b.type='button';b.onclick=fn;parent.append(b)}
function flow(d='',v=''){
 const row=document.createElement('div');row.className='flow';form.insertBefore(row,form.querySelector(':scope > button'));
 input('Date|तारीख',d,0,0,'date',row);input('Amount ₹|राशि ₹',v,-1e12,1e12,'number',row);
 button('Remove|हटाएँ',()=>{row.remove();update()},row)
}
if(key==='xirr'){
 flow('2025-01-01',-100000);flow('2025-07-01',-25000);flow('2026-01-01',140000);
 button('＋ Add cash flow|＋ राशि जोड़ें',()=>{flow();update()})
}
function update(){
 out.replaceChildren();
 const bad=[...form.querySelectorAll('input')].find(i=>!i.checkValidity());
 if(bad){out.textContent=bad.parentElement.firstChild.textContent+' · '+bad.validationMessage;return}
 try{
 const a=key==='xirr'?calc([...form.querySelectorAll('.flow')].map(row=>[row.children[0].lastChild.value,+row.children[1].lastChild.value])):calc(...inputs.map(i=>+i.value));
 a.forEach((v,j)=>{
 const item=document.createElement('div'),b=document.createElement('b');
 item.textContent=T(labels[j]);b.textContent=j===0&&['xirr','goals'].includes(key)?v.toFixed(2)+'%':key==='loan-prepayment'&&j===2?v:money(v);
 item.append(b);out.append(item)
 });
 if(key==='goals'){const p=document.createElement('progress');p.max=100;p.value=a[0];out.append(p)}
 }catch{out.textContent=T(key==='xirr'?'Use distinct dates with one sign change after netting by date. Extreme rates are unsupported.|अलग तारीखों पर पहले ऋणात्मक और फिर धनात्मक राशि डालें। अत्यधिक दरें समर्थित नहीं हैं।':'Prepayment cannot exceed principal.|अग्रिम भुगतान मूलधन से अधिक नहीं हो सकता।')}
}
form.oninput=update;update();
if(key==='goals'){
 let goals=[],active=-1;
 const name=input('Goal name|लक्ष्य का नाम',T('My home|मेरा घर'),0,0,'text');name.maxLength=55;
 const box=el('history');
 try{goals=JSON.parse(localStorage.getItem('pp-goals')||'[]')}catch{}
 function save(next){try{localStorage.setItem('pp-goals',JSON.stringify(next));goals=next;render()}catch{alert(T('Storage unavailable|संग्रह उपलब्ध नहीं है'))}}
 function render(){
 box.replaceChildren();
 goals.forEach(({title,t,b},j)=>{
 const row=document.createElement('div');row.className='split';box.append(row);
 button(title+' · '+(100*b/t).toFixed(1)+'%',()=>{active=j;name.value=title;inputs[0].value=t;inputs[1].value=b;update();render()},row);
 if(j===active)row.style.background='var(--soft)';
 button('Delete|हटाएँ',()=>{if(confirm(T('Delete this goal?|लक्ष्य हटाएँ?'))){active=-1;save(goals.filter((_,i)=>i!==j))}},row)
 })
 }
 button('Save / update|सहेजें',()=>{if(!form.reportValidity()||!name.value.trim())return;
 const next=goals.slice();if(active<0)active=next.length;
 next[active]={title:name.value.trim().replaceAll('|',' '),t:+inputs[0].value,b:+inputs[1].value};save(next)});
 button('＋ New goal|＋ नया लक्ष्य',()=>{active=-1;name.value='';inputs[0].value=100000;inputs[1].value=0;render();update();name.focus()});render()
}
