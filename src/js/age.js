Y.run(function(a,P){var t=Y.t,f=Y.f,$=function(i){return document.getElementById(i)};
a.innerHTML='<div class=fld><label for=bd>'+t('Date de naissance','Date of birth')+'</label><input class=in type=date id=bd value="'+(P.b||'')+'" max="'+Y.iso(Y.today())+'"></div><div class=fld><label for=td>'+t('Calculer à la date du','Calculate on')+'</label><input class=in type=date id=td value="'+Y.iso(Y.today())+'"></div><div id=o></div>';
function go(){var b=Y.pd($('bd').value),d=Y.pd($('td').value),o=$('o');if(!b||!d){o.innerHTML='<p class=echo>'+t('Choisis la date de naissance pour voir le résultat.','Pick a date of birth to see the result.')+'</p>';return}
if(b>d){o.innerHTML='<p class=err>'+t('La date de naissance doit être avant la date de calcul.','The birth date must be before the calculation date.')+'</p>';return}
var r=Y.ymd(b,d),n=Y.days(b,d),mo=r.y*12+r.m,pl=function(x,s,p){return x+' '+(x>1?p:s)};
var big=r.y>=2?t(pl(r.y,'an','ans'),pl(r.y,'year','years')):t(pl(mo,'mois','mois'),pl(mo,'month','months'));
var det=t(pl(r.y,'an','ans')+', '+r.m+' mois, '+pl(r.d,'jour','jours'),pl(r.y,'year','years')+', '+pl(r.m,'month','months')+', '+pl(r.d,'day','days'));
var nb=new Date(d.getFullYear(),b.getMonth(),Math.min(b.getDate(),Y.dim(d.getFullYear(),b.getMonth()+1)));if(nb<d)nb=new Date(d.getFullYear()+1,b.getMonth(),Math.min(b.getDate(),Y.dim(d.getFullYear()+1,b.getMonth()+1)));
var left=Y.days(d,nb);
o.innerHTML='<div class=res><div class=lab>'+t('Âge exact','Exact age')+'</div><div class=big>'+big+'</div><p><b>'+det+'</b></p>'+
'<div class=kv><div><small>'+t('Jours de vie','Days alive')+'</small><b>'+f(n)+'</b></div><div><small>'+t('Semaines','Weeks')+'</small><b>'+f(Math.floor(n/7))+'</b></div><div><small>'+t('Mois','Months')+'</small><b>'+f(mo)+'</b></div><div><small>'+t('Heures (environ)','Hours (approx.)')+'</small><b>'+f(n*24)+'</b></div></div></div>'+
'<div class=kv><div><small>'+t('Prochain anniversaire','Next birthday')+'</small><b>'+(left==0?t('C’est aujourd’hui !','It’s today!'):t('dans '+f(left)+' jours','in '+f(left)+' days'))+'</b></div><div><small>'+t('Né(e) un','Born on a')+'</small><b>'+Y.wd(b)+'</b></div><div><small>'+t('Il aura','Turning')+'</small><b>'+(nb.getFullYear()-b.getFullYear())+' '+t('ans','years')+'</b></div><div><small>'+t('Anniversaire un','Birthday on a')+'</small><b>'+Y.wd(nb)+'</b></div></div>'}
a.addEventListener('input',go);a.addEventListener('change',go);go()});
