/* Localisation d'un bien LeProprio : lecture des coordonnées (GPS, lien Google Maps, X/Y d'un plan de masse) et bloc de saisie.
   Utilisé par le dépôt d'annonce (leproprio.html) et par l'espace admin. Valeur enregistrée : "latitude, longitude" (WGS 84). */
(function(){
var N='(-?\\d{1,3}(?:\\.\\d+)?)';
function r6(v){return Math.round(v*1e6)/1e6}
function enGuinee(a,o){return a>=7.1&&a<=12.8&&o>=-15.4&&o<=-7.5}
function point(a,o,sur){a=+a;o=+o;if(!isFinite(a)||!isFinite(o))return null;
 if(!sur){if(!enGuinee(a,o)){if(enGuinee(a,-o))o=-o;else if(enGuinee(o,a)){var t=a;a=o;o=t}else if(enGuinee(o,-a)){var u=a;a=o;o=-u}}}
 if(Math.abs(a)>90||Math.abs(o)>180||(!a&&!o))return null;return {lat:r6(a),lng:r6(o),guinee:enGuinee(a,o)}}
/* UTM (WGS 84, hémisphère nord) vers latitude / longitude */
function utm(X,Y,zone){var a=6378137,f=1/298.257223563,k0=.9996,e2=f*(2-f),ep=e2/(1-e2),x=X-500000,m=Y/k0,mu=m/(a*(1-e2/4-3*e2*e2/64-5*e2*e2*e2/256)),e1=(1-Math.sqrt(1-e2))/(1+Math.sqrt(1-e2));
 var p=mu+(3*e1/2-27*Math.pow(e1,3)/32)*Math.sin(2*mu)+(21*e1*e1/16-55*Math.pow(e1,4)/32)*Math.sin(4*mu)+(151*Math.pow(e1,3)/96)*Math.sin(6*mu)+(1097*Math.pow(e1,4)/512)*Math.sin(8*mu);
 var s=Math.sin(p),c=Math.cos(p),t=Math.tan(p),C=ep*c*c,T=t*t,n=a/Math.sqrt(1-e2*s*s),R=a*(1-e2)/Math.pow(1-e2*s*s,1.5),D=x/(n*k0);
 var lat=p-(n*t/R)*(D*D/2-(5+3*T+10*C-4*C*C-9*ep)*Math.pow(D,4)/24+(61+90*T+298*C+45*T*T-252*ep-3*C*C)*Math.pow(D,6)/720);
 var lng=(D-(1+2*T+C)*Math.pow(D,3)/6+(5-2*C+28*T-3*C*C+8*ep+24*T*T)*Math.pow(D,5)/120)/c;
 return {lat:lat*180/Math.PI,lng:lng*180/Math.PI+(zone*6-183)}}
function nb(s){s=String(s||'').replace(/[\s\u00a0\u202f']/g,'').replace(/[mM]$/,'');if(/,/.test(s)&&/\./.test(s))s=s.lastIndexOf(',')>s.lastIndexOf('.')?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');else s=s.replace(',','.');return /^\d+(\.\d+)?$/.test(s)?+s:NaN}
/* X et Y d'un plan de masse */
function plan(xs,ys,zone){var X=nb(xs),Y=nb(ys);if(isNaN(X)||isNaN(Y))return null;if(X>Y){var t=X;X=Y;Y=t}
 if(X<100000||X>900000||Y<700000||Y>1500000)return null;var g=utm(X,Y,+zone);return point(g.lat,g.lng,true)}
function lien(s){try{s=decodeURIComponent(s)}catch(e){}s=s.replace(/\+/g,' ');var m=s.match(new RegExp('!3d'+N+'!4d'+N))||s.match(new RegExp('[?&](?:q|ll|query|destination|daddr|center|sll)=(?:loc:)?\\s*'+N+'\\s*,\\s*'+N))||s.match(new RegExp('/(?:search|place|dir)/(?:[^/]*/)?'+N+'\\s*,\\s*'+N))||s.match(new RegExp('@'+N+','+N));return m?point(m[1],m[2],true):null}
/* Texte libre : renvoie {lat,lng} · {court:adresse} pour un lien raccourci · null si illisible */
function lire(s){s=String(s||'').replace(/[\u00a0\u202f]/g,' ').replace(/[\u2212\u2013]/g,'-').trim();if(!s)return null;
 var u=s.match(/https?:\/\/\S+/i);if(u){if(/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/kgs)/i.test(u[0]))return {court:u[0]};return lien(u[0])}
 if(/[°º]/.test(s)){var g=[],re=/(-)?(\d{1,3}(?:[.,]\d+)?)\s*[°º]\s*(?:(\d{1,2}(?:[.,]\d+)?)\s*['’′]\s*)?(?:(\d{1,2}(?:[.,]\d+)?)\s*(?:["”″]|''|’’)?\s*)?([NSEWO])?/gi,m;
  while((m=re.exec(s))&&g.length<2){var f=function(v){return v?+String(v).replace(',','.'):0},v=f(m[2])+f(m[3])/60+f(m[4])/3600,h=(m[5]||'').toUpperCase();if(m[1]||h==='S'||h==='W'||h==='O')v=-v;g.push({v:v,h:h})}
  if(g.length<2)return null;if(/[EWO]/.test(g[0].h)&&g[0].h)g.reverse();return point(g[0].v,g[1].v,!!(g[0].h&&g[1].h))}
 var z=s.match(/(?:zone\s*)?\b(28|29)\s*[NP]?\b/i),big=s.replace(/(\d)[ ](?=\d{3}(?!\d))/g,'$1').match(/\d{6,7}(?:[.,]\d+)?/g);
 if(big&&big.length>=2)return z?plan(big[0],big[1],z[1]):{plan:[big[0],big[1]]};
 var o=/\d\s*[WO]\b/i.test(s),d=/\d\.\d/.test(s)?s.match(/-?\d{1,3}\.\d+/g):(s.match(/-?\d{1,3},\d{2,}/g)||[]).map(function(x){return x.replace(',','.')});
 if(!d||d.length<2)return null;return point(d[0],o?-Math.abs(d[1]):d[1],false)}
function txt(p){return p.lat+', '+p.lng}
function ok(s){var m=String(s||'').match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);return m&&Math.abs(m[1])<=90&&Math.abs(m[2])<=180?{lat:+m[1],lng:+m[2]}:null}
function carte(p){return 'https://www.google.com/maps/search/?api=1&query='+p.lat+'%2C'+p.lng}
function cadre(p){return 'https://maps.google.com/maps?q='+p.lat+','+p.lng+'&z=17&t=h&hl='+(document.documentElement.lang==='en'?'en':'fr')+'&output=embed'}
var css='.gpsb .gpl{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;padding:10px 14px;border:1.5px solid #C9D6E8;border-radius:12px;background:#F3F7FD;color:#0B2545;font:inherit;font-weight:600;font-size:14.5px;cursor:pointer}.gpsb .gpl{text-wrap:balance}.gpsb .gpl:disabled{opacity:.6}.gpsb .gph{font-size:13px;line-height:1.5;color:#5A6B82;margin:0;font-weight:400}.gpsb .gpou{font-size:13px;color:#5A6B82;text-align:center;margin:0}.gpsb details{border:1.5px solid #E1E8F1;border-radius:12px;background:#fff}.gpsb summary{padding:13px 14px;font-weight:600;font-size:14.5px;color:#0B2545;cursor:pointer}.gpsb .gpd{padding:0 14px 14px;display:grid;gap:12px}.gpsb .gpxy{display:grid;grid-template-columns:1fr 1fr;gap:10px}.gpsb .gpxy label,.gpsb .gpz{display:grid!important;gap:5px;font-size:13.5px!important;font-weight:600;margin:0!important}.gpsb .gps-in{display:grid;gap:10px}.gpsb .gpr:empty{display:none}.gpsb .gpe{font-size:13.5px;line-height:1.5;color:#A3271B;background:#FDF1EF;border-radius:10px;padding:10px 12px;margin:0}.gpsb .gpk{border:1.5px solid #BFE3C6;border-radius:12px;overflow:hidden;background:#F3FBF5}.gpsb .gpk iframe{display:block;width:100%;height:230px;border:0;background:#E3EAF2}.gpsb .gpk div{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 14px;padding:10px 12px;font-size:13.5px;line-height:1.45;color:#1F5B2E;font-weight:600}.gpsb .gpk p{margin:0;padding:0 12px 12px;font-size:13px;line-height:1.5;color:#3F5468}.gpsb .gpk button{border:0;background:none;padding:6px 0;color:#A3271B;font:inherit;text-decoration:underline;cursor:pointer}';
var idn=0;
/* Bloc de saisie : box (vide), o = {name|k, valeur, api} */
function bloc(box,o){if(!document.getElementById('gpscss')){var st=document.createElement('style');st.id='gpscss';st.textContent=css;document.head.appendChild(st)}
 var id='gps'+(++idn);box.classList.add('gpsb');
 box.innerHTML='<div class="gps-in"><button type="button" class="gpl">📍 Je suis sur place : utiliser ma position</button><p class="gpou">ou</p><label class="gpz" for="'+id+'"><span>Coordonnées GPS ou lien Google Maps</span><input type="text" id="'+id+'" class="gpt" autocomplete="off" placeholder="Ex. 9.6412, -13.5784"></label><p class="gpou">ou</p><details><summary>J\'ai le plan de masse (X et Y)</summary><div class="gpd"><p class="gph">Dans le tableau des coordonnées du plan, recopiez le X et le Y d\'une seule borne.</p><div class="gpxy"><label><span>X</span><input type="text" inputmode="decimal" class="gpx" autocomplete="off" placeholder="Ex. 645 120"></label><label><span>Y</span><input type="text" inputmode="decimal" class="gpy" autocomplete="off" placeholder="Ex. 1 054 300"></label></div><label class="gpz"><span>Région du bien</span><select class="gpzs"><option value="28">Conakry, Kindia, Boké, Mamou, Labé (zone 28)</option><option value="29">Faranah, Kankan, Nzérékoré (zone 29)</option></select></label></div></details><div class="gpr" aria-live="polite"></div></div><input type="hidden" '+(o.k?'data-k="'+o.k+'"':'name="'+o.name+'"')+'>';
 var q=function(s){return box.querySelector(s)},T=q('.gpt'),H=q('input[type=hidden]'),R=q('.gpr'),X=q('.gpx'),Y=q('.gpy'),Z=q('.gpzs'),B=q('.gpl'),n=0,tm;
 function err(m){H.value='';R.innerHTML='';if(m){var p=document.createElement('p');p.className='gpe';p.textContent=m;R.appendChild(p)}box.dataset.err=m||'';if(T.setCustomValidity)T.setCustomValidity(m||'')}
 function vide(){T.value=X.value=Y.value='';err('')}
 function pose(p){err('');H.value=txt(p);R.innerHTML='<div class="gpk"><iframe title="Carte" src="'+cadre(p)+'"></iframe><div><span>✓ Emplacement trouvé</span><button type="button">Retirer</button></div><p>'+(p.guinee===false?'Attention : ce point n\'est pas en Guinée. ':'')+'Vérifiez que l\'épingle est au bon endroit. Cet emplacement sera visible sur l\'annonce.</p></div>';R.querySelector('button').onclick=vide}
 var ILL="Coordonnées non reconnues. Exemple : 9.6412, -13.5784. Dans Google Maps, restez appuyé sur l'endroit, puis copiez les chiffres affichés.";
 function lis(){var s=T.value.trim(),k=++n;if(!s)return err('');var p=lire(s);
  if(p&&p.plan){q('details').open=true;X.value=p.plan[0];Y.value=p.plan[1];T.value='';return xy()}
  if(p&&p.court){err('Lecture du lien…');fetch((o.api||'')+'/api/gps?u='+encodeURIComponent(p.court)).then(function(r){return r.json()}).then(function(j){if(k!==n)return;var g=ok(j.gps);if(g){g.guinee=enGuinee(g.lat,g.lng);T.value=j.gps;pose(g)}else err("Ce lien ne donne pas la position exacte. Ouvrez-le, restez appuyé sur l'endroit, puis copiez les chiffres affichés.")}).catch(function(){if(k===n)err('Lien non lu. Vérifiez votre connexion ou collez les coordonnées.')});return}
  if(p)pose(p);else err(ILL)}
 function xy(){n++;if(!X.value.trim()&&!Y.value.trim())return err('');if(!X.value.trim()||!Y.value.trim())return err('Indiquez le X et le Y de la même borne.');T.value='';var p=plan(X.value,Y.value,Z.value);if(p&&p.guinee)pose(p);else err('Ces X et Y ne correspondent pas à un point en Guinée. Vérifiez les chiffres et la région.')}
 T.addEventListener('input',function(){clearTimeout(tm);X.value=Y.value='';if(T.setCustomValidity)T.setCustomValidity('');tm=setTimeout(lis,700)});T.addEventListener('change',function(){clearTimeout(tm);lis()});
 [X,Y].forEach(function(i){i.addEventListener('change',xy)});Z.addEventListener('change',function(){if(X.value||Y.value)xy()});
 if(!navigator.geolocation)B.style.display='none';
 B.onclick=function(){var t=B.textContent;B.disabled=true;B.textContent='Recherche de votre position…';navigator.geolocation.getCurrentPosition(function(g){B.disabled=false;B.textContent=t;n++;var p=point(g.coords.latitude,g.coords.longitude,true);if(!p)return;X.value=Y.value='';T.value=txt(p);pose(p)},function(e){B.disabled=false;B.textContent=t;n++;err(e.code===1?"L'accès à votre position est refusé. Autorisez la localisation dans votre téléphone, ou collez les coordonnées.":'Position introuvable. Réessayez dehors, ou collez les coordonnées.')},{enableHighAccuracy:true,timeout:20000,maximumAge:0})};
 if(o.valeur){T.value=o.valeur;lis()}
 return {vider:vide}}
window.SGGPS={lire:lire,plan:plan,ok:ok,txt:txt,carte:carte,cadre:cadre,bloc:bloc};
var f=document.querySelector('form[name="leproprio-annonce"] [data-gps]');if(f)bloc(f,{name:'gps'});
})();
