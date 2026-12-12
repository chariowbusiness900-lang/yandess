Y.run(function(a,P){var t=Y.t,$=function(i){return document.getElementById(i)},cur='';
var S={l:'abcdefghijklmnopqrstuvwxyz',u:'ABCDEFGHIJKLMNOPQRSTUVWXYZ',d:'0123456789',s:'!@#$%&*?-_=+'};
a.innerHTML='<div class=pw id=pw></div><div class=meter><i id=mt></i></div><div class=echo id=st style="font-size:14.5px"></div><div class=btns><button class=btn id=cp>'+t('Copier','Copy')+'</button><button class="btn k" id=rg>'+t('Nouveau mot de passe','New password')+'</button></div>'+
'<div class=fld style="margin-top:18px"><label for=ln>'+t('Longueur','Length')+' : <span id=lv></span></label><input type=range id=ln min=8 max=48 value='+(P.l||16)+'></div>'+
'<label class=chk><input type=checkbox id=ou checked>'+t('Lettres minuscules (abc)','Lowercase letters (abc)')+'</label><label class=chk><input type=checkbox id=oU checked>'+t('Lettres majuscules (ABC)','Uppercase letters (ABC)')+'</label><label class=chk><input type=checkbox id=od checked>'+t('Chiffres (123)','Numbers (123)')+'</label><label class=chk><input type=checkbox id=os'+(P.s===0?'':' checked')+'>'+t('Symboles (#@!)','Symbols (#@!)')+'</label><label class=chk><input type=checkbox id=oe'+(P.e?' checked':'')+'>'+t('Facile à lire (sans 0, O, 1, l, I)','Easy to read (no 0, O, 1, l, I)')+'</label>';
function rnd(n){var x=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(x)}while(x[0]>=lim);return x[0]%n}
function go(){var L=+$('ln').value,ez=$('oe').checked,sets=[];$('lv').textContent=L;
[['ou','l'],['oU','u'],['od','d'],['os','s']].forEach(function(p){if($(p[0]).checked){var s=S[p[1]];if(ez)s=s.split('').filter(function(c){return'0O1lI|o'.indexOf(c)<0}).join('');sets.push(s)}});
if(!sets.length){$('pw').textContent='';$('st').textContent=t('Coche au moins un type de caractères.','Tick at least one character type.');cur='';return}
var pool=sets.join(''),out=sets.map(function(s){return s[rnd(s.length)]});while(out.length<L)out.push(pool[rnd(pool.length)]);
for(var i=out.length-1;i>0;i--){var j=rnd(i+1),x=out[i];out[i]=out[j];out[j]=x}
cur=out.join('');$('pw').innerHTML=out.map(function(c){return'0123456789'.indexOf(c)>=0||S.s.indexOf(c)>=0?'<b>'+c+'</b>':c}).join('');
var bits=L*Math.log(pool.length)/Math.LN2,lv=bits<45?t('Faible','Weak'):bits<65?t('Moyen','Fair'):bits<90?t('Fort','Strong'):t('Très fort','Very strong');
$('mt').style.width=Math.min(100,bits/100*100)+'%';$('mt').style.background=bits<45?'#e2231a':bits<65?'#8a8a8a':'#0b0b0c';$('st').innerHTML=t('Solidité : <b>'+lv+'</b>. Il est créé sur ton téléphone, personne ne le voit.','Strength: <b>'+lv+'</b>. It is made on your device; nobody sees it.')}
$('rg').onclick=go;$('cp').onclick=function(){if(cur)Y.copy(cur,this)};a.addEventListener('input',go);a.addEventListener('change',go);go()});
