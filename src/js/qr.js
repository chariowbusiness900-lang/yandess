Y.run(function(a,P){var t=Y.t,ty=P.k||'url',col='#0b0b0c',cur=null,$=function(i){return document.getElementById(i)};
/* --- encodeur QR (octets, correction M, versions 1 à 10) --- */
var EX=[],LG=[];(function(){var x=1;for(var i=0;i<255;i++){EX[i]=x;LG[x]=i;x<<=1;if(x&256)x^=285}for(i=255;i<512;i++)EX[i]=EX[i-255]})();
function gm(x,y){return x&&y?EX[LG[x]+LG[y]]:0}
function rs(d,n){var g=[1],i,j;for(i=0;i<n;i++){var h=g.concat([0]);for(j=0;j<g.length;j++){h[j+1]^=gm(g[j],EX[i])}g=h}var r=[];for(i=0;i<n;i++)r.push(0);d.forEach(function(b){var k=b^r[0];r.shift();r.push(0);for(var j=0;j<n;j++)r[j]^=gm(g[j+1],k)});return r}
var TB=[[26,10,1],[44,16,1],[70,26,1],[100,18,2],[134,24,2],[172,16,4],[196,18,4],[242,22,4],[292,22,5],[346,26,5]],AL=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
function enc(s){var by=Array.from(new TextEncoder().encode(s)),v,i,T;for(v=1;v<=10;v++){T=TB[v-1];if(4+(v<10?8:16)+8*by.length<=8*(T[0]-T[1]*T[2]))break}if(v>10)return null;
var dc=T[0]-T[1]*T[2],bits=[],pu=function(x,n){for(var i=n-1;i>=0;i--)bits.push((x>>i)&1)};pu(4,4);pu(by.length,v<10?8:16);by.forEach(function(b){pu(b,8)});for(i=0;i<4&&bits.length<dc*8;i++)bits.push(0);while(bits.length%8)bits.push(0);var cw=[];for(i=0;i<bits.length;i+=8){var q=0;for(var j=0;j<8;j++)q=q*2+bits[i+j];cw.push(q)}for(i=0;cw.length<dc;i++)cw.push(i%2?17:236);
var nb=T[2],sh=nb-T[0]%nb,bl=[],ec=[],p=0;for(i=0;i<nb;i++){var len=Math.floor(T[0]/nb)+(i<sh?0:1)-T[1],d=cw.slice(p,p+len);p+=len;bl.push(d);ec.push(rs(d,T[1]))}
var fin=[],mx=bl[bl.length-1].length;for(i=0;i<mx;i++)bl.forEach(function(b){if(i<b.length)fin.push(b[i])});for(i=0;i<T[1];i++)ec.forEach(function(e){fin.push(e[i])});
var N=17+4*v,M=[],F=[];for(i=0;i<N;i++){M.push(new Array(N).fill(0));F.push(new Array(N).fill(0))}
function sf(x,y,d){if(x>=0&&y>=0&&x<N&&y<N){M[y][x]=d?1:0;F[y][x]=1}}
function fp(cx,cy){for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){var m=Math.max(Math.abs(dx),Math.abs(dy));sf(cx+dx,cy+dy,m!=2&&m!=4)}}
fp(3,3);fp(N-4,3);fp(3,N-4);
function ap(cx,cy){for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)sf(cx+dx,cy+dy,Math.max(Math.abs(dx),Math.abs(dy))!=1)}
var ps=AL[v-1];ps.forEach(function(r,ri){ps.forEach(function(c,ci){if((ri==0&&ci==0)||(ri==0&&ci==ps.length-1)||(ri==ps.length-1&&ci==0))return;ap(c,r)})});
for(i=0;i<N;i++){sf(6,i,i%2==0);sf(i,6,i%2==0)}fp(3,3);fp(N-4,3);fp(3,N-4);
function fmt(mk){var dt=mk,r=dt<<10,k;for(k=14;k>=10;k--)if((r>>k)&1)r^=1335<<(k-10);var b=((dt<<10)|r)^21522,g=function(i){return(b>>i)&1};
for(i=0;i<6;i++)sf(8,i,g(i));sf(8,7,g(6));sf(8,8,g(7));sf(7,8,g(8));for(i=9;i<15;i++)sf(14-i,8,g(i));for(i=0;i<8;i++)sf(N-1-i,8,g(i));for(i=8;i<15;i++)sf(8,N-15+i,g(i));sf(8,N-8,1)}
fmt(0);
if(v>=7){var r=v;for(i=0;i<12;i++)r=(r<<1)^((r>>11)*7973);var vb=(v<<12)|r;for(i=0;i<18;i++){var bt=(vb>>i)&1,x=N-11+i%3,y=Math.floor(i/3);sf(x,y,bt);sf(y,x,bt)}}
var db=[];fin.forEach(function(c){for(var i=7;i>=0;i--)db.push((c>>i)&1)});var k2=0,up=1;
for(var x=N-1;x>0;x-=2){if(x==6)x=5;for(var vi=0;vi<N;vi++){var y=up?N-1-vi:vi;for(var j=0;j<2;j++){var xx=x-j;if(!F[y][xx]){M[y][xx]=k2<db.length?db[k2]:0;k2++}}}up=1-up}
var MK=[function(i,j){return(i+j)%2==0},function(i){return i%2==0},function(i,j){return j%3==0},function(i,j){return(i+j)%3==0},function(i,j){return(Math.floor(i/2)+Math.floor(j/3))%2==0},function(i,j){return(i*j)%2+(i*j)%3==0},function(i,j){return((i*j)%2+(i*j)%3)%2==0},function(i,j){return((i+j)%2+(i*j)%3)%2==0}];
function ap2(mk){for(var y=0;y<N;y++)for(var x=0;x<N;x++)if(!F[y][x]&&MK[mk](y,x))M[y][x]^=1}
function pen(){var s=0,y,x,dk=0;for(y=0;y<N;y++)for(x=0;x<N;x++)dk+=M[y][x];
for(var z=0;z<2;z++){for(y=0;y<N;y++){var run=1;for(x=1;x<=N;x++){var cu=z?M[x<N?x:0][y]:M[y][x<N?x:0],pr=z?M[x-1][y]:M[y][x-1];if(x<N&&cu==pr)run++;else{if(run>=5)s+=run-2;run=1}}}}
for(y=0;y<N-1;y++)for(x=0;x<N-1;x++){var c=M[y][x];if(c==M[y][x+1]&&c==M[y+1][x]&&c==M[y+1][x+1])s+=3}
var pa=[1,0,1,1,1,0,1,0,0,0,0],pb=[0,0,0,0,1,0,1,1,1,0,1];for(y=0;y<N;y++)for(x=0;x<=N-11;x++){var h1=1,h2=1,v1=1,v2=1;for(var q=0;q<11;q++){if(M[y][x+q]!=pa[q])h1=0;if(M[y][x+q]!=pb[q])h2=0;if(M[x+q][y]!=pa[q])v1=0;if(M[x+q][y]!=pb[q])v2=0}s+=40*(h1+h2+v1+v2)}
s+=Math.max(0,Math.ceil(Math.abs(dk*20-N*N*10)/(N*N))-1)*10;return s}
var best=-1,bs=1e9,sv;for(var m=0;m<8;m++){ap2(m);fmt(m);var p2=pen();if(p2<bs){bs=p2;best=m}ap2(m)}ap2(best);fmt(best);return M}
window.YQ=enc;
/* --- interface --- */
a.innerHTML='<div class=seg id=ty></div><div id=fl></div><div class=lb>'+t('Couleur','Color')+'</div><div class=seg id=co></div><div id=o></div>';
Y.seg($('ty'),[['url',t('Lien ou texte','Link or text')],['wa','WhatsApp'],['wifi','Wi-Fi']],ty,function(k){ty=k;draw();go()});
Y.seg($('co'),[['#0b0b0c',t('Noir','Black')],['#c4170f',t('Rouge','Red')]],col,function(k){col=k;go()});
function draw(){$('fl').innerHTML=ty=='url'?'<div class=fld><label for=tx>'+t('Ton lien ou ton texte','Your link or text')+'</label><textarea class=in id=tx rows=3 style="min-height:90px">'+(P.v||'')+'</textarea></div>':ty=='wa'?Y.inp('ph',t('Ton numéro WhatsApp, avec l’indicatif du pays','Your WhatsApp number, with country code'),P.p||'22890000000',null,{m:'tel'})+'<div class=echo>'+t('Exemple Togo : 228 suivi du numéro, sans le +','Example Togo: 228 followed by the number, no +')+'</div><div class=fld><label for=ms>'+t('Message déjà écrit (facultatif)','Pre-written message (optional)')+'</label><input class=in id=ms style="font-size:17px" value="'+t('Bonjour, je voudrais passer une commande.','Hello, I would like to place an order.')+'"></div>':'<div class=fld><label for=ss>'+t('Nom du Wi-Fi','Wi-Fi name')+'</label><input class=in id=ss style="font-size:17px"></div><div class=fld><label for=pw>'+t('Mot de passe du Wi-Fi','Wi-Fi password')+'</label><input class=in id=pw style="font-size:17px"></div>'}
function txt(){if(ty=='url')return $('tx').value.trim();if(ty=='wa'){var d=$('ph').value.replace(/[^0-9]/g,'');return d?'https://wa.me/'+d+($('ms').value.trim()?'?text='+encodeURIComponent($('ms').value.trim()):''):''}var e=function(s){return s.replace(/([\\;,:"])/g,'\\$1')};return $('ss').value?'WIFI:T:'+($('pw').value?'WPA':'nopass')+';S:'+e($('ss').value)+';P:'+e($('pw').value)+';;':''}
function go(){var s=txt(),o=$('o');cur=null;if(!s){o.innerHTML='';return}var M=enc(s);if(!M){o.innerHTML='<p class=err>'+t('Ce texte est trop long pour un QR Code simple (maximum environ 210 caractères).','This text is too long for a simple QR code (about 210 characters max).')+'</p>';return}
var n=M.length,d='';M.forEach(function(r,y){var x=0;while(x<n){if(r[x]){var e=x;while(e<n&&r[e])e++;d+='M'+(x+4)+' '+(y+4)+'h'+(e-x)+'v1h-'+(e-x)+'z';x=e}else x++}});
var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="'+d+'" fill="'+col+'"/></svg>';cur={M:M,svg:svg};
o.innerHTML='<div class=qr>'+svg+'</div><div class=btns><button class=btn id=dp>'+t('Télécharger (PNG)','Download (PNG)')+'</button><button class="btn k" id=ds>SVG</button><button class="btn g" id=pr>'+t('Imprimer','Print')+'</button></div><p class=echo>'+t('Teste-le avec l’appareil photo de ton téléphone avant de l’imprimer ou de le partager.','Test it with your phone camera before printing or sharing it.')+'</p>';
$('dp').onclick=function(){var px=Math.floor(1024/(n+8)),c=document.createElement('canvas');c.width=c.height=px*(n+8);var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle=col;cur.M.forEach(function(r,y){r.forEach(function(v,x){if(v)g.fillRect((x+4)*px,(y+4)*px,px,px)})});c.toBlob(function(b){dl(b,'qr-yandess.png')})};
$('ds').onclick=function(){dl(new Blob([cur.svg],{type:'image/svg+xml'}),'qr-yandess.svg')};$('pr').onclick=function(){window.print()}}
function dl(b,nm){var u=URL.createObjectURL(b),l=document.createElement('a');l.href=u;l.download=nm;document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}
a.addEventListener('input',go);draw();go()});
