/* Catalogue PDF — SOGIP Group. Génère un catalogue A4 aux couleurs de chaque page. */
(function(){
var BR={
 btp:{nom:'SOGIP BTP',titre:'Matériaux & quincaillerie',sous:'Bâtiment & travaux publics — boutique en ligne',logo:'assets/btp.png',dark:true,b1:'#0B2446',b2:'#14386A',acc:'#C9972B',kind:'prod',unite:['produit','produits'],fic:'SOGIP-BTP'},
 energie:{nom:'SOGIP Énergie · Soleil Guinée',titre:'Équipements énergétiques',sous:'Solaire, batteries, onduleurs et kits — boutique en ligne',logo:'assets/energie_h.png',b1:'#0B5E37',b2:'#1FA35B',acc:'#FF8A1F',kind:'prod',unite:['produit','produits'],fic:'SOGIP-Energie'},
 academy:{nom:'SOGIP Academy · Cef Conseil',titre:'Catalogue des formations',sous:"Cabinet d'études, de formation et de conseil",logo:'assets/cef_h.png',dark:true,b1:'#0B2446',b2:'#1E4F91',acc:'#C9972B',kind:'form',unite:['formation','formations'],fic:'SOGIP-Academy'},
 leproprio:{nom:'LeProprio · SOGIP Immobilier',titre:'Biens disponibles',sous:'Votre immobilier, votre décision',logo:'assets/immo.png',b1:'#1650B8',b2:'#2E9E45',acc:'#2E9E45',accL:'#B9F0C3',kind:'bien',unite:['bien','biens'],fic:'LeProprio'}
};
var MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
var W=210,H=297,M=14;
function grp(v){return String(v==null?'':v).replace(/\d+/g,function(d){return d.length>3?d.replace(/\B(?=(\d{3})+(?!\d))/g,' '):d})}
function prix(x){var v=grp(x.prix).trim();if(!v)return '';return /^[\d ]+$/.test(v)?v+' '+({USD:'$ US',CAD:'$ CA',EUR:'€',XOF:'F CFA'}[x.devise]||'GNF'):v}
function clean(s){return String(s==null?'':s).replace(/^[\s•\-–·]+/,'').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}️]/gu,'').replace(/\t/g,' ').trim()}
function b64(buf){var s='',a=new Uint8Array(buf),i;for(i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)}
function img(src){return new Promise(function(ok){if(!src)return ok(null);var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=src})}
function cover(im,w,h){var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);var r=Math.max(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*r,ih=im.naturalHeight*r;x.drawImage(im,(w-iw)/2,(h-ih)/2,iw,ih);return c.toDataURL('image/jpeg',.86)}
function png(im){var c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);return c.toDataURL('image/png')}
function hex(h){h=h.replace('#','');return [parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)]}
function mix(h,t){var a=hex(h);return '#'+a.map(function(v){return ('0'+Math.round(v+(255-v)*t).toString(16)).slice(-2)}).join('')}
function tint(h,t){return mix(h,t)}

