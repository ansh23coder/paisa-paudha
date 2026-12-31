'use strict';
(()=>{
const $=id=>document.getElementById(id),lang=document.documentElement.lang==='hi'?1:0,T=(s,other)=>lang&&typeof other==='string'?other:(String(s).split('|')[lang]||String(s).split('|')[0]);
const byId=Object.fromEntries(CATALOG.tools.map(c=>[c.id,c])),prefix=lang?'hi-':'';
const urlFor=id=>prefix+id+'.html';
const currency=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
const precise=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:2,maximumFractionDigits:2});
const numeric=new Intl.NumberFormat('en-IN',{maximumFractionDigits:2});
const fmt=(v,k='money')=>k==='percent'?numeric.format(v)+'%':k==='price'?precise.format(v):k==='number'?numeric.format(v):currency.format(v);
const node=(tag,cls,content)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(content!==undefined)x.textContent=content;return x};
const button=(label,fn,cls='secondary')=>{const b=node('button',cls,T(label));b.type='button';b.addEventListener('click',fn);return b};
const get=(k,fallback,session=false)=>{try{return JSON.parse((session?sessionStorage:localStorage).getItem(k))??fallback}catch{return fallback}};
const put=(k,v,session=false)=>{try{(session?sessionStorage:localStorage).setItem(k,JSON.stringify(v));return true}catch{return false}};
const array=x=>Array.isArray(x)?x:[];
const safeObject=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
let drafts=safeObject(get('pp-v23-session',{},true)),activeId=null,cfg=null,state=null,lastResult=null,goalIndex=-1;
let plans=array(get('pp-plans-v23',null)??array(get('pp-plans',[])).filter(p=>Array.isArray(p?.values)&&p.values.length>=5).map(p=>({id:'index',values:Object.fromEntries(['p','y','r','st','inf'].map((k,i)=>[k,p.values[i]])),mode:p.mode,total:p.total})));
let goals=array(get('pp-goals',[])).filter(g=>g&&typeof g.title==='string'&&Number.isFinite(+g.t)&&+g.t>0&&Number.isFinite(+g.b)&&+g.b>=0);
let form,output,status,saveBtn,exportBtn,shareBtn,modeBtns,goalBox;
// Presentation only. Icons inherit the active theme and leave accessible labels intact.
const paths={
 moon:'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
 sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
 saved:'M5 4Q5 3 6 3H18Q19 3 19 4V21L12 16 5 21Z',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 export:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 share:'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
 print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Z',
 search:'M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0M15 15l6 6'
};
function icon(el,key){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const path=document.createElementNS(svg.namespaceURI,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 path.setAttribute('d',paths[key]);svg.append(path);el.prepend(svg);
}
function themeUI(){
 $('theme').replaceChildren();icon($('theme'),document.documentElement.dataset.theme==='dark'?'sun':'moon');
 document.querySelector('meta[name="theme-color"]').content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
}
themeUI();icon($('saved'),'saved');icon(document.querySelector('.search-label'),'search');
function defaults(id){
 const ans=Object.fromEntries(byId[id].fields.map(f=>[f.key,String(f.value)]));
 ans.mode='sip';
 if(id==='xirr')ans.flows=[['2025-01-01','-100000'],['2025-07-01','-25000'],['2026-01-01','140000']];
 if(id==='goals')ans.name=T('My goal|मेरा लक्ष्य');
 return ans;
}
function sanitize(id,incoming){
 const out=defaults(id),raw=safeObject(incoming);
 for(const f of byId[id].fields){if(typeof raw[f.key]==='string'||typeof raw[f.key]==='number')out[f.key]=String(raw[f.key]).slice(0,40)}
 if(['sip','lump'].includes(raw.mode))out.mode=raw.mode;
 if(id==='xirr'&&Array.isArray(raw.flows))out.flows=raw.flows.slice(0,100).filter(row=>Array.isArray(row)&&row.length===2).map(row=>[String(row[0]).slice(0,10),String(row[1]).slice(0,40)]);
 if(id==='goals'&&typeof raw.name==='string')out.name=raw.name.slice(0,55);
 return out;
}
function persistDraft(){if(activeId&&state){drafts[activeId]=state;put('pp-v23-session',drafts,true)}}
function fromHash(id){
 const h=location.hash.slice(1);if(!h)return null;
 const old=h.match(/^p(\d+)-y(\d+)-r(\d+)-(sip|lump)$/);
 if(id==='index'&&old)return {p:old[1],y:old[2],r:+old[3]/10,mode:old[4]};
 const params=new URLSearchParams(h);if(!params.has('mode')&&!params.has('flow')&&!byId[id].fields.some(f=>params.has(f.key)))return null;
 const data=Object.fromEntries(params);if(params.has('flow')){try{data.flows=JSON.parse(params.get('flow'))}catch{}}
 return data;
}
function identify(){const path=decodeURIComponent(location.pathname.split('/').pop()||'index.html').replace(/^hi-/,'').replace(/\.html$/,'');return byId[path]?path:'index'}
function navigate(id,replace=false){
 if(!byId[id])return;
 persistDraft();
 try{history[replace?'replaceState':'pushState']({id},'',urlFor(id))}catch{location.href=urlFor(id);return}
 open(id);
 if(innerWidth<900){$('directory-toggle').setAttribute('aria-expanded','false');$('directory-content').hidden=true}
 window.scrollTo({top:0,behavior:'instant'});$('workspace').focus({preventScroll:true});
}
function applyMeta(){
 document.title=cfg.title[lang]+' | Paisa Paudha';document.body.dataset.tool=activeId;
 document.querySelector('meta[name="description"]').content=cfg.desc[lang];
 document.querySelector('link[hreflang="en"]').href=activeId+'.html';
 document.querySelector('link[hreflang="hi"]').href='hi-'+activeId+'.html';
 $('language').href=(lang?'':'hi-')+activeId+'.html'+location.hash;
 document.querySelectorAll('[data-tool]').forEach(a=>{if(a.dataset.tool===activeId)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
}
function open(id,override){
 activeId=id;cfg=byId[id];goalIndex=-1;
 state=sanitize(id,override??fromHash(id)??drafts[id]??defaults(id));applyMeta();render();persistDraft();
}
function buildInput(f){
 const wrap=node('div','field'),label=node('label','',f.label[lang]);label.htmlFor='field-'+f.key;
 const shell=node('div','input-shell'),inp=node('input');
 inp.id='field-'+f.key;inp.type='number';inp.inputMode=f.step===1?'numeric':'decimal';inp.required=true;
 inp.min=f.min;inp.max=f.max;inp.step=f.step;inp.value=state[f.key];
 shell.append(inp);if(f.unit)shell.append(node('span',f.unit==='₹'?'unit currency':'unit',f.unit));
 wrap.append(label,shell);
 if(['index','compare'].includes(activeId)&&['p','y','r'].includes(f.key)){
  const slider=node('input');slider.type='range';slider.min=f.min;slider.max=f.key==='p'?Math.max(100000,Number(state.p)||0):f.max;slider.step=f.key==='p'?'100':f.key==='r'?'0.5':'1';slider.value=inp.value;slider.setAttribute('aria-label',f.label[lang]);
  const paint=()=>slider.style.setProperty('--position',100*(slider.value-slider.min)/(slider.max-slider.min)+'%');
  paint();
  slider.oninput=()=>{inp.value=slider.value;inp.dispatchEvent(new Event('input',{bubbles:true}))};
  inp.addEventListener('input',()=>{if(f.key==='p')slider.max=Math.max(100000,Number(inp.value)||0);slider.value=inp.value;paint()});
  wrap.append(slider);
  if(f.key==='p'){const quick=node('div','quick-amounts');for(const amount of [1000,5000,10000,25000])quick.append(button(fmt(amount),()=>{inp.value=String(amount);inp.dispatchEvent(new Event('input',{bubbles:true}))}));wrap.append(quick)}
 }
 inp.addEventListener('input',()=>{state[f.key]=inp.value;update()});
 if(f.key==='st')wrap.hidden=state.mode==='lump';
 return wrap;
}
function render(){
 const view=$('view');view.replaceChildren();
 view.append(node('p','eyebrow',CATALOG.groups[cfg.group][lang]),node('h1','',cfg.title[lang]),node('p','intro',cfg.desc[lang]));
 const grid=node('div','calculator-grid'),left=node('section','card inputs-card'),right=node('section','card result-card');
 const head=node('div','section-head');head.append(node('h2','',T('Your inputs|आपके इनपुट')),button('Reset|रीसेट',()=>{state=defaults(activeId);goalIndex=-1;render();persistDraft()}));icon(head.lastChild,'reset');left.append(head);
 form=node('form','calculator-form');form.noValidate=true;form.onsubmit=e=>e.preventDefault();
 modeBtns=[];
 if(['index','compare'].includes(activeId)){
  const mode=node('div','segmented');
  for(const [key,label] of [['sip','Monthly SIP|मासिक SIP'],['lump','Lump sum|एकमुश्त']]){
   const btn=button(label,()=>{state.mode=key;render();persistDraft()});btn.setAttribute('aria-pressed',String(state.mode===key));mode.append(btn);modeBtns.push(btn)
  }form.append(mode);
 }
 if(activeId==='goals'){
  const label=node('label','',''+T('Goal name|लक्ष्य का नाम'));label.htmlFor='goal-name';const inp=node('input');inp.id='goal-name';inp.type='text';inp.maxLength=55;inp.value=state.name;inp.oninput=()=>{state.name=inp.value;persistDraft()};form.append(label,inp)
 }
 if(activeId==='xirr'){const hint=node('p','hint',T('Negative = invested. Positive = withdrawn or final market value.','निवेश ऋणात्मक। निकासी या अंतिम मूल्य धनात्मक।'));form.append(hint);
  state.flows.forEach((row,i)=>{const line=node('div','flow');const d=node('input');d.type='date';d.required=true;d.value=row[0];d.setAttribute('aria-label',T('Date|तारीख')+' '+(i+1));const v=node('input');v.type='number';v.required=true;v.min=-1e12;v.max=1e12;v.step='any';v.value=row[1];v.setAttribute('aria-label',T('Amount ₹|राशि ₹')+' '+(i+1));d.oninput=()=>{row[0]=d.value;update()};v.oninput=()=>{row[1]=v.value;update()};const dl=node('label','',T('Date|तारीख'));dl.append(d);const vl=node('label','',T('Amount ₹|राशि ₹'));vl.append(v);line.append(dl,vl,button('Remove|हटाएँ',()=>{state.flows.splice(i,1);render()}));form.append(line)});
  const add=button('+ Add cash flow|+ नकदी जोड़ें',()=>{state.flows.push(['','']);render()});add.disabled=state.flows.length>=100;form.append(add);
 }
 for(const f of cfg.fields)form.append(buildInput(f));
 if(activeId==='goals'){const actions=node('div','actions');actions.append(button('Save / update goal|लक्ष्य सहेजें',saveGoal,'primary'),button('+ New goal|+ नया लक्ष्य',()=>{goalIndex=-1;state=defaults('goals');state.name='';state.b='0';render();$('goal-name').focus()}));form.append(actions);goalBox=node('div','goal-list');left.append(form,goalBox);renderGoals()}else left.append(form);
 const error=node('p','error');error.id='error';error.setAttribute('role','alert');left.append(error);
 const rh=node('div','section-head');rh.append(node('h2','',T('Your results|आपके परिणाम')));if(activeId!=='goals'){saveBtn=button('Save plan|योजना सहेजें',savePlan,'primary');icon(saveBtn,'saved');rh.append(saveBtn)}else saveBtn=null;right.append(rh);
 output=node('div','result-body');output.id='results';output.setAttribute('aria-live','polite');right.append(output);
 const actions=node('div','actions');exportBtn=button('Export CSV|CSV लें',exportCsv);shareBtn=button('Share link|लिंक साझा करें',share);actions.append(exportBtn,shareBtn,button('Print / PDF|प्रिंट / PDF',()=>window.print()));icon(exportBtn,'export');icon(shareBtn,'share');icon(actions.lastChild,'print');right.append(actions);
 status=node('p','status');status.setAttribute('role','status');right.append(status);
 grid.append(left,right);view.append(grid);
 const note=node('section','model-note');note.append(node('h2','',T('Calculation assumptions|गणना की मान्यताएँ')),node('p','',cfg.note[lang]),node('p','',T('Estimates only. Actual returns and obligations may differ.','केवल अनुमान। वास्तविक रिटर्न और देनदारी अलग हो सकते हैं।')));
 if(activeId==='income-tax'){const link=node('a','',''+T('Official tax-year reference|आधिकारिक कर वर्ष संदर्भ'));link.href='https://www.incometaxindia.gov.in/documents/20117/15766092/FAQs-Budget-2026.pdf';link.target='_blank';link.rel='noopener';note.append(link)}
 view.append(note);
 if(activeId==='index'){
  const faq=node('section','faq model-note');faq.append(node('h2','',T('Common questions|सामान्य प्रश्न')));
  for(const [q,answer] of [
   ['What is a SIP?|SIP क्या है?','Regular fixed investments, often monthly, into a fund.|नियमित निश्चित निवेश, अक्सर मासिक रूप से किसी फंड में।'],
   ['SIP or lump sum?|SIP या एकमुश्त?','SIP spreads purchases over time; lump sum invests available money at once. Neither guarantees higher returns.|SIP समय के साथ निवेश करता है; एकमुश्त में उपलब्ध राशि एक बार निवेश होती है। बेहतर रिटर्न की गारंटी नहीं।'],
   ['What return should I use?|कौन सी रिटर्न दर मानें?','Future returns are uncertain. Try several assumptions using Compare.|भविष्य के रिटर्न अनिश्चित हैं। तुलना में कई दरें आज़माएँ।'],
   ['Can I stop a SIP?|क्या SIP रोक सकते हैं?','Generally yes, but check fund terms, lock-ins and exit charges.|आमतौर पर हाँ, लेकिन फंड की शर्तें, लॉक-इन और निकासी शुल्क जाँचें।']
  ]){const d=node('details');d.append(node('summary','',T(q)),node('p','',T(answer)));faq.append(d)}
  view.append(faq)
 }
 update();
}
function validate(){
 for(const f of cfg.fields){if(f.key==='st'&&state.mode==='lump')continue;const i=$('field-'+f.key);if(!i.checkValidity())throw Error(f.label[lang]+': '+T('enter a valid number between|मान्य संख्या भरें:')+' '+f.min+' – '+f.max+(f.step!== 'any'?T(' (required increment: | (आवश्यक अंतर: ')+f.step+')':''))}
 const values=Object.fromEntries(cfg.fields.map(f=>[f.key,+state[f.key]]));values.mode=state.mode;if(state.mode==='lump')values.st=0;
 if(activeId==='xirr'){if(state.flows.length<2||[...form.querySelectorAll('input')].some(i=>!i.checkValidity()))throw Error(T('Enter at least two complete, valid cash flows.','कम से कम दो मान्य नकदी प्रवाह भरें।'));values.flows=state.flows.map(([d,v])=>[d,+v])}
 return values;
}
function update(){
 persistDraft();lastResult=null;output.replaceChildren();$('error').textContent='';status.textContent=''; // status exists before initial update
 try{const res=calculate(activeId,validate());if(res.metrics.some(x=>!Number.isFinite(x.value)))throw Error(T('Result is outside the supported range.','परिणाम समर्थित सीमा से बाहर है।'));lastResult=res;renderResult(res)}
 catch(e){const messages={prepayment:'Prepayment cannot exceed principal.|अग्रिम भुगतान मूलधन से अधिक नहीं हो सकता।',quantity:'Total quantity must be greater than zero.|कुल मात्रा शून्य से अधिक होनी चाहिए।',xirr:'Use valid, distinct cash-flow dates and one sign change.|मान्य अलग तारीखें और केवल एक चिह्न परिवर्तन रखें।'};$('error').textContent=e instanceof RangeError?(T(messages[e.message]|| (activeId==='xirr'?messages.xirr:'Check the input values.|इनपुट जाँचें।'))):e.message;output.append(node('p','empty',T('Adjust the inputs to see a valid result.','मान्य परिणाम के लिए इनपुट ठीक करें।')))}
 for(const b of [saveBtn,exportBtn,shareBtn])if(b)b.disabled=!lastResult;
}
function renderResult(res){
 const main=res.metrics[0];const hero=node('div','primary-result');hero.append(node('span','metric-label',T(main.label)),node('strong','value',fmt(main.value,main.kind)));hero.style.setProperty('--digits',fmt(main.value,main.kind).length);output.append(hero);
 const list=node('div','metrics');for(const x of res.metrics.slice(1)){const item=node('div','metric');item.append(node('span','metric-label',T(x.label)),node('strong','',fmt(x.value,x.kind)));list.append(item)}output.append(list);
 if(res.visual)renderChart(res.visual);
 if(res.table){const details=node('details','table-details'),summary=node('summary','',T('Detailed table|विस्तृत तालिका')),scroll=node('div','table-scroll'),table=node('table');const thead=node('thead'),tr=node('tr');for(const h of res.table.headers){const th=node('th','',T(h));th.scope='col';tr.append(th)}thead.append(tr);table.append(thead);const tbody=node('tbody');for(const row of res.table.rows){const tr=node('tr');row.forEach((x,i)=>tr.append(node('td','',fmt(x,res.table.kinds[i]))));tbody.append(tr)}table.append(tbody);scroll.append(table);details.append(summary,scroll);output.append(details)}
}
function renderChart(v){
 const sec=node('section','visual');sec.append(node('h3','',T(v.label)));
 const max=Math.max(0,...v.rows.map(x=>x.value))||1;
 if(v.stacked||activeId==='swp'||v.rows.length>8){
  sec.classList.toggle('stacked',!!v.stacked);
  if(v.stacked){const legend=node('div','legend');legend.append(node('span','base-key',T('Deposits|जमा')),node('span','gain-key',T('Growth|वृद्धि')));sec.append(legend)}
  const chart=node('div','column-chart'),plot=node('div','plot'),tip=node('p','chart-tip',T('Select a bar to view its value.','मूल्य देखने के लिए बार चुनें।'));plot.setAttribute('aria-label',T(v.label));
  const period=activeId==='rd'?T('Month|माह'):T('Year|वर्ष');
  chart.style.setProperty('--count',v.rows.length);
  for(const row of v.rows){
   const label=period+' '+T(row.label)+': '+fmt(row.value)+(v.stacked?' · '+T('Deposits|जमा')+' '+fmt(row.base)+' · '+T('Growth|वृद्धि')+' '+fmt(row.value-row.base):'');
   const show=()=>{tip.textContent=label};
   const b=button('',show,'column');b.onfocus=show;b.onmouseenter=show;b.setAttribute('aria-label',label);b.title=label;
   const total=Math.max(0,row.value),base=v.stacked?Math.min(total,Math.max(0,row.base)):total;const bottom=node('span','bar-base'),top=node('span','bar-gain');bottom.style.height=(base/max*100)+'%';top.style.height=((total-base)/max*100)+'%';b.append(bottom,top);plot.append(b)}
  const axis=node('div','axis');
  const middle=Math.floor((v.rows.length-1)/2);
  const ticks=v.rows.length===1?[0]:v.rows.length<5?[0,v.rows.length-1]:[0,middle,v.rows.length-1];
  for(const index of ticks){
   const tick=node('span','',T(v.rows[index].label));
   tick.style.gridColumn=String(index+1);axis.append(tick);
  }
  const scale=node('div','scale');
  const compact=new Intl.NumberFormat('en-IN',{notation:'compact',maximumFractionDigits:1});
  for(const fraction of [1,.5,0])scale.append(node('span','','₹'+compact.format(fraction*max)));
  if(max===1&&v.rows.every(row=>!row.value))scale.hidden=true;
  chart.append(scale,plot,axis,tip);sec.append(chart)
 }else{
  for(const row of v.rows){const line=node('div','bar-row'),label=node('div','bar-label');label.append(node('span','',T(row.label)),node('strong','',fmt(row.value,v.kind||'money')));const track=node('div','bar-track'),fill=node('div','bar-fill');fill.style.width=Math.max(0,row.value/max*100)+'%';track.append(fill);line.append(label,track);sec.append(line)}
 }
 output.append(sec);
}
function saveGoal(){
 if(!lastResult||!state.name.trim()){status.textContent=T('Enter a goal name and valid amounts.','लक्ष्य का नाम और मान्य राशि भरें।');return}
 const next=goals.slice(),record={title:state.name.trim(),t:+state.t,b:+state.b};const index=goalIndex<0?next.length:goalIndex;next[index]=record;
 if(put('pp-goals',next)){goals=next;goalIndex=index;renderGoals();status.textContent=T('Goal saved.','लक्ष्य सहेजा गया।')}else status.textContent=T('Storage unavailable.','संग्रह उपलब्ध नहीं है।');
}
function renderGoals(){
 goalBox.replaceChildren();if(!goals.length)return;goalBox.append(node('h3','',T('Saved goals|सहेजे लक्ष्य')));
 goals.forEach((g,i)=>{const row=node('div','saved-row');const name=button(g.title+' · '+numeric.format(100*g.b/g.t)+'%',()=>{state=sanitize('goals',{name:g.title,t:g.t,b:g.b});render();goalIndex=i;renderGoals()});name.textContent=g.title+' · '+numeric.format(100*g.b/g.t)+'%';name.className='goal-open';name.setAttribute('aria-pressed',String(i===goalIndex));const del=button('Delete|हटाएँ',()=>{if(!confirm(T('Delete this goal?|यह लक्ष्य हटाएँ?')))return;const next=goals.filter((_,j)=>i!==j);if(put('pp-goals',next)){goals=next;if(goalIndex===i)goalIndex=-1;else if(goalIndex>i)goalIndex--;renderGoals()}else status.textContent=T('Storage unavailable.','संग्रह उपलब्ध नहीं है।')});row.append(name,del);goalBox.append(row)})
}
function savePlan(){
 if(!lastResult)return;
 const next=[{id:activeId,values:JSON.parse(JSON.stringify(state)),mode:state.mode,total:fmt(lastResult.metrics[0].value,lastResult.metrics[0].kind)},...plans].slice(0,200);
 if(put('pp-plans-v23',next)){plans=next;status.textContent=T('Plan saved to this device.','योजना इस डिवाइस पर सहेजी गई।')}else status.textContent=T('Storage unavailable.','संग्रह उपलब्ध नहीं है।')
}
function renderLibrary(){
 const list=$('saved-list');list.replaceChildren();if(!plans.length)list.append(node('p','',T('Save a valid calculation to see it here.','यहाँ देखने के लिए गणना सहेजें।')));
 plans.forEach((plan,i)=>{if(!byId[plan?.id])return;const row=node('div','saved-row');row.append(button(byId[plan.id].title[lang]+' · '+String(plan.total||''),()=>{const values={...safeObject(plan.values),mode:plan.mode||plan.values?.mode};$('library').close();navigate(plan.id);open(plan.id,values)},'goal-open'),button('Remove|हटाएँ',()=>{const next=plans.filter((_,j)=>j!==i);if(put('pp-plans-v23',next)){plans=next;renderLibrary()}}));list.append(row)})
}
function exportCsv(){
 if(!lastResult)return;
 const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
 const lines=[['Paisa Paudha',cfg.title[lang]],['Input','Value'],...(['index','compare'].includes(activeId)?[['Mode',state.mode]]:[]),...cfg.fields.filter(f=>!(f.key==='st'&&state.mode==='lump')).map(f=>[f.label[lang],state[f.key]]),...(activeId==='xirr'?[['Date','Amount INR'],...state.flows]:[]),['Metric','Value','Unit'],...lastResult.metrics.map(x=>[T(x.label),x.value,x.kind]),...(lastResult.table?[lastResult.table.headers.map(T),...lastResult.table.rows]:[]),['Assumptions',cfg.note[lang]]];
 const blob=new Blob(['\uFEFF'+lines.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=node('a');a.href=url;a.download='paisa-paudha-'+activeId+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
async function share(){
 if(!lastResult)return;if(location.protocol==='file:'){status.textContent=T('Run the local server or deploy the site to share a web link.','वेब लिंक के लिए स्थानीय सर्वर चलाएँ या साइट प्रकाशित करें।');return}
 if(!confirm(T('The link contains calculation inputs. Share only with someone you trust. Continue?','लिंक में गणना के इनपुट हैं। केवल विश्वसनीय व्यक्ति से साझा करें। जारी रखें?')))return;
 const params=new URLSearchParams();for(const f of cfg.fields)params.set(f.key,state[f.key]);if(['index','compare'].includes(activeId))params.set('mode',state.mode);if(activeId==='xirr')params.set('flow',JSON.stringify(state.flows));
 const url=new URL(urlFor(activeId),location.href);url.hash=params.toString();
 try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(url.href);status.textContent=T('Link copied.','लिंक कॉपी हुआ।')}else prompt(T('Copy this link:|यह लिंक कॉपी करें:'),url.href)}catch{prompt(T('Copy this link:|यह लिंक कॉपी करें:'),url.href)}
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-tool]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();navigate(a.dataset.tool)
});
window.addEventListener('popstate',()=>{persistDraft();open(identify())});
$('language').addEventListener('click',persistDraft);
$('saved').onclick=()=>{renderLibrary();$('library').showModal()};$('close-library').onclick=()=>$('library').close();
$('theme').onclick=()=>{const root=document.documentElement;root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';themeUI();try{localStorage.setItem('theme',root.dataset.theme)}catch{}};
$('search').oninput=()=>{const q=$('search').value.trim().toLowerCase();let count=0;for(const sec of $('links').querySelectorAll('section')){let visible=0;for(const a of sec.querySelectorAll('a')){const c=byId[a.dataset.tool],matches=[...c.title,...c.desc,c.id,...CATALOG.groups[c.group]].join(' ').toLowerCase().includes(q);a.hidden=!matches;if(matches)visible++}sec.hidden=!visible;count+=visible}$('no-match').hidden=!!count};
$('directory-toggle').onclick=()=>{const expanded=$('directory-toggle').getAttribute('aria-expanded')==='true';$('directory-toggle').setAttribute('aria-expanded',String(!expanded));$('directory-content').hidden=expanded};
const narrow=matchMedia('(max-width: 899px)');
function responsiveDirectory(){const expanded=!narrow.matches;$('directory-toggle').setAttribute('aria-expanded',String(expanded));$('directory-content').hidden=!expanded}
responsiveDirectory();narrow.addEventListener('change',responsiveDirectory);
let installEvent;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;$('install').hidden=false});$('install').onclick=async()=>{if(installEvent){await installEvent.prompt();installEvent=null;$('install').hidden=true}};
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
let printOpen=[];
window.addEventListener('beforeprint',()=>{printOpen=[...document.querySelectorAll('.table-details:not([open])')];printOpen.forEach(d=>d.open=true)});
window.addEventListener('afterprint',()=>{printOpen.forEach(d=>d.open=false);printOpen=[]});
const legacy=location.hash.slice(1);
if(identify()==='index'&&['goal','compare','tools'].includes(legacy)){
 if(legacy==='tools'){open('index');$('directory-content').hidden=false;$('directory-toggle').setAttribute('aria-expanded','true');$('search').focus()}else navigate(legacy==='goal'?'goal-sip':'compare',true);
}else open(identify());
})();
