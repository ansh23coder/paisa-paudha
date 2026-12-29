from pathlib import Path
import json,re
source=Path(__file__).resolve().parent
base=source.parent/'public'
pages=[
('xirr','XIRR calculator','XIRR कैलकुलेटर','Measure annualised returns on investments made on different dates.','अलग तारीखों के निवेश का वार्षिक रिटर्न जानें।','Enter investments as negatives and withdrawals or final market value as positives. Uses actual days / 365. Only one change of sign is supported.','निवेश ऋणात्मक और निकासी या अंतिम मूल्य धनात्मक रखें। वास्तविक दिन / 365 का उपयोग होता है। केवल एक बार चिह्न बदलें।'),
('fire','FIRE calculator','जल्दी सेवानिवृत्ति','Estimate the savings needed for financial independence.','आर्थिक स्वतंत्रता के लिए आवश्यक बचत का अनुमान लगाएँ।','Inflation-adjusted annual spending divided by the first-year withdrawal rate. Month-end deposits, monthly compounding. A withdrawal rate is an assumption, not a guarantee.','महँगाई के बाद सालाना खर्च को निकासी दर से भाग दिया जाता है। महीने के अंत में निवेश और मासिक चक्रवृद्धि। निकासी दर केवल अनुमान है।'),
('nps','NPS pension calculator','NPS पेंशन कैलकुलेटर','Explore retirement savings, lump sum and monthly pension.','सेवानिवृत्ति कोष, एकमुश्त राशि और पेंशन का अनुमान लगाएँ।','Month-end deposits with monthly compounding. Pension equals annuity purchase × annual payout rate ÷ 12. Check exit eligibility, permitted allocation and actual insurer quotes.','हर महीने के अंत में निवेश और मासिक चक्रवृद्धि। पेंशन = वार्षिकी राशि × सालाना दर ÷ 12। पात्रता, निकासी नियम और बीमाकर्ता की दर जाँचें।'),
('epf','EPF calculator','EPF कैलकुलेटर','Project your provident fund using passbook contributions.','पासबुक की जमा राशि से भविष्य निधि का अनुमान लगाएँ।','Start at the financial year opening. Enter only EPF credits. Each monthly credit earns interest from next month, credited annually. Constant deposits and rate, no withdrawals.','वित्त वर्ष की शुरुआत से गणना करें। केवल EPF जमा भरें। अगले महीने से ब्याज मिलता है और सालाना जुड़ता है। स्थिर जमा और दर, कोई निकासी नहीं।'),
('income-tax','Income tax calculator','आयकर कैलकुलेटर','India · Tax year 2026–27 · New regime · Resident individuals','भारत · कर वर्ष 2026–27 · नई व्यवस्था · निवासी व्यक्ति','Enter taxable income after deductions, up to ₹50 lakh. Ordinary slab income only. Includes rebate, marginal relief near ₹12 lakh and 4% cess. Excludes special-rate gains, other credits and TDS. Estimate before tax already paid.','कटौतियों के बाद ₹50 लाख तक की कर योग्य आय भरें। केवल सामान्य स्लैब आय। ₹12 लाख के पास छूट और सीमांत राहत तथा 4% उपकर शामिल हैं। विशेष दर वाले लाभ, अन्य क्रेडिट और TDS शामिल नहीं हैं।'),
('loan-prepayment','Loan prepayment calculator','ऋण पूर्व भुगतान','See interest savings and remaining months with the same EMI.','समान किस्त के साथ ब्याज बचत और शेष महीने जानें।','One immediate principal payment before the next interest period. Fixed rate, monthly reducing balance, smaller final instalment if needed. Fees excluded.','अगली ब्याज अवधि से पहले एक बार मूलधन घटता है। स्थिर दर और मासिक घटती शेष राशि। अंतिम किस्त छोटी हो सकती है। शुल्क शामिल नहीं।'),
('goals','Goal tracker','लक्ष्य की प्रगति','Track multiple savings goals on this device.','इस डिवाइस पर कई बचत लक्ष्यों की प्रगति देखें।','Select a saved goal to update the balance manually. Clearing browser data removes goals. No account connection.','सहेजा लक्ष्य चुनें और बचत बदलें। ब्राउज़र डेटा मिटाने से लक्ष्य हटेंगे। बैंक खाते से कोई कनेक्शन नहीं।')]
home=(source/'redesign/index.html').read_text().replace('<base href="../../public/">','')
logo=home.split('<header>')[1].split('</b>')[0]+'</b>'
for i in [0,1]:
 pre=['','hi-'][i];other=['hi-',''][i];lang=['en','hi'][i];swap=['हिन्दी','English'][i]
 nav='<section class="sec"><h2>'+['Planning tools','योजना के साधन'][i]+'</h2><div class="directory">'+''.join(f'<a href="{pre}{p[0]}.html">{p[1+i]} ↗</a>' for p in pages)+'</div></section>'
 for p in pages:
  k=p[0];title=p[1+i];desc=p[3+i];note=p[5+i]
  (base/f'{pre}{k}.html').write_text(f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{title} | Paisa Paudha</title><meta name="description" content="{desc} {note}"><link rel="alternate" hreflang="hi" href="hi-{k}.html"><link rel="alternate" hreflang="en" href="{k}.html"><link rel="stylesheet" href="style.css"></head>
<body data-tool="{k}"><div class="wrap"><header><a href="{pre}index.html">{logo}</a><a href="{other}{k}.html">{swap}</a></header>
<div class="hero"><div><h1>{title}</h1><p id="intro">{desc}</p></div></div>
<main class="grid"><form id="inputs" class="card" onsubmit="return false"></form><section class="card"><div id="results" aria-live="polite"></div><p>{note}</p><div id="history"></div><button onclick="window.print()">{['Print / PDF','प्रिंट / PDF'][i]}</button></section></main>
{nav}<footer>{['Illustrative estimates only. Verify assumptions before making decisions.','केवल अनुमान। निर्णय से पहले मान्यताओं की जाँच करें।'][i]}</footer></div>
<script>try{{document.documentElement.dataset.theme=localStorage.getItem('theme')||'light'}}catch{{}}</script><script src="finance.js"></script><script src="planners.js"></script></body></html>''')
 h=home.replace('<span><button id="install"',f'<span><a href="{other}index.html">{swap}</a><button id="install"').replace('<section class="sec"><h2>More',nav+'<section class="sec"><h2>More').replace('id="needText"></p>',f'id="needText"></p><a href="{pre}goals.html">{pages[-1][1+i]} ↗</a>').replace('id="tools" hidden>','id="tools" hidden><a href="#directory">'+['See new planning tools ↓','नए साधन देखें ↓'][i]+'</a>').replace('class="directory"','id="directory" class="directory"').replace('p*i*(1+i)**n/((1+i)**n-1)','p*i/-Math.expm1(-n*Math.log1p(i))').replace('((1+i)**n-1)','Math.expm1(n*Math.log1p(i))').replace('if(!input.max)','if(!input.max)').replace('name.includes(\'Yearly deposit\')?150000:',"name.includes('Yearly deposit')?150000:").replace("min:name.includes('15 or more')?15:","min:name.includes('15 or more')?15:name.includes('Yearly deposit')?250:").replace("15:name.includes('Yearly deposit')?250:","15:name.includes('Yearly deposit')?(cs.selectedIndex===6?500:250):").replace("if(Y>5)","if(view!=='compare')return; if(Y>5)").replace('Stock average price','Stock average price')
 if i:
  h=h.replace('lang="en"','lang="hi"').replace('<option>${k}</option>','<option value="${k}">${k}</option>').replace('</body>','<script src="hindi.js"></script></body>').replace('Investment, savings and loan calculators','निवेश, बचत और ऋण कैलकुलेटर')
 (base/f'{pre}index.html').write_text(h)
 slugs='inflation roi emi fd rd swp ppf sukanya gst cagr emergency-fund compound-interest stock-average'.split()
 names=re.findall(r"^'([^']+)':\[",h,re.M)
 hn=['महँगाई','निवेश पर रिटर्न','मासिक किस्त','सावधि जमा','आवर्ती जमा','मासिक निकासी','PPF','सुकन्या समृद्धि','GST','वार्षिक रिटर्न','आपात निधि','चक्रवृद्धि ब्याज','शेयर का औसत भाव']
 links='<div class="directory">'+''.join(f'<a href="{pre}{k}.html">{(hn if i else names)[j]}</a>' for j,k in enumerate(slugs))+'</div>'
 h=h.replace('<div class="steps">',links+'<div hidden class="steps">')
 (base/f'{pre}index.html').write_text(h)
 for j,k in enumerate(slugs):
  name=(hn if i else names)[j]+[' calculator',' कैलकुलेटर'][i]
  desc=['Estimate '+names[j]+' in Indian rupees using editable inputs.','अपनी राशि भरकर '+hn[j]+' की गणना करें।'][i]
  page=re.sub('<title>.*?</title>',f'<title>{name} | Paisa Paudha</title>',h)
  page=re.sub('<meta name="description".*?>',f'<meta name="description" content="{desc}">',page)
  page=page.replace('id="headline"></h1>',f'id="headline">{name}</h1>').replace('id="intro"></p>',f'id="intro">{desc}</p>').replace("form();show('plan');",f"cs.selectedIndex={j};form();show('tools');$('headline').textContent={json.dumps(name)};$('intro').textContent={json.dumps(desc)};").replace(f'href="{other}index.html"',f'href="{other}{k}.html"').replace("cs.onchange=form;",f"cs.onchange=()=>location.href='{pre}'+{json.dumps(slugs)}[cs.selectedIndex]+'.html';").replace("if(e.target.dataset.v)show(e.target.dataset.v)",f"if(e.target.dataset.v)location.href='{pre}index.html#'+e.target.dataset.v").replace("const url=location.origin+location.pathname+",f"const url=new URL('{pre}index.html',location.href).href+")
  (base/f'{pre}{k}.html').write_text(page)
 (base/f'{pre}index.html').write_text(h.replace("form();show('plan');","form();show(['goal','compare','tools'].includes(location.hash.slice(1))?location.hash.slice(1):'plan');"))
for file in base.glob('*.html'):
 s=file.read_text()
 if 'data-tool=' in s:continue
 hi=file.name.startswith('hi-')
 s=s.replace('<div class="hero">','<div class="hero">').replace('<p id="intro"></p>','<p id="intro"></p>')
 if file.name.endswith('index.html'):
  s=s.replace('<p id="intro"></p>', '<p id="intro"></p><a class="jump" href="#directory">'+('XIRR, FIRE, NPS, EPF, आयकर और अन्य साधन ↓' if hi else 'Explore XIRR, FIRE, NPS, EPF, tax and more ↓')+'</a>')
 s=s.replace('id="co"','aria-live="polite" id="co"').replace('id="cn"></div>', 'id="cn"></div><p>'+('दरें उदाहरण हैं। निवेश के लिए मौजूदा नियम और दरें जाँचें।' if hi else 'Rates are examples. Check current product rules and rates before investing.')+'</p>')
 s=s.replace('if(!input.max)input.max=1e12','if(!input.max)input.max=1e12').replace('id="r" min="0" max="20"','id="r" min="0" max="20"')
 s=s.replace("const a=document.createElement('a');a.download", "const a=document.createElement('a');a.download")
 if not file.name.endswith('index.html'):
  s=s.replace('id="main">','id="main" hidden>').replace('id="tools" hidden','id="tools"')
  s=s.replace('<meta property="og:title" content="Paisa Paudha | Investment, savings and loan calculators">','').replace('<meta property="og:description" content="See what your monthly savings could become.">','')
  s=s.replace('<div class="faq">','<div class="faq">')
 s=s.replace('<head>',f'<head><link rel="alternate" hreflang="en" href="{file.name.removeprefix("hi-")}"><link rel="alternate" hreflang="hi" href="hi-{file.name.removeprefix("hi-")}">')
 file.write_text(s)


# Share navigation, footer and theme controls across all generated calculator pages.
shared_footer='<footer>'+home.split('<footer>',1)[1].split('</footer>',1)[0].replace(
 '<div id="links"></div>',
 '<div class="footer-links"><a href="https://github.com/ansh23coder/paisa-paudha/issues" target="_blank" rel="noopener noreferrer">Report an issue</a><a href="https://github.com/ansh23coder/paisa-paudha" target="_blank" rel="noopener noreferrer">GitHub</a></div>'
)+'</footer>'
shared_theme_script="<script>(()=>{const b=document.getElementById('theme');if(!b)return;const paint=()=>{const dark=document.documentElement.dataset.theme==='dark';b.textContent=dark?'☀':'☾';b.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');b.title=b.getAttribute('aria-label')};paint();b.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('theme',next)}catch{}paint()})})();</script>"
saved_link_script="<script>if(location.hash==='#saved')document.getElementById('saved')?.click();</script>"
for locale in [0,1]:
 pre=['','hi-'][locale];other=['hi-',''][locale]
 labels=[['Invest','Goals','Compare','Calculators'],['निवेश','लक्ष्य','तुलना','कैलकुलेटर']][locale]
 links=''.join(f'<a class="site-nav-link" href="{pre}index.html#{section}"'+(' aria-current="page"' if section=='tools' else '')+f'>{label}</a>' for section,label in zip(['plan','goal','compare','tools'],labels))
 for slug,*_ in pages:
  path=base/f'{pre}{slug}.html'
  html=path.read_text(encoding='utf-8')
  shared_header=f'<header><a class="site-brand" href="{pre}index.html">{logo}</a><nav aria-label="Main navigation">{links}</nav><span class="site-actions"><a href="{other}{slug}.html" lang="{["hi","en"][locale]}">{["हिन्दी","English"][locale]}</a><button type="button" id="theme" aria-label="Toggle color theme"></button><a href="{pre}index.html#saved">{["Saved plans","सहेजी योजनाएँ"][locale]}</a></span></header>'
  html=re.sub(r'<header>.*?</header>',lambda _:shared_header,html,count=1,flags=re.S)
  html=re.sub(r'<footer>.*?</footer>',lambda _:shared_footer,html,count=1,flags=re.S)
  html=html.replace('<script src="finance.js"></script>',shared_theme_script+'<script src="finance.js"></script>')
  path.write_text(html,encoding='utf-8')
for name in ['index.html','hi-index.html']:
 path=base/name
 html=path.read_text(encoding='utf-8').replace('</body>',saved_link_script+'</body>')
 path.write_text(html,encoding='utf-8')

# Embedded copy keeps the initial layout intact even if the stylesheet is unavailable.
css=(base/'style.css').read_text(encoding='utf-8')
link='<link rel="stylesheet" href="style.css">'
for page in base.glob('*.html'):
 html=page.read_text(encoding='utf-8')
 assert html.count(link)==1,page
 html=html.replace('<style>\n</style>','')
 html=html.replace(link,'<style id="layout-fallback">'+css+'</style>'+link)
 page.write_text(html,encoding='utf-8')
