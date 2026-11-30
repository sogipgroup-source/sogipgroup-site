(function(){
var WA='224620521249';
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
// menu mobile
var b=$('.burger'),m=$('.mnav');if(b&&m){b.onclick=function(){m.classList.add('open')};$('.mnav .x').onclick=function(){m.classList.remove('open')}}
// reveal
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});$$('.rv').forEach(function(e){io.observe(e)})}else $$('.rv').forEach(function(e){e.classList.add('in')});
// panier
var K='sogip_panier';function load(){try{return JSON.parse(localStorage.getItem(K))||[]}catch(e){return window.__cart||[]}}
function save(c){window.__cart=c;try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}draw()}
function toast(t){var x=$('.toast');if(!x)return;x.textContent=t;x.classList.add('on');clearTimeout(x._t);x._t=setTimeout(function(){x.classList.remove('on')},2200)}
window.addCart=function(nom,fil){var c=load(),f=c.filter(function(i){return i.nom===nom})[0];if(f)f.q++;else c.push({nom:nom,fil:fil,q:1});save(c);toast('Ajouté au panier ✓')};
function draw(){var c=load(),n=c.reduce(function(a,i){return a+i.q},0);$$('.cartbtn i').forEach(function(e){e.textContent=n;e.style.display=n?'flex':'none'});
var ls=$('.pn .ls');if(!ls)return;if(!c.length){ls.innerHTML='<p style="color:#5A6B82;padding:30px 0;text-align:center">Votre panier est vide.</p>';return}
ls.innerHTML=c.map(function(i,k){return '<div class="ci"><div class="n"><b>'+esc(i.nom)+'</b><small>'+esc(i.fil)+'</small></div><div class="qty"><button data-k="'+k+'" data-d="-1">−</button><span>'+i.q+'</span><button data-k="'+k+'" data-d="1">+</button></div></div>'}).join('');
$$('.qty button',ls).forEach(function(bt){bt.onclick=function(){var c=load(),k=+bt.dataset.k;c[k].q+=+bt.dataset.d;if(c[k].q<1)c.splice(k,1);save(c)}})}
$$('.cartbtn').forEach(function(e){e.onclick=function(){$('.drawer').classList.add('open')}});
$$('.drawer .ov,.pn .hd button').forEach(function(e){e.onclick=function(){$('.drawer').classList.remove('open')}});
var co=$('#commander');if(co)co.onclick=function(){var c=load();if(!c.length)return;var t='Bonjour SOGIP Group, je souhaite commander :%0A'+c.map(function(i){return '• '+i.q+' × '+encodeURIComponent(i.nom)+' ('+encodeURIComponent(i.fil)+')'}).join('%0A');window.open('https://wa.me/'+WA+'?text='+t,'_blank')};
draw();
// catalogues
function card(p,fil,emoji,mo){var im=p.image?'<img loading="lazy" src="'+(p.image.indexOf('/')>=0?esc(p.image):'assets/img/'+esc(p.image))+'" alt="'+esc(p.nom)+'">':'<span class="ph">'+emoji+'</span>';
return '<div class="pc rv in"><div class="im">'+im+'<span class="tag">'+esc(p.categorie)+'</span></div><div class="bd"><h3>'+esc(p.nom)+'</h3><p>'+esc(p.description)+'</p><div class="row"><span><span class="pr">'+esc(p.prix)+'</span>'+(mo?'<br><button class="info-l" data-open="'+mo+'" data-produit="'+esc(p.nom)+'">Demander un devis →</button>':'')+'</span><button class="add" title="Ajouter au panier" data-n="'+esc(p.nom)+'">+</button></div></div></div>'}
$$('[data-shop]').forEach(function(box){var src=box.dataset.shop,fil=box.dataset.fil,mo=box.dataset.modal,emo=box.dataset.emoji||'📦',grid=$('.grid',box),chips=$('.chips',box),q=$('.search',box),cat='Tous',all=[];
function render(){var t=(q&&q.value||'').toLowerCase(),L=all.filter(function(p){return (cat==='Tous'||p.categorie===cat)&&(!t||(p.nom+' '+p.description).toLowerCase().indexOf(t)>=0)});
grid.innerHTML=L.length?L.map(function(p){return card(p,fil,emo,mo)}).join(''):'<div class="empty" style="grid-column:1/-1">Catalogue bientôt en ligne. Demandez vos prix par devis ou sur WhatsApp.</div>';
$$('.add',grid).forEach(function(a){a.onclick=function(){addCart(a.dataset.n,fil)}})}
fetch(src).then(function(r){return r.json()}).then(function(d){all=d.produits||[];var cs=['Tous'].concat(all.map(function(p){return p.categorie}).filter(function(v,i,a){return a.indexOf(v)===i}));
chips.innerHTML=cs.map(function(c){return '<span class="chip'+(c===cat?' on':'')+'">'+esc(c)+'</span>'}).join('');$$('.chip',chips).forEach(function(ch){ch.onclick=function(){cat=ch.textContent;$$('.chip',chips).forEach(function(x){x.classList.toggle('on',x===ch)});render()}});render()}).catch(function(){grid.innerHTML='<div class="empty" style="grid-column:1/-1">Catalogue en cours de chargement.</div>'});
if(q)q.oninput=render});
// biens LeProprio
var bx=$('[data-biens]');if(bx){var all=[],g=$('.grid',bx);function rb(){var st=$('#f-statut').value,ty=$('#f-type').value,qu=$('#f-quartier').value,ch=+$('#f-ch').value;
var L=all.filter(function(p){return (!st||p.statut===st)&&(!ty||p.type===ty)&&(!qu||p.quartier===qu)&&(!ch||p.chambres>=ch)});$('#nb').textContent=L.length+' bien'+(L.length>1?'s':'');
g.innerHTML=L.length?L.map(function(p){var im=p.image?'<img loading="lazy" src="'+(p.image.indexOf('/')>=0?esc(p.image):'assets/img/'+esc(p.image))+'" alt="">':'<span class="ph">'+({'Villa':'🏡','Appartement':'🏢','Terrain':'🌳','Local commercial':'🏬'}[p.type]||'🏠')+'</span>';
var msg=encodeURIComponent('Bonjour LeProprio, je suis intéressé(e) par : '+p.titre+' ('+p.quartier+')');
return '<div class="pc"><div class="im">'+im+'<span class="badge '+(p.statut==='À vendre'?'b-v':'b-l')+'">'+esc(p.statut)+'</span></div><div class="bd"><h3>'+esc(p.titre)+'</h3><div class="meta"><span>📍 '+esc(p.quartier)+'</span>'+(p.chambres?'<span>🛏 '+p.chambres+' ch.</span>':'')+'<span>'+esc(p.type)+'</span></div><p>'+esc(p.description)+'</p><div class="row"><span class="pr" style="color:#1650B8">'+esc(p.prix)+'</span><a class="btn btn-sm" style="background:#25D366;color:#fff" target="_blank" href="https://wa.me/'+WA+'?text='+msg+'">WhatsApp</a></div></div></div>'}).join(''):'<div class="empty" style="grid-column:1/-1">Annonces bientôt en ligne. Propriétaire ? Publiez votre bien dès maintenant.</div>'}
fetch('data/biens.json').then(function(r){return r.json()}).then(function(d){all=d.biens||[];var qs=all.map(function(p){return p.quartier}).filter(function(v,i,a){return a.indexOf(v)===i}).sort();$('#f-quartier').innerHTML='<option value="">Tous les quartiers</option>'+qs.map(function(q){return '<option>'+esc(q)+'</option>'}).join('');rb()});
$$('.lpsearch select').forEach(function(s){s.onchange=rb});$('#go').onclick=function(){rb();bx.scrollIntoView({behavior:'smooth'})};
$$('.type').forEach(function(t){t.onclick=function(){$('#f-type').value=t.dataset.t;$$('.type').forEach(function(x){x.classList.toggle('on',x===t)});rb();bx.scrollIntoView({behavior:'smooth'})}})}
// formations
var fx=$('[data-formations]');if(fx){var F=[],cat='Toutes',g2=$('.grid',fx),cp=$('.chips',fx);function rf(){var L=F.filter(function(f){return cat==='Toutes'||f.categorie===cat});
g2.innerHTML=!L.length?'<div class="empty" style="grid-column:1/-1">Nouveau catalogue bientôt en ligne. Faites une demande pour être informé des prochaines sessions.</div>':L.map(function(f){var msg=encodeURIComponent('Bonjour SOGIP Academy, je souhaite m\'inscrire à la formation : '+f.titre);return '<div class="fm"><div class="top2"><span class="mode">'+esc(f.mode)+'</span><small>⏱ '+esc(f.duree)+'</small></div><h3>'+esc(f.titre)+'</h3><p>'+esc(f.desc)+'</p><div class="row"><div><span class="pr">'+f.prix+' €</span></div><a class="btn btn-n btn-sm" target="_blank" href="https://wa.me/'+WA+'?text='+msg+'">S\'inscrire</a></div></div>'}).join('')}
fetch('data/formations.json').then(function(r){return r.json()}).then(function(d){F=d.formations||[];var cs=['Toutes'].concat(F.map(function(f){return f.categorie}).filter(function(v,i,a){return a.indexOf(v)===i}));
cp.innerHTML=cs.map(function(c){return '<span class="chip'+(c===cat?' on':'')+'">'+esc(c)+'</span>'}).join('');$$('.chip',cp).forEach(function(ch){ch.onclick=function(){cat=ch.textContent;$$('.chip',cp).forEach(function(x){x.classList.toggle('on',x===ch)});rf()}});rf()})}
// offres d'emploi
var ox=$('[data-emplois]');if(ox)fetch('data/emplois.json').then(function(r){return r.json()}).then(function(d){var L=d.offres||[];ox.innerHTML=L.length?L.map(function(o){return '<div class="card"><span class="mode">'+esc(o.contrat||'')+'</span><h3 style="margin-top:12px">'+esc(o.titre)+'</h3><p>'+esc(o.filiale||'')+' · '+esc(o.lieu||'Conakry')+'</p><p>'+esc(o.description||'')+'</p></div>'}).join(''):'<div class="empty" style="grid-column:1/-1">Aucune offre ouverte pour le moment. Envoyez-nous une candidature spontanée avec le formulaire ci-dessous.</div>'});
})();
(function(){function o(id){var m=document.getElementById('m-'+id);if(m){m.classList.add('open');document.body.style.overflow='hidden'}}
function c(){document.querySelectorAll('.modal.open').forEach(function(m){m.classList.remove('open')});document.body.style.overflow=''}
document.addEventListener('click',function(e){var t=e.target.closest('[data-open]');if(t){e.preventDefault();o(t.dataset.open);var p=t.dataset.produit,m=document.getElementById('m-'+t.dataset.open);if(p&&m){var ta=m.querySelector('textarea');if(ta&&!ta.value)ta.value='Je souhaite des informations sur : '+p}}
if(e.target.closest('[data-close]'))c()});document.addEventListener('keydown',function(e){if(e.key==='Escape')c()})})();
/* ===== galerie ===== */
(function(){var g=document.querySelector('.gal');if(!g)return;var items=[].slice.call(g.querySelectorAll('.gi')),dots=document.querySelector('.gdots'),idx=0,timer;
items.forEach(function(_,k){var d=document.createElement('span');d.onclick=function(){go(k);rs()};dots.appendChild(d)});
function go(k){idx=(k+items.length)%items.length;var it=items[idx];g.scrollTo({left:it.offsetLeft-(g.clientWidth-it.clientWidth)/2,behavior:'smooth'});mark()}
function mark(){[].forEach.call(dots.children,function(d,k){d.classList.toggle('on',k===idx)})}
function rs(){clearInterval(timer);timer=setInterval(function(){go(idx+1)},4000)}
var p=document.querySelector('.gp'),n=document.querySelector('.gn');if(p)p.onclick=function(){go(idx-1);rs()};if(n)n.onclick=function(){go(idx+1);rs()};
g.addEventListener('scroll',function(){var c=g.scrollLeft+g.clientWidth/2,b=0,bd=1e9;items.forEach(function(it,k){var d=Math.abs(it.offsetLeft+it.clientWidth/2-c);if(d<bd){bd=d;b=k}});if(b!==idx){idx=b;mark()}},{passive:true});
g.addEventListener('touchstart',function(){clearInterval(timer)},{passive:true});g.addEventListener('touchend',rs,{passive:true});
mark();rs()})();
/* ===== FR / EN ===== */
(function(){var KEY='sogip-lang',D=null,cur='fr',ATTR=['placeholder','aria-label','alt','title'];
try{cur=localStorage.getItem(KEY)||'fr'}catch(e){}
var T0=document.title;
function nm(s){return s.replace(/\s+/g,' ').trim()}
function txt(root,fn){var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentNode&&n.parentNode.nodeName;return(p==='SCRIPT'||p==='STYLE')?2:1}}),n;while(n=w.nextNode())fn(n)}
function one(n,en){if(n.__fr==null){if(!/[A-Za-zÀ-ÿ]/.test(n.nodeValue))return;n.__fr=n.nodeValue}var o=n.__fr,k=nm(o);if(!en){if(n.nodeValue!==o)n.nodeValue=o;return}var v=D&&D[k];if(v){var m=o.match(/^\s*/)[0],e=o.match(/\s*$/)[0];var nv=m+v+e;if(n.nodeValue!==nv)n.nodeValue=nv}}
function attrs(root,en){var els=root.querySelectorAll?root.querySelectorAll('[placeholder],[aria-label],[alt],[title]'):[];[].forEach.call(els,function(el){ATTR.forEach(function(a){if(!el.hasAttribute(a))return;var f='data-fr-'+a;if(!el.hasAttribute(f))el.setAttribute(f,el.getAttribute(a));var o=el.getAttribute(f);el.setAttribute(a,en&&D&&D[nm(o)]?D[nm(o)]:o)})})}
function apply(root){var en=cur==='en';txt(root,function(n){one(n,en)});attrs(root,en)}
function all(){var en=cur==='en';document.documentElement.lang=en?'en':'fr';document.title=en&&D&&D[nm(T0)]?D[nm(T0)]:T0;apply(document.body);
[].forEach.call(document.querySelectorAll('.lang'),function(l){l.classList.toggle('en',en);[].forEach.call(l.querySelectorAll('button'),function(b){b.classList.toggle('on',b.getAttribute('data-lang')===cur)})})}
function load(cb){if(D)return cb();fetch('assets/i18n-en.json').then(function(r){return r.json()}).then(function(d){D=d;cb()}).catch(function(){D={};cb()})}
function set(l){cur=l;try{localStorage.setItem(KEY,l)}catch(e){}if(l==='en')load(all);else all()}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.lang button');if(b){e.preventDefault();set(b.getAttribute('data-lang'))}});
new MutationObserver(function(ms){if(cur!=='en'||!D)return;ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.nodeType===3)one(n,true);else if(n.nodeType===1)apply(n)})})}).observe(document.body,{childList:true,subtree:true});
if(cur==='en')load(all);else all()})();
/* ===== documentation ===== */
(function(){var w=document.querySelector('[data-docs]');if(!w)return;var cat='',q='',cs=w.querySelectorAll('.chip'),inp=w.querySelector('.search'),ds=w.querySelectorAll('.dc');
function f(){[].forEach.call(ds,function(d){var ok=(!cat||d.getAttribute('data-cat')===cat)&&(!q||d.getAttribute('data-t').indexOf(q)>=0||d.textContent.toLowerCase().indexOf(q)>=0);d.classList.toggle('hide',!ok)})}
[].forEach.call(cs,function(c){c.onclick=function(){[].forEach.call(cs,function(x){x.classList.remove('on')});c.classList.add('on');cat=c.getAttribute('data-c');f()}});if(inp)inp.oninput=function(){q=inp.value.toLowerCase().trim();f()}})();
/* ===== en-tête, progression, retour en haut, compteurs ===== */
(function(){var h=document.querySelector('header'),p=document.createElement('div');p.className='prog';document.body.appendChild(p);
var t=document.createElement('button');t.className='totop';t.setAttribute('aria-label','Haut de page');t.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m18 15-6-6-6 6"/></svg>';t.onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};document.body.appendChild(t);
function on(){var y=window.scrollY,H=document.documentElement.scrollHeight-innerHeight;if(h)h.classList.toggle('sc',y>40);p.style.width=(H>0?y/H*100:0)+'%';t.classList.toggle('on',y>700)}
addEventListener('scroll',on,{passive:true});on();
var ks=document.querySelectorAll('.hcard .k b');if(ks.length&&'IntersectionObserver' in window){ks.forEach(function(b){var v=parseInt(b.textContent,10);if(!v)return;var s=b.textContent.replace(/\d+/,'');var st=v>100?v-40:0,d=1400,t0=null;function step(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/d);b.textContent=Math.round(st+(v-st)*(1-Math.pow(1-k,3)))+s;if(k<1)requestAnimationFrame(step)}b.textContent=st+s;requestAnimationFrame(step)})}})();
// ===== config réseaux + YouTube + Facebook + À la une
(function(){function q(s,c){return (c||document).querySelector(s)}function qa(s,c){return [].slice.call((c||document).querySelectorAll(s))}
function e(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var FB='https://www.facebook.com/sogipservices/';
function fb(url){qa('[data-fb]').forEach(function(b){if(b.dataset.done)return;b.dataset.done=1;var w=Math.min(500,b.clientWidth||500);
b.innerHTML='<iframe title="Facebook SOGIP Group" src="https://www.facebook.com/plugins/page.php?href='+encodeURIComponent(url)+'&tabs=timeline&width='+w+'&height=560&small_header=false&adapt_container_width=true&hide_cover=false" width="'+w+'" height="560" style="border:none;overflow:hidden;max-width:100%" scrolling="no" frameborder="0" allowfullscreen="true" loading="lazy" allow="encrypted-media"></iframe>'})}
fetch('data/config.json').then(function(r){return r.json()}).then(function(c){var R=c.reseaux||{};
qa('[data-net]').forEach(function(a){var u=R[a.dataset.net];if(u){a.href=u;a.classList.remove('off');a.title=a.getAttribute('aria-label')}else if(a.dataset.net!=='facebook'){a.removeAttribute('href')}});
fb(R.facebook||FB);
var id=(c.youtube_chaine_id||'').trim(),v=(c.youtube_video_une||'').trim(),ys=q('[data-yt]');
if(ys&&(id||v)){var src=v?'https://www.youtube.com/embed/'+encodeURIComponent(v):'https://www.youtube.com/embed/videoseries?list=UU'+encodeURIComponent(id.replace(/^UC/,''));
q('.ytf',ys).innerHTML='<iframe src="'+src+'" title="SOGIP Group sur YouTube" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>';
var b=q('.ytbtn',ys);if(R.youtube)b.href=R.youtube;else if(id)b.href='https://www.youtube.com/channel/'+id+'?sub_confirmation=1';else b.style.display='none';ys.hidden=false}
}).catch(function(){fb(FB)});
// À la une
var U=q('[data-une]');if(U){var S=[['data/btp.json','produits','SOGIP BTP','sogip-btp.html#boutique'],['data/energie.json','produits','SOGIP Énergie','sogip-energie.html#boutique'],['data/biens.json','biens','LeProprio','leproprio.html#annonces'],['data/formations.json','formations','SOGIP Academy','sogip-academy.html#formations']];
Promise.all(S.map(function(s){return fetch(s[0]).then(function(r){return r.json()}).then(function(d){return (d[s[1]]||[]).map(function(x,i){x._f=s[2];x._h=s[3];x._i=i;return x})}).catch(function(){return []})})).then(function(L){
var all=[].concat.apply([],L);if(!all.length)return;var une=all.filter(function(x){return x.une});if(!une.length)une=L.map(function(l){return l.slice(-3).reverse()}).reduce(function(a,b){return a.concat(b)},[]).slice(0,10);
q('.utr',U).innerHTML=une.map(function(x){var n=x.nom||x.titre||'',im=x.image?(x.image.indexOf('/')>=0?x.image:'assets/img/'+x.image):'';
return '<a class="uc" href="'+e(x._h)+'"><div class="uim">'+(im?'<img loading="lazy" src="'+e(im)+'" alt="'+e(n)+'">':'<span class="ph">✦</span>')+'<span class="uf">'+e(x._f)+'</span>'+(x.statut?'<span class="ust">'+e(x.statut)+'</span>':'')+'</div><div class="ubd"><h3>'+e(n)+'</h3>'+(x.quartier?'<small>📍 '+e(x.quartier)+'</small>':'')+(x.prix?'<b>'+e(x.prix)+'</b>':'')+'<span class="ugo">Voir →</span></div></a>'}).join('');
U.hidden=false;var tr=q('.utr',U);q('.up',U).onclick=function(){tr.scrollBy({left:-tr.clientWidth*.8,behavior:'smooth'})};q('.un',U).onclick=function(){tr.scrollBy({left:tr.clientWidth*.8,behavior:'smooth'})};
var auto=setInterval(function(){if(tr.scrollLeft+tr.clientWidth>=tr.scrollWidth-5)tr.scrollTo({left:0,behavior:'smooth'});else tr.scrollBy({left:tr.clientWidth*.8,behavior:'smooth'})},5000);tr.addEventListener('pointerdown',function(){clearInterval(auto)})})}
// contact : sujet présélectionné
var sj=new URLSearchParams(location.search).get('sujet'),sel=q('select[name=sujet]');if(sj&&sel){var m={devis:'Demande de devis',projet:'Soumettre un projet',partenariat:'Partenariat'}[sj];if(m)sel.value=m}
})();
// ===== V13 : hub réseaux sociaux (onglets + aperçu + ouverture de l'application)
(function(){var hub=document.querySelector('[data-hub]');if(!hub)return;
var ICO={};document.querySelectorAll('footer [data-net]').forEach(function(a){ICO[a.dataset.net]=a.innerHTML});
var NAMES={facebook:'Facebook',youtube:'YouTube',instagram:'Instagram',linkedin:'LinkedIn',tiktok:'TikTok'};
var ORDER=['facebook','youtube','instagram','linkedin','tiktok'];
fetch('data/config.json').then(function(r){return r.json()}).then(function(c){var R=c.reseaux||{};var id=(c.youtube_chaine_id||'').trim();
if(!R.facebook)R.facebook='https://www.facebook.com/sogipservices/';if(!R.youtube&&id)R.youtube='https://www.youtube.com/channel/'+id;
var nets=ORDER.filter(function(n){return R[n]});var box=hub.querySelector('.hview'),open=hub.querySelector('.hopen'),bar=document.querySelector('[data-hubnets]');
function show(n){[].forEach.call(bar.children,function(b){b.classList.toggle('on',b.dataset.n===n)});var u=R[n];open.href=u;open.innerHTML='Ouvrir dans '+NAMES[n]+' <span>↗</span>';open.className='hopen n-'+n;
var w=Math.min(500,box.clientWidth||500);
if(n==='facebook'){box.innerHTML='<iframe title="Facebook SOGIP Group" src="https://www.facebook.com/plugins/page.php?href='+encodeURIComponent(u)+'&tabs=timeline&width='+w+'&height=380&small_header=true&adapt_container_width=true&hide_cover=false" width="'+w+'" height="380" style="border:none;overflow:hidden;max-width:100%" scrolling="no" frameborder="0" allowfullscreen="true" loading="lazy" allow="encrypted-media"></iframe>'}
else if(n==='youtube'&&id){box.innerHTML='<div class="hyt"><iframe src="https://www.youtube.com/embed/videoseries?list=UU'+id.replace(/^UC/,'')+'" title="SOGIP Group sur YouTube" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>'}
else{box.innerHTML='<a class="hcardnet n-'+n+'" href="'+u+'" target="_blank" rel="noopener"><i>'+(ICO[n]||'')+'</i><b>SOGIP Group</b><span>sur '+NAMES[n]+'</span><em>Voir la page ↗</em></a>'}}
bar.innerHTML=nets.map(function(n){return '<button type="button" class="hn n-'+n+'" data-n="'+n+'" aria-label="'+NAMES[n]+'">'+(ICO[n]||'')+'<span>'+NAMES[n]+'</span></button>'}).join('');
[].forEach.call(bar.children,function(b){b.onclick=function(){show(b.dataset.n)}});show(nets[0]);
}).catch(function(){});})();
// ===== V13 : pied de page (ordre des réseaux, lien YouTube, crédit MIB) — appliqué à toutes les pages
(function(){var O=['facebook','youtube','instagram','linkedin','tiktok'];
document.querySelectorAll('.socials').forEach(function(s){var a=[].slice.call(s.querySelectorAll('[data-net]'));a.sort(function(x,y){return O.indexOf(x.dataset.net)-O.indexOf(y.dataset.net)}).forEach(function(n){s.appendChild(n)})});
var yt=document.querySelector('footer .socials [data-net=youtube]');if(yt){yt.href='https://www.youtube.com/@SogipGroup';yt.classList.remove('off');yt.setAttribute('target','_blank');yt.title='YouTube'}
var ul=[].slice.call(document.querySelectorAll('footer ul')).filter(function(u){return /WhatsApp/.test(u.textContent)})[0];
if(ul&&!/YouTube/.test(ul.textContent)){var li=document.createElement('li');li.innerHTML='<a href="https://www.youtube.com/@SogipGroup" target="_blank" rel="noopener">YouTube</a>';ul.appendChild(li)}
var w=document.querySelector('footer .wrap');if(w&&!w.querySelector('.credit')){var c=document.createElement('div');c.className='credit';c.innerHTML='<a href="https://mibcreativeagency.com" target="_blank" rel="noopener">Site réalisé par <b>MIB Creative Agency</b> ↗</a>';w.appendChild(c)}})();
