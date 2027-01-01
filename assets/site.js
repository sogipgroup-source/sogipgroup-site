// ===== V14 : filtre des contenus (masqués, programmés, expirés) — avant tout le reste
function grp(s){return String(s==null?'':s).replace(/\d[\d .\u00a0\u202f]*\d|\d/g,function(m){var d=m.replace(/[ .\u00a0\u202f]/g,'');return d.length>3?d.replace(/\B(?=(\d{3})+(?!\d))/g,' '):m.replace(/[ \u00a0\u202f]/g,'')})}
// Formation enregistrée sans monnaie : un petit montant (moins de 10 000) est en dollars canadiens, jamais en francs guinéens
function fDev(x){if(!x||x.devise||!x.prix)return x;var v=grp(x.prix);if(/^[\d ]+$/.test(v))x.devise=+v.replace(/ /g,'')<10000?'CAD':'GNF';return x}
function prix2Aff(x){var v=grp(x.prix2);if(!v)return '';return /^[\d ]+$/.test(v)?v+' '+({USD:'$ US',CAD:'$ CA',EUR:'€',XOF:'F CFA',GNF:'GNF'}[x.devise2]||'$ CA'):v}
function prixAff(x){var v=grp(x.prix);if(!v)return '';return /^[\d ]+$/.test(v)?v+' '+({USD:'$ US',CAD:'$ CA',EUR:'€',XOF:'F CFA'}[x.devise]||'GNF'):v}
(function(){var of=window.fetch;if(!of)return;var T=new Date().toISOString().slice(0,10);window.__SD={};
function ok(x){return !(x&&typeof x==='object'&&(x.masque||(x.debut&&x.debut>T)||(x.fin&&x.fin<T)))}function okF(x){return !(x&&typeof x==='object'&&x.masque)}
window.fetch=function(u){var p=of.apply(this,arguments);var m=typeof u==='string'&&u.match(/data\/(biens|btp|energie|formations|emplois|actualites|realisations)\.json/);
if(!m)return p;return p.then(function(r){return r.clone().json().then(function(d){Object.keys(d).forEach(function(k){if(Array.isArray(d[k])){d[k]=d[k].filter(m[1]==='formations'?okF:ok);if(m[1]==='formations')d[k].forEach(fDev)}});window.__SD[m[1]]=d;return new Response(JSON.stringify(d),{status:200,headers:{'Content-Type':'application/json'}})}).catch(function(){return r})})}})();
// liens d'invitation / mot de passe oublié -> espace admin
if(/(invite|recovery|confirmation|email_change)_token=/.test(location.hash)&&location.pathname.indexOf('/admin')!==0)location.replace('/admin/'+location.hash);
(function(){
var WA='224614990078';
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fdesc(t){var s=esc(String(t==null?'':t)).replace(/\r\n?/g,'\n').replace(/\n{3,}/g,'\n\n');
 s=s.replace(/\*([^*\n]{1,90})\*/g,'<b>$1</b>');
 s=s.replace(/^[ \t]*(?![-–—•·>\d])([^\n:<*]{2,42}\s*:)/gm,'<b>$1</b>');
 return s.trim()}
// resume court d'une formation : la phrase d'objectif, sinon les premiers points du programme
function fres(t){var A=String(t==null?'':t).split(/\r?\n/).map(function(x){return x.trim()}).filter(Boolean),i,m,r='';
 for(i=0;i<A.length&&!r;i++){m=A[i].match(/^(?:\d+\.\s*)?objectifs?(?:\s+(?:général|principal|de la formation))?\s*(?::\s*(.*))?$/i);if(m)r=m[1]||A[i+1]||''}
 if(!r){var B=A.filter(function(x){return /^[•▪·]/.test(x)}).slice(0,3).map(function(x){return x.replace(/^[•▪·]\s*/,'').replace(/[.;,]\s*$/,'')});r=B.length?B.map(function(x,k){return k?x.charAt(0).toLowerCase()+x.slice(1):x}).join(', ')+'.':(A[0]||'')}
 r=r.replace(/\*/g,'').replace(/^[•▪·\-–]\s*/,'');return r.charAt(0).toUpperCase()+r.slice(1)}
// description complete mise en page : titres, listes, tableau des modules
function fplein(t){var A=String(t==null?'':t).replace(/\r\n?/g,'\n').split('\n'),h='',ul=0,tb=0;
 var fin=function(){if(ul){h+='</ul>';ul=0}if(tb){h+='</tbody></table>';tb=0}};
 var g=function(x){return esc(x).replace(/\*([^*\n]{1,90})\*/g,'<b>$1</b>')};
 A.forEach(function(l,k){var x=l.trim(),c,m;if(!x)return;
  if(/^[•▪·]/.test(x)||/^[-–]\s/.test(x)){if(!ul){fin();h+='<ul>';ul=1}h+='<li>'+g(x.replace(/^[•▪·\-–]\s*/,''))+'</li>';return}
  c=l.split('\t').map(function(y){return y.trim()});
  if(c.length>1&&c.filter(Boolean).length>1){if(!tb){fin();h+='<table><tbody>';tb=1}if(/^modules?$/i.test(c[0]))return;var tot=/^total/i.test(c[0]),d=c.length>2?c[c.length-1]:'';h+='<tr'+(tot?' class="tot"':'')+'><td>'+g(tot?'Total':c[0])+'</td><td>'+g(tot?'':c[1])+'</td><td>'+g(tot&&!d?c[1]:d)+'</td></tr>';return}
  fin();x=x.replace(/^\d+\.\s+/,'');
  m=x.match(/^([^:*]{2,42}?)\s*:\s+(\S.*)$/);if(m){h+='<h4>'+g(m[1])+'</h4><p>'+g(m[2].charAt(0).toUpperCase()+m[2].slice(1))+'</p>';return}
  if(x.length<64&&!/[.;,]$/.test(x)&&!/capable de\s*:?$/i.test(x)&&!/seront capables de\s*:?$/i.test(x)){if(k>0||/objectif|contenu|public|compétence|niveau|durée/i.test(x))h+='<h4>'+g(x.replace(/\s*:$/,''))+'</h4>';return}
  h+='<p>'+g(x)+'</p>'});
 fin();return h}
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
return '<div class="pc rv in"><div class="im">'+im+'<span class="tag">'+esc(p.categorie)+'</span></div><div class="bd"><h3>'+esc(p.nom)+'</h3><p>'+esc(p.description)+'</p><div class="row"><span><span class="pr">'+esc(prixAff(p))+'</span>'+(mo?'<br><button class="info-l" data-open="'+mo+'" data-produit="'+esc(p.nom)+'">Demander un devis →</button>':'')+'</span><button class="add" title="Ajouter au panier" data-n="'+esc(p.nom)+'">+</button></div></div></div>'}
$$('[data-shop]').forEach(function(box){var src=box.dataset.shop,fil=box.dataset.fil,mo=box.dataset.modal,emo=box.dataset.emoji||'📦',grid=$('.grid',box),chips=$('.chips',box),q=$('.search',box),cat='Tous',all=[];
function render(){var t=(q&&q.value||'').toLowerCase(),L=all.filter(function(p){return (cat==='Tous'||p.categorie===cat)&&(!t||(p.nom+' '+p.description).toLowerCase().indexOf(t)>=0)});
grid.innerHTML=L.length?L.map(function(p){return card(p,fil,emo,mo)}).join(''):'<div class="empty" style="grid-column:1/-1">Catalogue bientôt en ligne. Demandez vos prix par devis ou sur WhatsApp.</div>';
$$('.add',grid).forEach(function(a){a.onclick=function(){addCart(a.dataset.n,fil)}})}
fetch(src).then(function(r){return r.json()}).then(function(d){all=d.produits||[];var cs=['Tous'].concat(all.map(function(p){return p.categorie}).filter(function(v,i,a){return a.indexOf(v)===i}));
chips.innerHTML=cs.map(function(c){return '<span class="chip'+(c===cat?' on':'')+'">'+esc(c)+'</span>'}).join('');$$('.chip',chips).forEach(function(ch){ch.onclick=function(){cat=ch.textContent;$$('.chip',chips).forEach(function(x){x.classList.toggle('on',x===ch)});render()}});render();if(all.length)remonte(box)}).catch(function(){grid.innerHTML='<div class="empty" style="grid-column:1/-1">Catalogue en cours de chargement.</div>'});
if(q)q.oninput=render});
// biens LeProprio
var bx=$('[data-biens]');if(bx){var all=[],g=$('.grid',bx);function rb(){var st=$('#f-statut').value,ty=$('#f-type').value,qu=$('#f-quartier').value,ch=+$('#f-ch').value;
var L=all.filter(function(p){return (!st||p.statut===st)&&(!ty||p.type===ty)&&(!qu||p.quartier===qu)&&(!ch||p.chambres>=ch)});$('#nb').textContent=L.length+' bien'+(L.length>1?'s':'');
window.__LP=L;g.innerHTML=L.length?L.map(function(p,ix){return lpCard(p,ix)}).join(''):'<div class="empty" style="grid-column:1/-1">Aucune annonce ne correspond à votre recherche pour le moment. Propriétaire ? Publiez votre bien dès maintenant.</div>';lpInit(g)}
fetch('data/biens.json').then(function(r){return r.json()}).then(function(d){all=d.biens||[];var qs=all.map(function(p){return p.quartier}).filter(function(v,i,a){return a.indexOf(v)===i}).sort();$('#f-quartier').innerHTML='<option value="">Tous les quartiers</option>'+qs.map(function(q){return '<option>'+esc(q)+'</option>'}).join('');rb()});
$$('.lpsearch select').forEach(function(s){s.onchange=rb});$('#go').onclick=function(){rb();bx.scrollIntoView({behavior:'smooth'})};
$$('.type').forEach(function(t){t.onclick=function(){$('#f-type').value=t.dataset.t;$$('.type').forEach(function(x){x.classList.toggle('on',x===t)});rb();bx.scrollIntoView({behavior:'smooth'})}})}
// remonte les sections alimentees par le client juste apres le hero
function remonte(){var h=document.querySelector('section.phero');if(!h||!h.parentNode)return;var a=h;[].slice.call(arguments).forEach(function(n){if(!n)return;var s=n.closest?(n.closest('section')||n):n;if(!s||s===a||s.dataset.monte)return;s.dataset.monte='1';h.parentNode.insertBefore(s,a.nextSibling);a=s})}
// formations
var fx=$('[data-formations]');if(fx){var F=[],cat='Toutes',g2=$('.grid',fx),cp=$('.chips',fx);
var tit=function(f){return String(f.titre||'').replace(/^[\s•\-–·]+/,'')};
var depOf=function(f){return f.categorie||'Autres formations'};
var slug=function(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)};
var ryt=function(v){var m=String(v).trim().match(/^(\d+)\s*(mois|semaines?|jours?|ans?|années?)$/i);if(!m)return v;var n=+m[1],u=m[2].toLowerCase();if(n===1)return 'Nouvelle session chaque '+(/^sem/.test(u)?'semaine':/^jour/.test(u)?'jour':/^(an|ann)/.test(u)?'année':'mois');return 'Nouvelle session tous les '+n+' '+(/^sem/.test(u)?'semaines':/^jour/.test(u)?'jours':/^(an|ann)/.test(u)?'ans':'mois')};
var fdat=function(f){return ' data-formation="'+esc(tit(f))+'" data-fprix="'+esc([prixAff(f),prix2Aff(f)].filter(Boolean).join(' · '))+'" data-fduree="'+esc(f.duree||'')+'"'};
// bouton principal selon le type et le statut
var fact=function(f){var ty=f.type||'Permanente',st=f.statut||'Inscriptions ouvertes';return ty==='Pré-enregistrée'?'<button class="btn btn-n btn-sm" data-open="achat"'+fdat(f)+'>Acheter</button>':ty==='Sur commande'?'<button class="btn btn-n btn-sm" data-open="conseil" data-formation="'+esc(tit(f))+'">Demander une offre</button>':st==='Inscriptions ouvertes'?'<button class="btn btn-n btn-sm" data-open="inscription" data-fmode="'+esc(f.mode||'')+'" data-formation="'+esc(tit(f))+'">S\'inscrire</button>':'<button class="btn btn-n btn-sm" data-open="conseil" data-formation="'+esc(tit(f))+'">Être informé</button>'};
// fiche complète (fenêtre « En savoir plus »)
var fiche=function(f){var m=document.getElementById('m-fiche');if(!m){m=document.createElement('div');m.className='modal';m.id='m-fiche';document.body.appendChild(m)}
var ty=f.type||'Permanente',cmd=ty==='Sur commande',pre=ty==='Pré-enregistrée',st=f.statut||'Inscriptions ouvertes',cl=st==='Inscriptions ouvertes'?'st-ok':st==='Prévue'?'st-soon':'st-off';
var I=[];if(f.session&&!cmd&&!pre)I.push(['Dates',f.session]);if(f.duree)I.push(['Durée',f.duree]);if(f.mode&&!pre)I.push(['Mode',f.mode]);if(f.rythme&&!pre)I.push(['Rythme',ryt(f.rythme)]);if(f.places&&!cmd&&!pre)I.push(['Places',f.places]);
m.innerHTML='<div class="mo-ov" data-close></div><div class="mo-box fi-box" role="dialog" aria-modal="true" aria-label="'+esc(tit(f))+'"><button class="mo-x" data-close aria-label="Fermer">×</button><div class="fi-sc"><div class="fi-tg"><span class="ftype'+(cmd?' ft-cmd':'')+(pre?' ft-pre':'')+'">'+esc(ty)+'</span>'+(cmd||pre?'':'<span class="fstat '+cl+'">'+esc(st)+'</span>')+'</div><h3 class="mo-t">'+esc(tit(f))+'</h3>'+(I.length?'<dl class="fi-in">'+I.map(function(x){return '<div><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>'}).join('')+'</dl>':'')+'<div class="fi-tx">'+fplein(f.desc)+'</div>'+(f.formateur&&window.__TR&&window.__TR[f.formateur]?(function(t){return '<button class="ftr" data-open="formateur" data-trainer="'+esc(f.formateur)+'"><span class="ftrp"'+(t.photo?' style="background-image:url('+esc(t.photo)+')"':'')+'>'+(t.photo?'':'👤')+'</span><span class="ftrn"><small>Formateur</small><b>'+esc(t.nom)+'</b></span><span class="ftrv">Voir le parcours</span></button>'})(window.__TR[f.formateur]):'')+'<a class="fwa" target="_blank" rel="noopener" href="https://wa.me/'+WA+'?text='+encodeURIComponent('Bonjour SOGIP Academy, j\'ai une question sur la formation : '+tit(f))+'">Poser une question sur WhatsApp</a></div><div class="fi-ft"><div class="fpx"><span class="pr">'+esc(prixAff(f)||(cmd?'Sur devis':''))+'</span>'+(prix2Aff(f)?'<span class="pr2">'+esc(prix2Aff(f))+'</span>':'')+'</div>'+fact(f)+'</div></div>';
m.classList.add('open');document.body.style.overflow='hidden';var x=m.querySelector('.mo-box');x.tabIndex=-1;x.focus({preventScroll:true})};
document.addEventListener('click',function(e){var m=document.getElementById('m-fiche');if(m&&e.target.closest('#m-fiche [data-open]'))m.classList.remove('open');var b=e.target.closest('[data-fiche]');if(b&&F[b.dataset.fiche]){e.preventDefault();fiche(F[b.dataset.fiche])}},true);
var card=function(f){var ty=f.type||'Permanente',cmd=ty==='Sur commande',pre=ty==='Pré-enregistrée';var st=f.statut||'Inscriptions ouvertes',ouv=st==='Inscriptions ouvertes'&&!cmd&&!pre,cl=ouv?'st-ok':st==='Prévue'?'st-soon':'st-off';var dat=' data-formation="'+esc(tit(f))+'" data-fprix="'+esc([prixAff(f),prix2Aff(f)].filter(Boolean).join(' · '))+'" data-fduree="'+esc(f.duree||'')+'"';return '<div class="fm'+(f.image?' fm-img':'')+(pre?' fm-pre':'')+'">'+(f.image?(pre?'<button type="button" class="fimg fimg-v" data-open="achat"'+dat+' aria-label="Acheter : '+esc(tit(f))+'"><img class="fbg" aria-hidden="true" alt="" loading="lazy" src="'+esc(f.image)+'"><img loading="lazy" src="'+esc(f.image)+'" alt="'+esc(tit(f))+'"><span class="fplay" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></span></button>':'<a class="fimg" href="'+esc(f.image)+'" target="_blank" rel="noopener"><img class="fbg" aria-hidden="true" alt="" loading="lazy" src="'+esc(f.image)+'"><img loading="lazy" src="'+esc(f.image)+'" alt="'+esc(tit(f))+'"></a>'):(pre?'<button type="button" class="fimg fimg-v fimg-no" data-open="achat"'+dat+' aria-label="Acheter : '+esc(tit(f))+'"><span class="fplay" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></span></button>':''))+'<div class="top2"><span class="ftype'+(cmd?' ft-cmd':'')+(pre?' ft-pre':'')+'">'+esc(ty)+'</span>'+(f.mode&&!pre?'<span class="mode">'+esc(f.mode)+'</span>':'')+(f.duree?'<small>'+(pre?'🎬':'⏱')+' '+esc(f.duree)+'</small>':'')+'</div><h3>'+esc(tit(f))+'</h3>'+(cmd||pre?'':'<span class="fstat '+cl+'">'+esc(st)+'</span>')+(pre?'<span class="fstat st-ok">Disponible immédiatement</span>':'')+'<ul class="finfo">'+(f.session&&!cmd&&!pre?'<li class="fses">📅 '+esc(f.session)+'</li>':'')+(pre?'<li>💬 Reçue sur WhatsApp après paiement</li><li>📥 À garder sur votre téléphone, sans limite de temps</li>':'')+'</ul>'+(f.desc?'<p class="fres">'+esc(fres(f.desc))+'</p>':'')+'<div class="fbas"><div class="fpx"><span class="pr">'+esc(prixAff(f)||(cmd?'Sur devis':''))+'</span>'+(prix2Aff(f)?'<span class="pr2">'+esc(prix2Aff(f))+'</span>':'')+'</div><div class="fbt"><button type="button" class="btn btn-sm fplus" data-fiche="'+F.indexOf(f)+'" aria-label="En savoir plus : '+esc(tit(f))+'">En savoir plus</button>'+fact(f)+'</div></div>'+'</div>'};
var deps=function(L){var D=[];L.forEach(function(f){var d=depOf(f);if(D.indexOf(d)<0)D.push(d)});return D};
var isSes=function(f){var t=f.type||'Permanente';return f.session&&t!=='Sur commande'&&t!=='Pré-enregistrée'};
var calrow=function(f){var st=f.statut||'Inscriptions ouvertes',cl=st==='Inscriptions ouvertes'?'st-ok':st==='Prévue'?'st-soon':'st-off';return '<div class="calr"><div class="cald">📅 '+esc(f.session)+'</div><div class="calt"><b>'+esc(tit(f))+'</b><small>'+esc([f.mode,f.duree].filter(Boolean).join(' · '))+'</small></div><span class="fstat '+cl+'">'+esc(st)+'</span></div>'};
var isPre=function(f){return (f.type||'Permanente')==='Pré-enregistrée'};
var vfirst=function(A){return A.slice().sort(function(a,b){return (isPre(b)?1:0)-(isPre(a)?1:0)})};
function rvid(){var vx=$('[data-video]');if(!vx)return;var V=vfirst(F.filter(isPre));
$('.grid',vx).innerHTML=V.length?V.map(card).join(''):'<div class="empty" style="grid-column:1/-1"><div style="font-size:40px;line-height:1;margin-bottom:14px">🎬</div><b style="display:block;color:#0B2446;font-size:18px;margin-bottom:8px">Nos premières formations pré-enregistrées arrivent très bientôt</b><p style="margin:0 auto;max-width:460px">Laissez-nous vos coordonnées : nous vous prévenons dès leur mise en ligne.</p><button class="btn btn-n btn-sm" data-open="conseil" data-formation="Formations pré-enregistrées" style="margin-top:20px">Être informé</button></div>'}
function rf(){var L=F.filter(function(f){return cat==='Toutes'||(f.type||'Permanente')===cat});
var R=L;
g2.innerHTML=!L.length?'<div class="empty" style="grid-column:1/-1">Nouveau catalogue bientôt en ligne. Faites une demande pour être informé des prochaines sessions.</div>':deps(R).map(function(d){var G=vfirst(R.filter(function(f){return depOf(f)===d}));return '<div class="fdep" id="cat-'+slug(d)+'"><h3><a href="#dep-'+slug(d)+'">'+esc(d)+'</a></h3><a class="fdep-go" href="#dep-'+slug(d)+'">'+G.length+' formation'+(G.length>1?'s':'')+' · Voir le département →</a></div>'+'<div class="frow">'+G.map(card).join('')+'</div>'}).join('')}
// départements (tuiles)
var PRE=[];var key=function(x){return slug(x).split('-')[0]};
function rdep(){var dx=$('[data-departements]');if(!dx)return;var D=deps(F),K=D.map(key),E=PRE.filter(function(p){return K.indexOf(key(p))<0});
$('.dgrid',dx).innerHTML=D.map(function(d,i){var G=F.filter(function(f){return depOf(f)===d}),o=G.filter(function(f){return (f.statut||'Inscriptions ouvertes')==='Inscriptions ouvertes'&&(f.type||'Permanente')!=='Sur commande'}).length;return '<a class="dtile" href="#dep-'+slug(d)+'"><span class="dnum">'+String(i+1).padStart(2,'0')+'</span><h3>'+esc(d)+'</h3><p>'+G.length+' formation'+(G.length>1?'s':'')+(o?' · <b>'+o+' inscription'+(o>1?'s':'')+' ouverte'+(o>1?'s':'')+'</b>':'')+'</p><span class="dgo">Voir les formations →</span></a>'}).join('')+E.map(function(d,i){return '<button type="button" class="dtile dsoon" data-open="conseil" data-formation="Département '+esc(d)+'"><span class="dnum">'+String(D.length+i+1).padStart(2,'0')+'</span><h3>'+esc(d)+'</h3><p>Formations bientôt disponibles</p><span class="dgo">Être informé →</span></button>'}).join('')}
// sessions à venir, par département
function rcal(){var cx=$('[data-calendrier]');if(!cx)return;var CL=F.filter(isSes);
cx.innerHTML=!CL.length?'<div class="empty">Les prochaines sessions seront annoncées ici.</div>':deps(CL).map(function(d,i){var G=CL.filter(function(f){return depOf(f)===d});return '<details class="cald-grp"'+(i===0?' open':'')+'><summary><span>'+esc(d)+'</span><small>'+G.length+' session'+(G.length>1?'s':'')+'</small></summary><div class="cal">'+G.map(calrow).join('')+'</div></details>'}).join('')}
// vue d'un département
var dv=$('#departement');
function showDep(){if(!dv)return;var m=location.hash.match(/^#dep-(.+)$/),d=m&&deps(F).filter(function(x){return slug(x)===m[1]})[0];document.body.classList.toggle('depmode',!!d);if(!d){dv.hidden=true;return}
var G=vfirst(F.filter(function(f){return depOf(f)===d})),S=G.filter(isSes);dv.hidden=false;
$('.wrap',dv).innerHTML='<a class="dback" href="#departements">← Tous les départements</a><div class="eyebrow">Département</div><h2>'+esc(d)+'</h2><p class="lead">'+G.length+' formation'+(G.length>1?'s':'')+(S.length?' · '+S.length+' session'+(S.length>1?'s':'')+' programmée'+(S.length>1?'s':''):'')+'</p><div class="grid depgrid">'+G.map(card).join('')+'</div>'+(S.length?'<h3 class="dsub">Prochaines sessions</h3><div class="cal">'+S.map(calrow).join('')+'</div>':'')+'<div class="dfoot"><a class="catbtn" href="#departements">← Voir les autres départements</a></div>';
window.scrollTo({top:dv.getBoundingClientRect().top+scrollY-90,behavior:'smooth'})}
window.addEventListener('hashchange',function(){if(/^#dep-/.test(location.hash)||document.body.classList.contains('depmode'))showDep()});
Promise.all([fetch('data/formations.json').then(function(r){return r.json()}).catch(function(){return{}}),fetch('data/formateurs.json').then(function(r){return r.json()}).catch(function(){return{}})]).then(function(dd){var d=dd[0]||{};window.__TR={};((dd[1]||{}).formateurs||[]).forEach(function(t){if(t.nom&&!t.masque)window.__TR[t.nom]=t});F=d.formations||[];var TY=['Permanente','Complémentaire','Pré-enregistrée','Sur commande'];var cs=['Toutes'].concat(TY.filter(function(t){return F.some(function(f){return (f.type||'Permanente')===t})}));
cp.innerHTML=cs.length>2?cs.map(function(c){return '<span class="chip'+(c===cat?' on':'')+'">'+esc(c)+'</span>'}).join(''):'';$$('.chip',cp).forEach(function(ch){ch.onclick=function(){cat=ch.textContent;$$('.chip',cp).forEach(function(x){x.classList.toggle('on',x===ch)});rf()}});rf();rvid();rdep();rcal();if(F.length){remonte($('[data-departements]'),fx)}if(/^#dep-/.test(location.hash))showDep()})}
// formateurs
var tx=$('[data-formateurs]');if(tx)fetch('data/formateurs.json').then(function(r){return r.json()}).then(function(d){var L=(d.formateurs||[]);var w=tx.closest('section')||tx;if(!L.length){w.style.display='none';return}
tx.innerHTML=L.map(function(t){return '<div class="trn"><div class="trp"'+(t.photo?' style="background-image:url('+esc(t.photo)+')"':'')+'>'+(t.photo?'':'\ud83d\udc64')+'</div><h3>'+esc(t.nom)+'</h3>'+(t.titre?'<p class="trt">'+esc(t.titre)+'</p>':'')+(t.specialites?'<div class="tags" style="margin-top:12px">'+String(t.specialites).split(/\s*,\s*/).filter(Boolean).map(function(x){return '<span>'+esc(x)+'</span>'}).join('')+'</div>':'')+(t.parcours?'<p class="trc">'+esc(t.parcours)+'</p>':'')+'</div>'}).join('')}).catch(function(){var w=tx.closest('section')||tx;w.style.display='none'});
// offres d'emploi
var ox=$('[data-emplois]');if(ox)fetch('data/emplois.json').then(function(r){return r.json()}).then(function(d){var L=d.offres||[];ox.innerHTML=L.length?L.map(function(o){return '<div class="card"><span class="mode">'+esc(o.contrat||'')+'</span><h3 style="margin-top:12px">'+esc(o.titre)+'</h3><p>'+esc(o.filiale||'')+' · '+esc(o.lieu||'Conakry')+'</p><p>'+esc(o.description||'')+'</p></div>'}).join(''):'<div class="empty" style="grid-column:1/-1">Aucune offre ouverte pour le moment. Envoyez-nous une candidature spontanée avec le formulaire ci-dessous.</div>'});
})();
(function(){function o(id){var m=document.getElementById('m-'+id);if(m){m.classList.add('open');document.body.style.overflow='hidden'}}
function c(){document.querySelectorAll('.modal.open').forEach(function(m){m.classList.remove('open')});document.body.style.overflow=''}
document.addEventListener('click',function(e){var t=e.target.closest('[data-open]');if(t){e.preventDefault();o(t.dataset.open);var p=t.dataset.produit,m=document.getElementById('m-'+t.dataset.open);if(p&&m){var ta=m.querySelector('textarea');if(ta&&!ta.value)ta.value='Je souhaite des informations sur : '+p}
var fo=t.dataset.formation;if(fo&&m){var fi=m.querySelector('input[name="formation"]');if(fi)fi.value=fo;var ti=m.querySelector('[data-ftitre]');if(ti)ti.textContent=fo;
 if(t.dataset.open==='achat'){var pz=t.dataset.fprix||'',dz=t.dataset.fduree||'';var pi=m.querySelector('input[name="montant"]');if(pi)pi.value=pz;var pe=m.querySelector('[data-fprix]');if(pe)pe.textContent=pz||'Prix sur demande';var de=m.querySelector('[data-fduree]');if(de){de.textContent=dz?'🎬 '+dz:'';de.hidden=!dz}}var ms=m.querySelector('select[name="mode"]');if(ms&&t.dataset.open==='inscription'){var fm=t.dataset.fmode||'',ch=!fm||/choix/i.test(fm),lb=ms.parentNode.querySelector('label');ms.innerHTML=(ch?['En ligne','Présentiel']:[fm]).map(function(o){return '<option>'+o+'</option>'}).join('');ms.classList.toggle('fixe',!ch);ms.tabIndex=ch?0:-1;if(lb)lb.textContent=ch?'Mode de participation (au choix)':'Mode de participation (fixé par SOGIP Academy)'}}
var tn=t.dataset.trainer;if(tn&&m&&window.__TR&&window.__TR[tn]){var T=window.__TR[tn],q=function(sel){return m.querySelector(sel)};
 var ph=q('[data-tphoto]');if(ph){ph.style.backgroundImage=T.photo?'url('+T.photo+')':'';ph.textContent=T.photo?'':'\ud83d\udc64'}
 var nn=q('[data-tnom]');if(nn)nn.textContent=T.nom||'';
 var tt=q('[data-ttitre]');if(tt)tt.textContent=T.titre||'';
 var sp=q('[data-tspec]');if(sp)sp.innerHTML=T.specialites?String(T.specialites).split(/\s*,\s*/).filter(Boolean).map(function(x){return '<span>'+x.replace(/[&<>"]/g,'')+'</span>'}).join(''):'';
 var pc=q('[data-tparcours]');if(pc)pc.textContent=T.parcours||''}}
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
function load(cb){if(D)return cb();fetch('assets/i18n-en.json?v=2701012215').then(function(r){return r.json()}).then(function(d){D=d;cb()}).catch(function(){D={};cb()})}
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
var FB='https://www.facebook.com/SOGIPGROUP/';
function fb(url){qa('[data-fb]').forEach(function(b){if(b.dataset.done)return;b.dataset.done=1;var w=Math.min(500,b.clientWidth||500);
b.innerHTML='<iframe title="Facebook SOGIP Group" src="https://www.facebook.com/plugins/page.php?href='+encodeURIComponent(url)+'&tabs=timeline&width='+w+'&height=560&small_header=false&adapt_container_width=true&hide_cover=false" width="'+w+'" height="560" style="border:none;overflow:hidden;max-width:100%" scrolling="no" frameborder="0" allowfullscreen="true" loading="lazy" allow="encrypted-media"></iframe>'})}
fetch('data/config.json').then(function(r){return r.json()}).then(function(c){var R=c.reseaux||{};
qa('[data-net]').forEach(function(a){var u=R[a.dataset.net];if(u){a.href=u;a.classList.remove('off');a.title=a.getAttribute('aria-label')}else if(a.dataset.net!=='facebook'){var sp=document.createElement('span');sp.className=a.className;sp.dataset.net=a.dataset.net;sp.innerHTML=a.innerHTML;sp.setAttribute('role','img');sp.setAttribute('aria-label',(a.getAttribute('aria-label')||a.dataset.net)+' (bientôt)');sp.title=a.getAttribute('data-fr-title')||'';a.parentNode.replaceChild(sp,a)}});
fb(R.facebook||FB);
var id=(c.youtube_chaine_id||'').trim(),v=(c.youtube_video_une||'').trim(),ys=q('[data-yt]');
if(ys&&(id||v)){var src=v?'https://www.youtube.com/embed/'+encodeURIComponent(v):'https://www.youtube.com/embed/videoseries?list=UU'+encodeURIComponent(id.replace(/^UC/,''));
var yf=q('.ytf',ys),th=v?'https://i.ytimg.com/vi/'+encodeURIComponent(v)+'/hqdefault.jpg':'assets/video/hero-poster.webp';
yf.innerHTML='<button type="button" class="ytfac" aria-label="Lire la vidéo de présentation" style="background-image:url('+th+')"><span class="ytpl"><svg viewBox="0 0 68 48" width="68" height="48"><path d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.2.3 34 .3 34 .3s-21.2 0-26.5 1.4a8.5 8.5 0 0 0-6 6C.1 13 .1 24 .1 24s0 11 1.4 16.3a8.5 8.5 0 0 0 6 6C12.8 47.7 34 47.7 34 47.7s21.2 0 26.5-1.4a8.5 8.5 0 0 0 6-6C67.9 35 67.9 24 67.9 24s0-11-1.4-16.3z" fill="#f00"/><path d="M45 24 27 14v20z" fill="#fff"/></svg></span><span class="ytlb">Regarder la présentation</span></button>';
q('.ytfac',yf).onclick=function(){yf.innerHTML='<iframe src="'+src+(src.indexOf('?')<0?'?':'&')+'autoplay=1" title="SOGIP Group sur YouTube" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>'};
var b=q('.ytbtn',ys);if(R.youtube)b.href=R.youtube;else if(id)b.href='https://www.youtube.com/channel/'+id+'?sub_confirmation=1';else b.style.display='none';ys.hidden=false}
}).catch(function(){fb(FB)});
// À la une
var UT=q('[data-une="top"]'),US=q('[data-une="sel"]');if(UT||US){var S=[['data/btp.json','produits','SOGIP BTP','sogip-btp.html#boutique'],['data/energie.json','produits','SOGIP Énergie','sogip-energie.html#boutique'],['data/biens.json','biens','LeProprio','leproprio.html#annonces'],['data/formations.json','formations','SOGIP Academy','sogip-academy.html#formations']];
Promise.all(S.map(function(s){return fetch(s[0]).then(function(r){return r.json()}).then(function(d){return (d[s[1]]||[]).map(function(x,i){x._f=s[2];x._h=s[3];x._i=i;return x})}).catch(function(){return []})})).then(function(L){
var all=[].concat.apply([],L);if(!all.length)return;var top=all.filter(function(x){return x.une}),sel=all.filter(function(x){return x.accueil&&!x.une});
if(!sel.length)sel=L.map(function(l){return l.filter(function(x){return !x.une}).slice(-3).reverse()}).reduce(function(a,b){return a.concat(b)},[]).slice(0,10);
function fill(U,list){if(!U||!list.length)return;q('.utr',U).innerHTML=list.map(function(x){var n=String(x.nom||x.titre||'').replace(/^[\s•\-–·]+/,''),im=x.image||(x.photos&&x.photos[0])||'';if(im&&im.indexOf('/')<0)im='assets/img/'+im;
var vid=x._f==='SOGIP Academy'&&x.type==='Pré-enregistrée';
return '<a class="uc'+(vid?' uc-v':'')+'" href="'+e(x._f==='LeProprio'?'leproprio.html#annonce-'+encodeURIComponent(lpKey(x)):vid?'sogip-academy.html#formations':x._h)+'"><div class="uim'+(vid?' uim-v':'')+'">'+(im?'<img loading="lazy" src="'+e(im)+'" alt="'+e(n)+'">':(function(){var L={'SOGIP Academy':'assets/cef_h.png','LeProprio':'assets/immo.png','SOGIP BTP':'assets/btp.png','SOGIP Énergie':'assets/energie_h.png'}[x._f];return L?'<span class="phl"><img loading="lazy" src="'+L+'" alt=""></span>':'<span class="ph">✦</span>'})())+(vid?'<span class="fplay fplay-s" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></span>':'')+'<div class="ubg"><span class="uf">'+e(x._f)+'</span>'+(vid?'<span class="ust ust-v">Pré-enregistrée</span>':(x.statut?'<span class="ust">'+e(x.statut)+'</span>':''))+'</div></div><div class="ubd"><h3>'+e(n)+'</h3>'+(function(){var c=[];if(x.quartier)c.push('📍 '+x.quartier);if(x._f==='LeProprio'){if(x.type!=='Terrain'&&x.chambres)c.push('🛏 '+x.chambres+' ch.');if(x.surface)c.push('📐 '+String(x.surface).replace(/\D/g,'').replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' m²')}else{if(x.categorie)c.push(x.categorie);if(x.duree)c.push((vid?'🎬 ':'⏱ ')+x.duree);if(x.mode&&!vid)c.push(x.mode)}return c.length?'<div class="umeta">'+c.map(function(t){return '<span>'+e(t)+'</span>'}).join('')+'</div>':''})()+'<p class="udesc">'+e(x.description||x.desc||({'LeProprio':'Découvrez tous les détails et les photos de cette annonce sur LeProprio.','SOGIP Academy':'Découvrez le programme et les modalités de cette formation sur SOGIP Academy.'}[x._f]||'Découvrez ce produit, ses caractéristiques et son prix dans la boutique '+x._f+'.'))+'</p>'+'<div class="ufoot">'+(x.prix?'<b>'+e(prixAff(x))+'</b>':'<b></b>')+'<span class="ugo">Voir →</span></div></div></a>'}).join('');
U.hidden=false;var tr=q('.utr',U);q('.up',U).onclick=function(){tr.scrollBy({left:-tr.clientWidth*.8,behavior:'smooth'})};q('.un',U).onclick=function(){tr.scrollBy({left:tr.clientWidth*.8,behavior:'smooth'})};
var auto=setInterval(function(){if(tr.scrollLeft+tr.clientWidth>=tr.scrollWidth-5)tr.scrollTo({left:0,behavior:'smooth'});else tr.scrollBy({left:tr.clientWidth*.8,behavior:'smooth'})},5000);tr.addEventListener('pointerdown',function(){clearInterval(auto)})}
fill(UT,top);fill(US,sel)})}
// contact : sujet présélectionné
var sj=new URLSearchParams(location.search).get('sujet'),sel=q('select[name=sujet]');if(sj&&sel){var m={devis:'Demande de devis',projet:'Soumettre un projet',partenariat:'Partenariat'}[sj];if(m)sel.value=m}
})();
// ===== V13 : hub réseaux sociaux (onglets + aperçu + ouverture de l'application)
(function(){var hub=document.querySelector('[data-hub]');if(!hub)return;
var ICO={};document.querySelectorAll('footer [data-net]').forEach(function(a){ICO[a.dataset.net]=a.innerHTML});
var NAMES={facebook:'Facebook',youtube:'YouTube',instagram:'Instagram',linkedin:'LinkedIn',tiktok:'TikTok'};
var ORDER=['facebook','youtube','instagram','linkedin','tiktok'];
fetch('data/config.json').then(function(r){return r.json()}).then(function(c){var R=c.reseaux||{};var id=(c.youtube_chaine_id||'').trim();var lpm=String(c.linkedin_post_une||'').match(/(activity|share|ugcPost)[:-](\d{10,})/);var LP=lpm?'urn:li:'+lpm[1]+':'+lpm[2]:'';
if(!R.facebook)R.facebook='https://www.facebook.com/SOGIPGROUP/';if(!R.youtube&&id)R.youtube='https://www.youtube.com/channel/'+id;
var nets=ORDER.filter(function(n){return R[n]});var box=hub.querySelector('.hview'),open=hub.querySelector('.hopen'),bar=document.querySelector('[data-hubnets]');
function show(n){[].forEach.call(bar.children,function(b){b.classList.toggle('on',b.dataset.n===n)});var u=R[n];open.href=u;open.innerHTML='Ouvrir dans '+NAMES[n]+' <span>↗</span>';open.className='hopen n-'+n;
var w=Math.min(500,box.clientWidth||500);
if(n==='facebook'){box.innerHTML='<iframe title="Facebook SOGIP Group" src="https://www.facebook.com/plugins/page.php?href='+encodeURIComponent(u)+'&tabs=timeline&width='+w+'&height=380&small_header=true&adapt_container_width=true&hide_cover=false" width="'+w+'" height="380" style="border:none;overflow:hidden;max-width:100%" scrolling="no" frameborder="0" allowfullscreen="true" loading="lazy" allow="encrypted-media"></iframe>'}
else if(n==='youtube'&&id){box.innerHTML='<div class="hyt"><iframe src="https://www.youtube.com/embed/videoseries?list=UU'+id.replace(/^UC/,'')+'" title="SOGIP Group sur YouTube" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>'}
else if(n==='instagram'&&/instagram\.com\/[\w.]+/.test(u)){var ig=u.match(/instagram\.com\/([\w.]+)/)[1];box.innerHTML='<iframe title="SOGIP Group sur Instagram" src="https://www.instagram.com/'+ig+'/embed/" width="'+w+'" height="470" style="border:none;max-width:100%;background:#fff;border-radius:14px" scrolling="no" loading="lazy"></iframe>'}
else if(n==='linkedin'&&LP){box.innerHTML='<iframe title="SOGIP Group sur LinkedIn" src="https://www.linkedin.com/embed/feed/update/'+LP+'" width="'+w+'" height="470" style="border:none;max-width:100%;background:#fff;border-radius:14px" loading="lazy" allowfullscreen></iframe>'}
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

// ===== V14 : actualités, réalisations, galerie photos LeProprio, textes et coordonnées modifiables
(function(){function q(s,c){return (c||document).querySelector(s)}function qa(s,c){return [].slice.call((c||document).querySelectorAll(s))}
function e(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function src(p){return !p?'':(/^https?:|\//.test(p)?p:'assets/img/'+p)}
function fd(d){try{return new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}catch(x){return d}}
var page=(location.pathname.split('/').pop()||'index.html');
function list(file,key,build){var box=q('.emptybox');if(!box)return;fetch('data/'+file+'.json').then(function(r){return r.json()}).then(function(d){var L=d[key]||[];if(!L.length)return;var sec=box.closest('section');var n=document.createElement('section');n.innerHTML='<div class="wrap"><div class="newsg">'+build(L)+'</div></div>';sec.parentNode.replaceChild(n,sec)}).catch(function(){})}
if(page==='actualites.html')list('actualites','actualites',function(L){return L.slice().sort(function(a,b){return (b.date||'').localeCompare(a.date||'')}).map(function(a){return '<article class="nw">'+(a.image?'<div class="nwi" style="background-image:url(\''+e(src(a.image))+'\')"></div>':'')+'<div class="nwb"><div class="nwm">'+e(fd(a.date||''))+(a.filiale?' · '+e(a.filiale):'')+'</div><h3>'+e(a.titre)+'</h3><p>'+e(a.texte||'').replace(/\n/g,'<br>')+'</p>'+(a.lien?'<a class="btn btn-o btn-sm" href="'+e(a.lien)+'" target="_blank" rel="noopener">En savoir plus ↗</a>':'')+'</div></article>'}).join('')});
if(page==='realisations.html')list('realisations','realisations',function(L){return L.slice().reverse().map(function(a,i){var P=(a.photos&&a.photos.length?a.photos:(a.image?[a.image]:[]));return '<article class="nw">'+(P.length?'<div class="nwi" data-gal="r'+i+'" style="background-image:url(\''+e(src(P[0]))+'\')">'+(P.length>1?'<span class="nwc">📷 '+P.length+'</span>':'')+'</div>':'')+'<div class="nwb"><div class="nwm">'+[a.filiale,a.lieu,a.annee].filter(Boolean).map(e).join(' · ')+'</div><h3>'+e(a.titre)+'</h3><p>'+e(a.description||'').replace(/\n/g,'<br>')+'</p></div></article>'}).join('')});
// galerie (annonces LeProprio et réalisations)
function gal(P,t,i0){if(!P||!P.length)return;var i=i0||0,m=document.createElement('div');m.className='lbx';m.innerHTML='<button class="lbx-x" aria-label="Fermer">✕</button><button class="lbx-p">‹</button><img alt=""><button class="lbx-n">›</button><div class="lbx-t"></div>';document.body.appendChild(m);document.body.style.overflow='hidden';
function sh(){q('img',m).src=src(P[i]);q('.lbx-t',m).textContent=(t?t+' · ':'')+(i+1)+' / '+P.length}sh();q('.lbx-p',m).onclick=function(){i=(i+P.length-1)%P.length;sh()};q('.lbx-n',m).onclick=function(){i=(i+1)%P.length;sh()};
function cl(){m.remove();document.body.style.overflow=''}q('.lbx-x',m).onclick=cl;m.onclick=function(ev){if(ev.target===m)cl()};if(P.length<2){q('.lbx-p',m).style.display=q('.lbx-n',m).style.display='none'}var x0=null;m.addEventListener('touchstart',function(ev){x0=ev.touches[0].clientX},{passive:true});m.addEventListener('touchend',function(ev){if(x0===null||P.length<2)return;var dx=ev.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40){i=(i+(dx<0?1:P.length-1))%P.length;sh()}});function kd(ev){if(!document.body.contains(m)){document.removeEventListener('keydown',kd);return}if(ev.key==='ArrowRight'){i=(i+1)%P.length;sh()}else if(ev.key==='ArrowLeft'){i=(i+P.length-1)%P.length;sh()}else if(ev.key==='Escape')cl()}document.addEventListener('keydown',kd)}window.gal=gal;
document.addEventListener('click',function(ev){
var g=ev.target.closest('[data-gal]');if(g){var R=((window.__SD.realisations||{}).realisations||[]).slice().reverse(),a=R[+g.dataset.gal.slice(1)];if(a)gal(a.photos&&a.photos.length?a.photos:[a.image],a.titre)}});
// textes et coordonnées modifiés depuis l'admin
fetch('data/textes.json?'+Math.floor(Date.now()/6e4)).then(function(r){return r.json()}).then(function(d){
function norm(s){return String(s||'').replace(/\s+/g,' ').trim()}function strip(s){return norm(s).replace(/\*/g,'')}
var T=(d.textes||[]).filter(function(t){return t.page===page});if(T.length){var els=qa('h1,h2,h3,p');T.forEach(function(t){var o=strip(t.orig);els.forEach(function(el){if(norm(el.textContent)===o){el.innerHTML=e(t.texte).replace(/\*([^*]+)\*/g,'<span class="goldtxt">$1</span>').replace(/\n/g,'<br>');el.setAttribute('data-ed','1')}})})}
var K=d.contacts||{},O=d.contacts_origine;if(!O)return;[['telephone'],['email'],['adresse']].forEach(function(a){var k=a[0];if(!K[k]||!O[k]||K[k]===O[k])return;var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;while(n=w.nextNode()){if(n.nodeValue.indexOf(O[k])>=0)n.nodeValue=n.nodeValue.split(O[k]).join(K[k])}});
var oT=(O.telephone||'').replace(/[^\d+]/g,''),nT=(K.telephone||'').replace(/[^\d+]/g,'');qa('a[href]').forEach(function(a){var h=a.getAttribute('href');if(O.whatsapp&&K.whatsapp&&O.whatsapp!==K.whatsapp)h=h.split(O.whatsapp).join(K.whatsapp);if(oT&&nT&&oT!==nT)h=h.split('tel:'+oT).join('tel:'+nT);if(O.email&&K.email&&O.email!==K.email)h=h.split(O.email).join(K.email);a.setAttribute('href',h)});
if(O.whatsapp&&K.whatsapp&&O.whatsapp!==K.whatsapp){try{WA=K.whatsapp}catch(x){}}}).catch(function(){});
})();
/* V15 hero video */
(function(){try{
var h=document.querySelector('.hero');if(!h||h.querySelector('.hvid'))return;
var m=window.matchMedia('(max-width:760px)').matches,b='assets/video/hero'+(m?'-m':'');
var w=document.createElement('div');w.className='hvid';w.setAttribute('aria-hidden','true');w.style.backgroundImage='url('+b+'-poster.jpg)';
h.insertBefore(w,h.firstChild);h.classList.add('hvid-on');
var c=navigator.connection||{};
if(c.saveData||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.loop=true;v.autoplay=true;v.playsInline=true;
v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.preload='auto';
v.poster=b+'-poster.jpg';v.src=b+'.mp4';
v.addEventListener('playing',function(){v.classList.add('on')});
w.appendChild(v);var p=v.play();if(p&&p.catch)p.catch(function(){});
document.addEventListener('visibilitychange',function(){if(document.hidden)v.pause();else{var q=v.play();if(q&&q.catch)q.catch(function(){})}});
}catch(e){}})();

/* V16 hero video mobile : relance si l'iPhone bloque la lecture auto */
(function(){try{var v=document.querySelector('.hero .hvid video');if(!v)return;function go(){if(v.paused&&!document.hidden){var p=v.play();if(p&&p.catch)p.catch(function(){})}}['touchstart','touchend','scroll','click'].forEach(function(e){window.addEventListener(e,go,{passive:true})});v.addEventListener('canplay',go);setTimeout(go,1200);setTimeout(go,3500);}catch(e){}})();
/* V18 hero video (balise video directement dans la page) */
(function(){try{
var v=document.querySelector('.hero.hvid-on .hvid video');if(!v)return;
var ds=v.querySelectorAll('source[data-src]');if(ds.length){var cn=navigator.connection||{};if(cn.saveData||/(^|-)2g$/.test(cn.effectiveType||''))return;
var arm=function(){if(v.dataset.armed)return;v.dataset.armed=1;[].forEach.call(ds,function(x){x.src=x.dataset.src});v.preload='auto';v.load()};
if(document.readyState==='complete')setTimeout(arm,1200);else window.addEventListener('load',function(){setTimeout(arm,1200)})}
v.muted=true;v.defaultMuted=true;v.playsInline=true;
function on(){v.classList.add('on')}
function go(){if(v.paused&&!document.hidden){var p=v.play();if(p&&p.then)p.then(on,function(){})}}
v.addEventListener('playing',on);
v.addEventListener('timeupdate',function(){if(v.currentTime>0.05)on()});
if(!v.paused&&v.currentTime>0)on();
go();v.addEventListener('canplay',go);v.addEventListener('loadeddata',go);
['touchend','click','scroll'].forEach(function(e){window.addEventListener(e,go,{passive:true})});
document.addEventListener('visibilitychange',function(){if(document.hidden)v.pause();else go()});
}catch(e){}})();

// ===== V19 : liens réseaux sociaux (pied de page) lus depuis data/config.json
(function(){var N={facebook:'Facebook',youtube:'YouTube',instagram:'Instagram',linkedin:'LinkedIn',tiktok:'TikTok'};
fetch('data/config.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(c){var R=c.reseaux||{};
document.querySelectorAll('a[data-net]').forEach(function(a){var n=a.dataset.net,u=(R[n]||'').trim();if(!u)return;if(n==='youtube')u=u.replace(/\?sub_confirmation=1$/,'');a.href=u;a.classList.remove('off');a.target='_blank';a.rel='noopener';a.title=N[n]||n});
var ul=[].slice.call(document.querySelectorAll('footer ul')).filter(function(x){return /WhatsApp/.test(x.textContent)})[0];
if(ul)['instagram','linkedin','tiktok'].forEach(function(n){var u=(R[n]||'').trim();if(u&&ul.textContent.indexOf(N[n])<0){var li=document.createElement('li');li.innerHTML='<a href="'+u.replace(/"/g,'&quot;')+'" target="_blank" rel="noopener">'+N[n]+'</a>';ul.appendChild(li)}});
}).catch(function(){})})();

/* V22 annonces LeProprio : photos allégées puis envoi */
(function(){var f=document.querySelector('form[name="leproprio-annonce"]');if(!f||!window.FormData||!window.fetch)return;var inp=f.querySelector('[data-photos]'),box=f.querySelector('.phs'),L=[],U=[];
function draw(){U.forEach(function(u){URL.revokeObjectURL(u)});U=L.map(function(x){return URL.createObjectURL(x)});box.innerHTML=U.map(function(u,i){return '<div><img src="'+u+'" alt=""><button type="button" data-rm="'+i+'" aria-label="Retirer">×</button></div>'}).join('');[].forEach.call(box.querySelectorAll('[data-rm]'),function(b){b.onclick=function(){L.splice(+b.dataset.rm,1);draw()}});var s=f.querySelector('.phadd span');if(s)s.textContent=L.length>=20?'20 photos maximum':(L.length?'＋ Ajouter d\'autres photos':'＋ Ajouter des photos')}
var su=f.querySelector('[data-num]');if(su)su.addEventListener('input',function(){var v=su.value.replace(/\D/g,'').replace(/\B(?=(\d{3})+(?!\d))/g,' ');if(v!==su.value)su.value=v});var ca=f.querySelector('[name=categorie]'),rs0=f.querySelector('.lp-res');function cat(){if(rs0){var r=ca.value==='Résidentiel';rs0.style.display=r?'grid':'none';if(!r)[].forEach.call(rs0.querySelectorAll('input'),function(i){i.value=''})}}if(ca){ca.addEventListener('change',cat);cat()}var mo=f.querySelector('[data-money]');if(mo)mo.addEventListener('input',function(){var v=mo.value.replace(/\D/g,'').replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+(?!\d))/g,' ');if(v!==mo.value)mo.value=v});inp.addEventListener('change',function(){[].slice.call(inp.files).forEach(function(x){if(L.length<20&&/^image\//.test(x.type||'image/'))L.push(x)});inp.value='';draw()});
function rs(file){return new Promise(function(res){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){var s=Math.min(1,1600/Math.max(im.width,im.height)),w=Math.round(im.width*s),h=Math.round(im.height*s),c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);URL.revokeObjectURL(u);c.toBlob(function(b){res(b)},'image/jpeg',.82)};im.onerror=function(){URL.revokeObjectURL(u);res(null)};im.src=u})}
f.addEventListener('submit',function(e){e.preventDefault();if(f.reportValidity&&!f.reportValidity())return;var b=f.querySelector('[type=submit]'),t=b.textContent;b.disabled=true;b.textContent=L.length?'Envoi des photos…':'Envoi en cours…';var fd=new FormData(f);fd.delete('photos');
 L.reduce(function(p,x){return p.then(function(A){return rs(x).then(function(bl){if(bl)A.push(bl);return A})})},Promise.resolve([])).then(function(B){B.forEach(function(bl,i){fd.append('photos',bl,'photo-'+(i+1)+'.jpg')});return fetch('merci.html',{method:'POST',body:fd})}).then(function(r){if(!r.ok)throw 0;location.href='merci.html?t=annonce'}).catch(function(){b.disabled=false;b.textContent=t;alert("L'envoi n'a pas abouti. Vérifiez votre connexion et réessayez, ou écrivez-nous sur WhatsApp au +224 614 99 00 78.")})})})();
// ===== V25 : annonces LeProprio — photos à faire défiler, fiche détaillée, partage, terrains
function lpE(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lpSrc(p){return !p?'':(/^https?:|\//.test(p)?p:'assets/img/'+p)}
function lpPh(p){var P=(p.photos&&p.photos.length?p.photos:(p.image?[p.image]:[])).filter(Boolean);return P}
function lpKey(p){return p.id||String(p.titre||'annonce').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function lpWa(p){var own=String(p.whatsapp||'').replace(/\D/g,'').replace(/^00/,'');if(own.length===9)own='224'+own;if(own.length<11)own='';var msg=(own?'Bonjour, j\'ai vu votre annonce sur LeProprio (SOGIP Group) : ':'Bonjour LeProprio, je suis intéressé(e) par : ')+p.titre+' ('+p.quartier+')\n'+location.origin+location.pathname+'#annonce-'+lpKey(p);return 'https://wa.me/'+(own||'224614990078')+'?text='+encodeURIComponent(msg)}
function lpGps(p){var m=String(p.gps||'').match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);return m?m[1]+','+m[2]:''}
function lpSurf(p){var v=String(p.surface||'').replace(/\D/g,'');return v?v.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' m²':''}
function lpMeta(p){var t=p.type==='Terrain',m=['<span>📍 '+lpE(p.quartier)+'</span>'];if(!t&&p.chambres)m.push('<span>🛏 '+p.chambres+' ch.</span>');if(!t&&p.salons)m.push('<span>🛋 '+p.salons+' salon'+(p.salons>1?'s':'')+'</span>');if(lpSurf(p))m.push('<span>📐 '+lpSurf(p)+'</span>');m.push('<span>'+lpE(p.type)+'</span>');return m.join('')}
function lpSlides(P,p){if(!P.length)return '<div class="lps"><div class="lpph">'+({'Terrain':'🌳','Commercial':'🏬','Industriel':'🏭'}[p.type]||'🏠')+'</div></div>';return '<div class="lps">'+P.map(function(x,i){return '<img '+(i?'loading="lazy" ':'')+'src="'+lpE(lpSrc(x))+'" alt="'+lpE(p.titre)+' – photo '+(i+1)+'" data-gi="'+i+'">'}).join('')+'</div>'+(P.length>1?'<button type="button" class="lpa lpa-p" aria-label="Photo précédente">‹</button><button type="button" class="lpa lpa-n" aria-label="Photo suivante">›</button><div class="lpdots">'+P.map(function(x,i){return '<i'+(i?'':' class="on"')+'></i>'}).join('')+'</div><span class="lpn">1 / '+P.length+'</span>':'')}
function lpCard(p,ix){var P=lpPh(p);return '<div class="pc lp" data-i="'+ix+'"><div class="im lpc">'+lpSlides(P,p)+'<span class="badge '+(p.statut==='À vendre'?'b-v':'b-l')+'">'+lpE(p.statut)+'</span></div><div class="bd"><h3>'+lpE(p.titre)+'</h3><div class="meta">'+lpMeta(p)+'</div><p class="lpd">'+lpE(p.description)+'</p><div class="lppr">'+lpE(prixAff(p))+'</div><div class="lpb"><button type="button" class="btn btn-sm lpv">Voir l\'annonce</button><a class="btn btn-sm lpw" target="_blank" rel="noopener" href="'+lpWa(p)+'">WhatsApp</a>'+(lpGps(p)?'<button type="button" class="btn btn-sm lpgo">📍 Voir sur la carte</button>':'')+'</div></div></div>'}
function lpSwipe(box){var s=box.querySelector('.lps');if(!s)return;var D=box.querySelectorAll('.lpdots i'),N=box.querySelector('.lpn'),n=s.children.length;
 function cur(){return Math.round(s.scrollLeft/Math.max(1,s.clientWidth))}
 s.addEventListener('scroll',function(){var i=cur();[].forEach.call(D,function(d,k){d.className=k===i?'on':''});if(N)N.textContent=(i+1)+' / '+n},{passive:true});
 var pv=box.querySelector('.lpa-p'),nx=box.querySelector('.lpa-n');
 if(pv)pv.onclick=function(e){e.stopPropagation();s.scrollTo({left:((cur()-1+n)%n)*s.clientWidth,behavior:'smooth'})};
 if(nx)nx.onclick=function(e){e.stopPropagation();s.scrollTo({left:((cur()+1)%n)*s.clientWidth,behavior:'smooth'})};
 return cur}
function lpInit(g){[].forEach.call(g.querySelectorAll('.pc.lp'),function(c){var p=(window.__LP||[])[+c.dataset.i];if(!p)return;var cur=lpSwipe(c.querySelector('.lpc'));
 c.querySelector('.lps').addEventListener('click',function(){lpOpen(p,cur?cur():0)});c.querySelector('.lpv').onclick=function(){lpOpen(p,0)};var go=c.querySelector('.lpgo');if(go)go.onclick=function(){lpOpen(p,0,true)};c.querySelector('h3').onclick=function(){lpOpen(p,0)}});
 if(!window.__lpHash){window.__lpHash=1;var h=location.hash.match(/^#annonce-(.+)$/);if(h){var B=(window.__SD&&window.__SD.biens&&window.__SD.biens.biens)||window.__LP||[];var p=B.filter(function(x){return lpKey(x)===decodeURIComponent(h[1])})[0];if(p)setTimeout(function(){lpOpen(p,0)},300)}}}
function lpOpen(p,i0,mp){var P=lpPh(p),G=lpGps(p),k=lpKey(p),url=location.origin+location.pathname+'#annonce-'+k,m=document.createElement('div');m.className='lpm';
 var rows=[['Transaction',p.statut],['Catégorie',p.type],['Quartier / ville',p.quartier]];if(p.type!=='Terrain'){if(p.chambres)rows.push(['Chambres',p.chambres]);if(p.salons)rows.push(['Salons',p.salons])}if(lpSurf(p))rows.push(['Surface',lpSurf(p)]);
 m.innerHTML='<div class="lpm-ov"></div><div class="lpm-box" role="dialog" aria-modal="true" aria-label="'+lpE(p.titre)+'"><button type="button" class="lpm-x" aria-label="Fermer">✕</button><div class="lpm-g lpc">'+lpSlides(P,p)+'<span class="badge '+(p.statut==='À vendre'?'b-v':'b-l')+'">'+lpE(p.statut)+'</span></div>'+
 (P.length>1?'<div class="lpm-th">'+P.map(function(x,i){return '<img src="'+lpE(lpSrc(x))+'" alt="" data-t="'+i+'">'}).join('')+'</div>':'')+
 '<div class="lpm-b"><div class="eyebrow">LeProprio · SOGIP Immobilier</div><h3>'+lpE(p.titre)+'</h3><div class="lpm-pr">'+lpE(prixAff(p))+'</div><div class="lpm-k">'+rows.map(function(r){return '<div><small>'+lpE(r[0])+'</small><b>'+lpE(r[1])+'</b></div>'}).join('')+'</div>'+(G?'<div class="lpm-map"><button type="button" class="lpm-mo"><span class="lpm-pi" aria-hidden="true">📍</span><span><b>Voir l\'emplacement sur la carte</b><small>Appuyez pour localiser le bien</small></span></button><div class="lpm-ml"><a class="btn btn-sm" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(G)+'">Itinéraire</a><a class="btn btn-sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(G)+'">Ouvrir Google Maps</a></div></div>':'')+(p.description?'<div class="lpm-d">'+lpE(p.description)+'</div>':'')+
 '<div class="lpm-a"><a class="btn lpm-wa" target="_blank" rel="noopener" href="'+lpWa(p)+'">Contacter sur WhatsApp</a><button type="button" class="btn lpm-sh">Partager l\'annonce</button></div><button type="button" class="lnk lpm-sg">Signaler cette annonce</button></div></div>';
 document.body.appendChild(m);document.body.style.overflow='hidden';var g=m.querySelector('.lpm-g'),cur=lpSwipe(g),s=g.querySelector('.lps');
 if(i0&&s)requestAnimationFrame(function(){s.scrollLeft=i0*s.clientWidth});
 if(s)s.addEventListener('click',function(e){var im=e.target.closest('img');if(im&&window.gal)window.gal(P.map(lpSrc),p.titre,+im.dataset.gi)});
 [].forEach.call(m.querySelectorAll('.lpm-th img'),function(t){t.onclick=function(){s.scrollTo({left:+t.dataset.t*s.clientWidth,behavior:'smooth'})}});
 var mo=m.querySelector('.lpm-mo');if(mo){mo.onclick=function(){var f=document.createElement('iframe');f.title='Emplacement du bien';f.className='lpm-if';f.src='https://maps.google.com/maps?q='+G+'&z=16&t=h&hl='+(document.documentElement.lang==='en'?'en':'fr')+'&output=embed';mo.parentNode.replaceChild(f,mo)};if(mp){var mb=m.querySelector('.lpm-map');mo.click();setTimeout(function(){mb.scrollIntoView({block:'center',behavior:'smooth'})},280)}}
 try{history.replaceState(null,'','#annonce-'+k)}catch(e){}
 function cl(){m.remove();document.body.style.overflow='';try{history.replaceState(null,'',location.pathname+location.search+'#annonces')}catch(e){}document.removeEventListener('keydown',kd)}
 function kd(e){if(e.key==='Escape'&&!document.querySelector('.lbx'))cl()}document.addEventListener('keydown',kd);
 m.querySelector('.lpm-x').onclick=cl;m.querySelector('.lpm-ov').onclick=cl;
 m.querySelector('.lpm-sh').onclick=function(){var b=this,t=p.titre+' – '+prixAff(p);if(navigator.share){navigator.share({title:t,text:t,url:url}).catch(function(){})}else{var done=function(){b.textContent='Lien copié ✓';setTimeout(function(){b.textContent='Partager l\'annonce'},2000)};if(navigator.clipboard)navigator.clipboard.writeText(url).then(done,function(){prompt('Copiez le lien :',url)});else prompt('Copiez le lien :',url)}};
 m.querySelector('.lpm-sg').onclick=function(){cl();var sg=document.getElementById('m-signal');if(sg){var a=sg.querySelector('[name=annonce]');if(a)a.value=p.titre+' (réf. '+k+')';sg.classList.add('open');document.body.style.overflow='hidden'}}}

// Catalogue PDF téléchargeable (BTP, Énergie, Academy, LeProprio)
(function(){var P=[['[data-shop="data/btp.json"]','btp','data/btp.json','produits'],['[data-shop="data/energie.json"]','energie','data/energie.json','produits'],['[data-formations]','academy','data/formations.json','formations'],['[data-biens]','leproprio','data/biens.json','biens']];
function ld(s){return new Promise(function(ok,ko){if(document.querySelector('script[src="'+s+'"]'))return ok();var e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=ko;document.head.appendChild(e)})}
P.forEach(function(c){var box=document.querySelector(c[0]);if(!box)return;fetch(c[2]).then(function(r){return r.json()}).then(function(d){var L=d[c[3]]||[];if(!L.length)return;
var w=box.classList.contains('wrap')?box:box.querySelector('.wrap')||box,anc=w.querySelector('.center')||w.querySelector('.toolbar');var dv=document.createElement('div');dv.className='catdl';dv.innerHTML='<button type="button" class="catbtn"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14"/></svg><span>Télécharger le catalogue (PDF)</span></button>';
if(anc&&anc.classList.contains('center'))anc.appendChild(dv);else if(anc)anc.parentNode.insertBefore(dv,anc.nextSibling);else w.insertBefore(dv,w.firstChild);
var b=dv.querySelector('button'),sp=b.querySelector('span');b.onclick=function(){if(b.disabled)return;b.disabled=true;sp.textContent='Préparation du catalogue…';
ld('assets/cat/jspdf.min.js?v=1').then(function(){return ld('assets/cat/qrcode.js?v=1')}).then(function(){return ld('assets/cat/catalogue.js?v=2701010045')}).then(function(){return window.SGCatalogue(c[1],L)}).then(function(){sp.textContent='Catalogue téléchargé ✓';setTimeout(function(){sp.textContent='Télécharger le catalogue (PDF)';b.disabled=false},4000)}).catch(function(e){console.error(e);sp.textContent='Réessayer le téléchargement';b.disabled=false})}}).catch(function(){})})})();
