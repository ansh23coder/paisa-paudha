const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../public');
for(const prefix of ['','hi-']){
 for(const slug of ['xirr','fire','nps','epf','income-tax','loan-prepayment','goals']){
  const name=prefix+slug+'.html',html=fs.readFileSync(path.join(root,name),'utf8');
  assert.match(html,/<nav aria-label="Main navigation">/,name+' missing nav');
  assert.match(html,/<footer>[\s\S]*class="ftop"[\s\S]*class="flegal"[\s\S]*<\/footer>/,name+' missing footer');
  assert.match(html,/id="theme"/,name+' missing theme');
  assert.match(html,/class="footer-links"/,name+' missing footer links');
  assert.match(html,new RegExp('href="'+prefix+'index\\.html#tools"'),name+' missing calculator link');
 }
 const home=fs.readFileSync(path.join(root,prefix+'index.html'),'utf8');
 assert.match(home,/location\.hash==='#saved'/,prefix+'index missing saved deep-link');
}
console.log('Passed: 14 shared-layout pages, two home routes.');
