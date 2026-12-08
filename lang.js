/* Langues du site : français (source, dans le HTML), anglais, arabe.
   Les textes traduits sont dans i18n.js (clé = texte français normalisé). Le français reste affiché sans script.
   Choix mémorisé dans localStorage (plume_lang) ; ?lang=en ou ?lang=ar force la langue (liens de pub, partages). */
(()=>{
const D=window.I18N||{en:{},ar:{},meta:{}};
const KEY='plume_lang',LANGS=['fr','en','ar'];
const norm=s=>s.replace(/ /g,' ').replace(/\s+/g,' ').trim();
let lang='fr';
const SKIP='#lines,#d-arabic,#d-tr,#d-ref,#d-inv-ar,#d-inv-ph,#d-inv-fr,#d-sira,#d-sira-src,#d-action,.player,#shots,#peekname,#peektext,#ambtoast,script,style,svg';
const PL=window.PL={onChange:[],get lang(){return lang;},
  t(fr){if(lang==='fr')return fr;const d=D[lang];const k=norm(fr);return(d&&Object.prototype.hasOwnProperty.call(d,k))?d[k]:fr;}};
const get=()=>{try{return localStorage.getItem(KEY);}catch(e){return null;}};
const set=v=>{try{localStorage.setItem(KEY,v);}catch(e){}};
function textNodes(){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){
  if(!n.data.trim())return NodeFilter.FILTER_REJECT;const p=n.parentElement;if(!p||p.closest(SKIP))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT;}});
  const a=[];let n;while((n=w.nextNode()))a.push(n);return a;}
function apply(){
  const d=D[lang];
  textNodes().forEach(n=>{if(n.__fr===undefined)n.__fr=n.data;
    if(lang==='fr'){n.data=n.__fr;return;}
    const k=norm(n.__fr);if(d&&Object.prototype.hasOwnProperty.call(d,k)){const m=n.__fr.match(/^(\s*)[\s\S]*?(\s*)$/);n.data=m[1]+d[k]+m[2];}else n.data=n.__fr;});
  document.querySelectorAll('[aria-label],[alt],[title]').forEach(el=>{if(el.closest('.player,#shots,#ambtoast,#amb'))return;
    ['aria-label','alt','title'].forEach(a=>{if(!el.hasAttribute(a))return;const o='data-fr-'+a;if(!el.hasAttribute(o))el.setAttribute(o,el.getAttribute(a));
      const fr=el.getAttribute(o);if(lang==='fr'||!fr.trim()){el.setAttribute(a,fr);return;}const k=norm(fr);el.setAttribute(a,(d&&Object.prototype.hasOwnProperty.call(d,k))?d[k]:fr);});});
  const root=document.documentElement;root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';
  /* titre et méta */
  if(!PL._title)PL._title=document.title;document.title=PL.t(PL._title);
  const md=document.querySelector('meta[name="description"]');
  [[md,'description'],[document.querySelector('meta[property="og:description"]'),'description']].forEach(([el,k])=>{if(!el)return;if(!el.dataset.fr)el.dataset.fr=el.content;el.content=lang==='fr'?el.dataset.fr:(D.meta[k]&&D.meta[k][lang])||el.dataset.fr;});
  const ot=document.querySelector('meta[property="og:title"]');if(ot){if(!ot.dataset.fr)ot.dataset.fr=ot.content;ot.content=PL.t(ot.dataset.fr);}
  const ol=document.querySelector('meta[property="og:locale"]');if(ol)ol.content={fr:'fr_FR',en:'en_US',ar:'ar_AR'}[lang];
  document.querySelectorAll('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang?'true':'false'));
  PL.onChange.forEach(f=>{try{f();}catch(e){if(window.console)console.error(e);}});
}
PL.set=l=>{if(!LANGS.includes(l)||l===lang)return;lang=l;set(l);apply();};
const q=(location.search.match(/[?&]lang=(fr|en|ar)\b/)||[])[1];
const start=q||get();if(LANGS.includes(start)){lang=start;if(q)set(q);}
document.querySelectorAll('.lang button').forEach(b=>b.addEventListener('click',()=>{PL.set(b.dataset.lang);}));
if(lang!=='fr')apply();else document.querySelectorAll('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang==='fr'?'true':'false'));
})();