window.SGCatalogue=function(key,items){
 var B=BR[key];if(!B)return Promise.reject('marque');
 var J=window.jspdf.jsPDF,doc=new J({unit:'mm',format:'a4',compress:true});
 var ctc={};
 var base=location.origin+'/';
 return Promise.all([
  Promise.all(['Regular','SemiBold','Bold'].map(function(w){return fetch('assets/cat/Outfit-'+w+'.ttf').then(function(r){return r.arrayBuffer()}).then(function(b){doc.addFileToVFS('O-'+w+'.ttf',b64(b));doc.addFont('O-'+w+'.ttf','O',w==='Regular'?'normal':w==='Bold'?'bold':'semibold')})})),
  fetch('data/textes.json').then(function(r){return r.json()}).then(function(d){ctc=d.contacts||{}}).catch(function(){}),
  img(B.logo),img('assets/group.png'),
  Promise.all(items.map(function(x){var s=(x.photos&&x.photos[0])||x.image;return B.kind==='form'?null:img(s)}))
 ]).then(function(R){
  var LOGO=R[2]?png(R[2]):null,LR=R[2]?R[2].naturalWidth/R[2].naturalHeight:3,GRP=R[3]?png(R[3]):null,GR=R[3]?R[3].naturalWidth/R[3].naturalHeight:3.2,IM=R[4];
  var tel=ctc.telephone||'+224 620 52 12 49',mail=ctc.email||'sogipgroup@gmail.com',adr=ctc.adresse||'Conakry, Guinée',wa=ctc.whatsapp||'224620521249';
  var url=location.origin.replace(/^https?:\/\//,'')+location.pathname.replace(/\.html$/,'');
  var d=new Date(),ed='Édition '+MOIS[d.getMonth()]+' '+d.getFullYear();
  function F(w,s,c){doc.setFont('O',w);doc.setFontSize(s);if(c)doc.setTextColor(c)}
  function fill(c){doc.setFillColor(c)}
  function op(a){doc.setGState(new doc.GState({opacity:a}))}
  function spaced(t,x,y,cs,al){var w=doc.getTextWidth(t)+cs*(t.length-1);if(al==='center')x-=w/2;else if(al==='right')x-=w;doc.text(t,x,y,{charSpace:cs});return w}
  function logoBox(x,y,h,maxw){var w=h*LR;if(maxw&&w>maxw){w=maxw;h=w/LR}doc.addImage(LOGO,'PNG',x,y,w,h,'logo','FAST');return w}

  // ---------- Couverture ----------
  fill(B.b1);doc.rect(0,0,W,H,'F');
  op(.16);fill(B.b2);doc.circle(W+10,40,95,'F');fill(B.acc);doc.circle(-30,H-40,80,'F');op(.08);fill('#ffffff');doc.circle(W-20,H-95,40,'F');op(1);
  fill(B.acc);doc.rect(M,M,3,40,'F');
  // carte logo
  var lw=Math.min(150,62*LR),lh=lw/LR,cw=lw+28,ch=lh+24,cx=(W-cw)/2,cy=48;
  if(!B.dark){fill('#ffffff');doc.roundedRect(cx,cy,cw,ch,6,6,'F')}
  if(LOGO)doc.addImage(LOGO,'PNG',(W-lw)/2,cy+12,lw,lh,'logo','FAST');
  var ty=cy+ch+30;
  F('semibold',10,B.accL||B.acc);spaced('CATALOGUE',W/2,ty,2.6,'center');
  F('bold',34,'#ffffff');var tl=doc.splitTextToSize(B.titre,W-2*M-10);doc.text(tl,W/2,ty+16,{align:'center',lineHeightFactor:1.1});
  var y2=ty+16+(tl.length-1)*14+10;
  F('normal',12,mix(B.b1,.7));doc.text(B.sous,W/2,y2,{align:'center'});
  fill(B.acc);doc.rect(W/2-15,y2+8,30,.9,'F');
  // chiffres
  var cats={};items.forEach(function(x){cats[clean(x.categorie||x.type||'')||'Autres']=1});var nc=Object.keys(cats).length;
  var st=[[String(items.length),items.length>1?B.unite[1]:B.unite[0]],[String(nc),key==='academy'?(nc>1?'départements':'département'):key==='leproprio'?(nc>1?'catégories':'catégorie'):(nc>1?'catégories':'catégorie')]];
  var sy=y2+30;st.forEach(function(s,i){var x=W/2+(i?22:-22);F('bold',26,'#ffffff');doc.text(s[0],x,sy,{align:'center'});F('normal',9,mix(B.b1,.6));doc.text(s[1].toUpperCase(),x,sy+6,{align:'center',charSpace:.8})});
  op(.35);doc.setDrawColor('#ffffff');doc.setLineWidth(.2);doc.line(W/2,sy-9,W/2,sy+7);op(1);
  F('normal',10,mix(B.b1,.6));doc.text(ed,W/2,sy+24,{align:'center'});
  // bandeau bas
  fill('#ffffff');doc.rect(0,H-38,W,38,'F');fill(B.acc);doc.rect(0,H-38,W,1.2,'F');
  if(GRP)doc.addImage(GRP,'PNG',M,H-30,22*GR>70?70:22*GR,(22*GR>70?70/GR:22),'grp','FAST');
  F('bold',11,B.b1);doc.text(url.split('/')[0],W-M,H-24,{align:'right'});
  F('normal',8.5,'#5A6B82');doc.text(tel+'   ·   '+mail,W-M,H-18,{align:'right'});doc.text(adr,W-M,H-13,{align:'right'});

  // ---------- Pages intérieures ----------
  var page=1,y=0;
  function head(){doc.addPage();page++;fill(B.b1);doc.rect(0,0,W,22,'F');fill(B.acc);doc.rect(0,22,W,.9,'F');
   var lw2;if(B.dark){lw2=logoBox(M,4,14,48)}else{var hh=10,ww=Math.min(hh*LR,46);hh=ww/LR;fill('#ffffff');doc.roundedRect(M-2,4,ww+8,14,3,3,'F');doc.addImage(LOGO,'PNG',M+2,4+(14-hh)/2,ww,hh,'logo','FAST')}
   F('semibold',11,'#ffffff');doc.text(B.titre,W-M,11.5,{align:'right'});F('normal',8,mix(B.b1,.6));doc.text(B.nom,W-M,16.5,{align:'right'});y=32}
  function foot(){}
  function need(h){if(y+h>H-18){head();return true}return false}
  function section(t,n,mh){need(16+(mh||30));F('bold',15,B.b1);doc.text(t,M,y+6);F('semibold',8.5,B.acc);doc.text(n+' '+(n>1?B.unite[1]:B.unite[0]).toUpperCase(),W-M,y+6,{align:'right',charSpace:.6});
   fill(B.acc);doc.rect(M,y+9,24,1,'F');doc.setDrawColor('#E6EAF0');doc.setLineWidth(.25);doc.line(M+26,y+9.5,W-M,y+9.5);y+=16}
  function pill(t,x,yy,bg,fg){F('semibold',7,fg);var w=doc.getTextWidth(t)+5;fill(bg);doc.roundedRect(x,yy-3.6,w,5.2,2.6,2.6,'F');doc.text(t,x+2.5,yy);return w}

  // regroupement par catégorie, ordre d'apparition
  var G=[],idx={};items.forEach(function(x,i){var c=clean(key==='leproprio'?(x.type||'Autres biens'):(x.categorie||''))||(key==='academy'?'Autres formations':'Autres produits');if(!(c in idx)){idx[c]=G.length;G.push({t:c,L:[]})}G[idx[c]].L.push(i)});

  head();
  if(B.kind==='form'){
   G.forEach(function(g){section(g.t,g.L.length,40);g.L.forEach(function(i){var x=items[i];
    var ds=doc.splitTextToSize(clean(x.desc||x.description||''),W-2*M-62).slice(0,3);F('bold',12);var tt=doc.splitTextToSize(clean(x.titre),W-2*M-62).slice(0,2);
    var h=16+tt.length*5.2+(ds.length?ds.length*3.9+3:0)+(x.formateur?5:0);h=Math.max(h,34);need(h+5);
    fill('#ffffff');doc.setDrawColor('#E6EAF0');doc.setLineWidth(.3);doc.roundedRect(M,y,W-2*M,h,3,3,'FD');fill(B.acc);doc.rect(M,y+3,1.4,h-6,'F');
    var px=M+6,ty2=y+8,ty3=x.type||'Permanente';var pw=pill(ty3.toUpperCase(),px,ty2,tint(B.b2,.85),B.b2);if(x.mode)pill(String(x.mode).toUpperCase(),px+pw+2,ty2,'#F1F4F8','#5A6B82');
    F('bold',12,'#1E2A3A');doc.text(tt,px,ty2+7.5,{lineHeightFactor:1.15});var yy=ty2+7.5+(tt.length-1)*5.2+5.5;
    var meta=[x.duree&&('Durée : '+x.duree),x.session&&('Session : '+x.session),x.places&&(x.places+' places')].filter(Boolean).join('   ·   ');F('semibold',8.5,B.b2);if(meta){doc.text(meta,px,yy);yy+=4.6}
    if(x.formateur){F('normal',8.5,'#5A6B82');doc.text('Formateur : '+clean(x.formateur),px,yy);yy+=4.6}
    if(ds.length){F('normal',8.5,'#5A6B82');doc.text(ds,px,yy+0.5,{lineHeightFactor:1.35})}
    // colonne droite
    var rx=W-M-50;doc.setDrawColor('#E6EAF0');doc.line(rx-4,y+5,rx-4,y+h-5);
    var pr=prix(x);F('normal',7.5,'#5A6B82');doc.text(ty3==='Sur commande'?'TARIF':'PRIX',rx,y+10,{charSpace:.6});F('bold',pr.length>16?11:13.5,B.b1);doc.text(ty3==='Sur commande'&&!pr?'Sur devis':(pr||'Nous consulter'),rx,y+16.5,{maxWidth:48});
    var s=x.statut||'Inscriptions ouvertes',on=s==='Inscriptions ouvertes';pill(s.toUpperCase(),rx,y+25,on?tint(B.acc,.8):'#F1F4F8',on?B.b1:'#5A6B82');
    y+=h+5})});
  }else{
   var cw2=(W-2*M-6)/2,ih=key==='leproprio'?52:50;
   G.forEach(function(g){section(g.t,g.L.length,ih+40);var col=0,rowH=0,ry=y;
    g.L.forEach(function(i,k){var x=items[i];
     F('bold',11.5);var tt=doc.splitTextToSize(clean(x.nom||x.titre),cw2-10).slice(0,2);
     var ds=doc.splitTextToSize(clean(x.description||''),cw2-10).slice(0,3);
     var info='';if(key==='leproprio'){var ter=/terrain/i.test((x.type||'')+' '+(x.titre||''));info=[x.quartier,!ter&&x.chambres&&(x.chambres+' ch.'),!ter&&x.salons&&(x.salons+' salon'+(x.salons>1?'s':'')),x.surface&&(grp(x.surface)+' m²')].filter(Boolean).join('  ·  ')}
     var h=ih+10+tt.length*5+(info?5:0)+(ds.length?ds.length*3.8+2:0)+14;
     if(col===0){rowH=h;var nh=h;if(k+1<g.L.length){var x2=items[g.L[k+1]];F('bold',11.5);var t2=doc.splitTextToSize(clean(x2.nom||x2.titre),cw2-10).slice(0,2),d2=doc.splitTextToSize(clean(x2.description||''),cw2-10).slice(0,3);nh=Math.max(h,ih+10+t2.length*5+(key==='leproprio'?5:0)+(d2.length?d2.length*3.8+2:0)+14)}rowH=nh;need(rowH+6);ry=y}
     var cx2=M+col*(cw2+6);
     fill('#ffffff');doc.setDrawColor('#E6EAF0');doc.setLineWidth(.3);doc.roundedRect(cx2,ry,cw2,rowH,3,3,'FD');
     // image
     doc.saveGraphicsState();doc.roundedRect(cx2,ry,cw2,ih,3,3,null);doc.rect(cx2,ry+3,cw2,ih-3,null);doc.clip();doc.discardPath();
     if(IM[i]){doc.addImage(cover(IM[i],880,Math.round(880*ih/cw2)),'JPEG',cx2,ry,cw2,ih,undefined,'FAST')}else{fill(tint(B.b1,.9));doc.rect(cx2,ry,cw2,ih,'F');if(LOGO){op(B.dark?1:.55);if(B.dark){fill(B.b1);doc.rect(cx2,ry,cw2,ih,'F')}var lw3=Math.min(cw2*.55,ih*.5*LR);doc.addImage(LOGO,'PNG',cx2+(cw2-lw3)/2,ry+(ih-lw3/LR)/2,lw3,lw3/LR,'logo','FAST');op(1)}}
     doc.restoreGraphicsState();
     var tag=key==='leproprio'?(x.statut||''):'';if(tag)pill(tag.toUpperCase(),cx2+4,ry+7,B.acc,'#ffffff');
     var yy=ry+ih+7;
     F('bold',11.5,'#1E2A3A');doc.text(tt,cx2+5,yy,{lineHeightFactor:1.12});yy+=tt.length*5;
     if(info){F('semibold',8.5,B.b2);doc.text(info,cx2+5,yy,{maxWidth:cw2-10});yy+=5}
     if(ds.length){F('normal',8.3,'#5A6B82');doc.text(ds,cx2+5,yy,{lineHeightFactor:1.35})}
     var pr=prix(x);doc.setDrawColor('#EEF1F5');doc.line(cx2+5,ry+rowH-11,cx2+cw2-5,ry+rowH-11);
     F('bold',12,B.b1);doc.text(pr||'Prix sur demande',cx2+5,ry+rowH-4.2,{maxWidth:cw2-10});
     if(col===1||k===g.L.length-1){y=ry+rowH+6;col=0}else col=1;
    });
   });
  }

  // ---------- Page contact ----------
  doc.addPage();page++;fill(B.b1);doc.rect(0,0,W,H,'F');op(.14);fill(B.b2);doc.circle(-20,60,90,'F');fill(B.acc);doc.circle(W+20,H-30,70,'F');op(1);
  var yc=56;
  if(B.dark){logoBox((W-Math.min(110,40*LR))/2,yc-30,40,110)}else{var lw4=Math.min(100,34*LR),lh4=lw4/LR;fill('#ffffff');doc.roundedRect((W-lw4-20)/2,yc-34,lw4+20,lh4+16,5,5,'F');doc.addImage(LOGO,'PNG',(W-lw4)/2,yc-26,lw4,lh4,'logo','FAST');yc+=lh4-30}
  yc+=34;F('semibold',10,B.accL||B.acc);spaced(key==='academy'?'INSCRIPTIONS & RENSEIGNEMENTS':key==='leproprio'?'VISITES & RENSEIGNEMENTS':'COMMANDES & DEVIS',W/2,yc,2,'center');
  F('bold',26,'#ffffff');doc.text(key==='academy'?'Inscrivez-vous en ligne':key==='leproprio'?'Un bien vous intéresse ?':'Passez commande',W/2,yc+14,{align:'center'});
  F('normal',11,mix(B.b1,.72));doc.text(doc.splitTextToSize(key==='academy'?"Scannez le code pour voir les sessions ouvertes et vous inscrire, ou contactez-nous directement.":key==='leproprio'?'Scannez le code pour voir toutes les annonces à jour, ou contactez-nous pour organiser une visite.':'Scannez le code pour voir le catalogue à jour et demander un devis, ou contactez-nous directement.',130),W/2,yc+24,{align:'center',lineHeightFactor:1.4});
  // QR
  var qs=56,qx=(W-qs)/2,qy=yc+42;fill('#ffffff');doc.roundedRect(qx-6,qy-6,qs+12,qs+12,4,4,'F');
  if(window.qrcode){var q=qrcode(0,'M');q.addData('https://'+url);q.make();var n=q.getModuleCount(),cs=qs/n;fill('#0B1A2E');for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))doc.rect(qx+c*cs,qy+r*cs,cs+.02,cs+.02,'F')}
  F('semibold',9,mix(B.b1,.7));doc.text(url,W/2,qy+qs+14,{align:'center'});
  var rows=[['WhatsApp / Téléphone',tel],['E-mail',mail],['Adresse',adr]],ry2=qy+qs+30;
  rows.forEach(function(r,i){var x=M+8+i*((W-2*M-16)/3),w=(W-2*M-16)/3;F('normal',7.5,B.accL||B.acc);doc.text(r[0].toUpperCase(),x+w/2,ry2,{align:'center',charSpace:.6});F('semibold',10,'#ffffff');doc.text(doc.splitTextToSize(r[1],w-4),x+w/2,ry2+6,{align:'center'})});
  doc.link(qx,qy,qs,qs,{url:'https://'+url});doc.link(M,ry2-4,(W-2*M)/3,12,{url:'https://wa.me/'+wa});
  fill('#ffffff');doc.rect(0,H-20,W,20,'F');if(GRP)doc.addImage(GRP,'PNG',M,H-16,12*GR,12,'grp','FAST');F('normal',8,'#5A6B82');doc.text('Une entreprise de SOGIP Group  ·  '+url.split('/')[0],W-M,H-8.5,{align:'right'});

  // pieds de page des pages intérieures
  var N=doc.getNumberOfPages();for(var p=2;p<N;p++){doc.setPage(p);doc.setDrawColor('#E6EAF0');doc.setLineWidth(.3);doc.line(M,H-13,W-M,H-13);F('normal',7.5,'#8794A7');doc.text(url+'   ·   '+tel+'   ·   '+mail,M,H-8);F('semibold',7.5,B.b1);doc.text(p+' / '+N,W-M,H-8,{align:'right'})}
  doc.setProperties({title:'Catalogue — '+B.nom,author:'SOGIP Group',subject:B.titre,creator:'sogipgroup.com'});
  var fn='Catalogue-'+B.fic+'-'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'.pdf';
  if(window.__SGCAT_TEST)return doc.output('datauristring');
  doc.save(fn);return fn;
 });
};
})();
