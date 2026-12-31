from pathlib import Path
from html import escape
import json
from catalog import tools,groups
base=Path(__file__).resolve().parents[1]/'public'
(base/'catalog.js').write_text('const CATALOG = '+json.dumps({'tools':tools,'groups':groups},ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
for i in range(2):
    pre='hi-' if i else ''
    for tool in tools:
        id=tool['id']; title=escape(tool['title'][i]); desc=escape(tool['desc'][i]); note=escape(tool['note'][i])
        nav=''.join('<section><h3>'+g[i]+'</h3>'+''.join(f'<a data-tool="{x["id"]}" href="{pre}{x["id"]}.html"'+(' aria-current="page"' if x['id']==id else '')+'>'+escape(x['title'][i])+'</a>' for x in tools if x['group']==k)+'</section>' for k,g in groups.items())
        t=lambda en,hi:hi if i else en
        (base/f'{pre}{id}.html').write_text(f'''<!doctype html>
<html lang="{t('en','hi')}" data-theme="light"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} | Paisa Paudha</title><meta name="description" content="{desc}">
<link rel="alternate" hreflang="en" href="{id}.html"><link rel="alternate" hreflang="hi" href="hi-{id}.html">
<link rel="icon" href="icon-192.png"><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#FAFAFC">
<script>try{{document.documentElement.dataset.theme=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}}catch(e){{}}</script>
<link rel="preload" href="inter-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="style.css">
<script defer src="catalog.js"></script><script defer src="finance.js"></script><script defer src="app.js"></script>
</head><body data-tool="{id}">
<a class="skip" href="#workspace">{t('Skip to calculator','कैलकुलेटर पर जाएँ')}</a>
<header id="site-header"><div class="top"><a class="brand" data-tool="index" href="{pre}index.html"><img src="icon-192.png" alt="" width="34" height="34">Paisa Paudha</a><nav aria-label="{t('Main navigation','मुख्य नेविगेशन')}"><a data-tool="index" href="{pre}index.html">{t('Invest','निवेश')}</a><a data-tool="goals" href="{pre}goals.html">{t('Goals','लक्ष्य')}</a><a data-tool="compare" href="{pre}compare.html">{t('Compare','तुलना')}</a></nav><div class="top-actions"><a id="language" href="{t('hi-','')}{id}.html">{t('हिन्दी','English')}</a><button id="theme" aria-label="{t('Toggle theme','थीम बदलें')}"></button><button id="saved">{t('Saved plans','सहेजी योजनाएँ')}</button><button id="install" hidden>{t('Install','इंस्टॉल')}</button></div></div></header>
<div class="layout">
<aside id="directory"><button id="directory-toggle" aria-expanded="true">{t('All calculators','सभी कैलकुलेटर')} <span>⌄</span></button><div id="directory-content"><label class="search-label" for="search">{t('Find a calculator','कैलकुलेटर खोजें')}</label><input type="search" id="search" placeholder="{t('Search calculators…','खोजें…')}"><div id="links">{nav}</div><p id="no-match" hidden>{t('No matching calculator','कोई कैलकुलेटर नहीं मिला')}</p></div></aside>
<main id="workspace" tabindex="-1"><div id="view"><p class="eyebrow">{escape(groups[tool['group']][i])}</p><h1>{title}</h1><p class="intro">{desc}</p><p>{note}</p><noscript>{t('Enable JavaScript to use this calculator.','कैलकुलेटर के लिए JavaScript चालू करें।')}</noscript></div></main>
</div>
<footer id="site-footer"><div class="footer-wrap"><strong>Paisa Paudha</strong><div><span>{t('Free, private financial estimates.','मुफ्त, निजी वित्तीय अनुमान।')}</span><small>{t('Illustrative estimates, not financial advice. Rates are assumptions; verify current terms.','केवल अनुमान, वित्तीय सलाह नहीं। दरें अनुमानित हैं; वर्तमान नियम जाँचें।')}</small></div><details><summary>{t('Privacy','गोपनीयता')}</summary><p>{t('Calculations stay in your browser. Draft inputs use session storage; saved plans and goals use local storage. Clearing browser data removes them. Shared links contain inputs. Hosting may log visits.','गणना आपके ब्राउज़र में होती है। ड्राफ्ट सत्र संग्रह में, योजनाएँ और लक्ष्य स्थानीय संग्रह में हैं। साझा लिंक में इनपुट होते हैं। होस्ट विज़िट लॉग रख सकता है।')}</p></details><span class="version">v2.3.0</span></div></footer>
<dialog id="library"><div class="section-head"><h2>{t('Saved plans','सहेजी योजनाएँ')}</h2><button id="close-library">{t('Close','बंद करें')}</button></div><p>{t('Only on this device.','केवल इस डिवाइस पर।')}</p><div id="saved-list"></div></dialog>
</body></html>''',encoding='utf-8')

assets=['./'+x.name for x in sorted(base.iterdir()) if x.is_file() and x.name!='sw.js']+['./']
(base/'sw.js').write_text((base.parent/'source/sw-template.js').read_text(encoding='utf-8').replace('__ASSETS__',json.dumps(assets)),encoding='utf-8')
