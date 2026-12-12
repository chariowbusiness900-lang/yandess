Y.run(function(a,P){var t=Y.t,f=Y.f,cu=t('FCFA','XOF'),md=P.md||'m';
a.innerHTML='<div class=seg id=md></div>'+
'<div id=fa'+(md=='b'?' hidden':'')+'>'+Y.inp('am',t('Combien je veux emprunter ?','How much do I want to borrow?'),P.a||500000,cu,{e:cu})+'</div>'+
'<div id=fb'+(md=='b'?'':' hidden')+'>'+Y.inp('bm',t('Combien je peux payer par mois ?','How much can I pay per month?'),P.b||30000,cu,{e:cu})+'</div>'+
'<div class=row>'+Y.inp('du',t('Durée','Duration'),P.n||12)+'<div class=fld><label for=un>&nbsp;</label><select class=in id=un><option value=m>'+t('mois','months')+'<option value=y>'+t('ans','years')+'</select></div></div>'+
Y.inp('ta',t('Taux d’intérêt par an','Yearly interest rate'),P.t==null?10:P.t,'%')+
'<div id=fe'+(md=='b'?' hidden':'')+'>'+Y.inp('fr',t('Frais de dossier (facultatif)','Loan fees (optional)'),0,cu)+'</div>'+
'<div id=o></div>';
var $=function(i){return document.getElementById(i)};
Y.seg($('md'),[['m',t('Je connais le montant','I know the amount')],['b',t('Je connais ma mensualité','I know my monthly budget')]],md,function(k){md=k;$('fa').hidden=k!='m';$('fe').hidden=k!='m';$('fb').hidden=k=='m';go()});
function pay(p,n,r){return r==0?p/n:p*r/(1-Math.pow(1+r,-n))}
function go(){var n=Y.num($('du').value),r=Y.num($('ta').value)/1200,o=$('o');if($('un').value=='y')n=n*12;n=Math.round(n);
if(!(n>0)||n>600||isNaN(r)||r<0){o.innerHTML='<p class=err>'+t('Entre une durée (jusqu’à 50 ans) et un taux valides.','Enter a valid duration (up to 50 years) and rate.')+'</p>';return}
if(md=='b'){var m=Y.num($('bm').value);if(!(m>0)){o.innerHTML='';return}var p=r==0?m*n:m*(1-Math.pow(1+r,-n))/r;
o.innerHTML='<div class=res><div class=lab>'+t('Tu peux emprunter environ','You can borrow about')+'</div><div class=big>'+f(p)+'<small>'+cu+'</small></div><p>'+t('En payant <b>'+f(m)+' '+cu+'</b> par mois pendant <b>'+n+' mois</b>. Total remboursé : <b>'+f(m*n)+' '+cu+'</b>.','Paying <b>'+f(m)+' '+cu+'</b> a month for <b>'+n+' months</b>. Total repaid: <b>'+f(m*n)+' '+cu+'</b>.')+'</p></div>';return}
var P0=Y.num($('am').value),fe=Y.num($('fr').value)||0;if(!(P0>0)){o.innerHTML='';return}
var m2=pay(P0,n,r),tot=m2*n,cost=tot-P0+fe,w=Math.min(100,Math.max(0,(tot-P0)/tot*100));
var rows='',b=P0;for(var i=1;i<=n;i++){var it=b*r,cp=m2-it;b=Math.max(0,b-cp);rows+='<tr><td>'+i+'<td>'+f(m2)+'<td>'+f(it)+'<td>'+f(cp)+'<td>'+f(b)}
o.innerHTML='<div class=res><div class=lab>'+t('Tu paies chaque mois','You pay each month')+'</div><div class=big>'+f(m2)+'<small>'+cu+t(' / mois',' / month')+'</small></div>'+
'<div class=stack><i style="width:'+(100-w)+'%;background:#fff"></i><i style="width:'+w+'%;background:#e2231a"></i></div><div class=lg><span><i style="background:#fff"></i>'+t('Ce que tu empruntes','Borrowed')+'</span><span><i style="background:#e2231a"></i>'+t('Intérêts','Interest')+'</span></div>'+
'<div class=kv><div><small>'+t('Total à rembourser','Total to repay')+'</small><b>'+f(tot)+' '+cu+'</b></div><div><small>'+t('Coût du crédit','Cost of the loan')+'</small><b>'+f(cost)+' '+cu+'</b></div></div>'+
(fe>0?'<p>'+t('Les frais de dossier ('+f(fe)+' '+cu+') sont comptés dans le coût du crédit.','Fees ('+f(fe)+' '+cu+') are included in the cost.')+'</p>':'')+'</div>'+
'<details><summary>'+t('Voir le tableau mois par mois','See the month-by-month table')+'</summary><div class=tw><table><thead><tr><th>'+t('Mois','Month')+'<th>'+t('Mensualité','Payment')+'<th>'+t('Intérêts','Interest')+'<th>'+t('Capital','Principal')+'<th>'+t('Reste dû','Balance')+'</thead><tbody>'+rows+'</tbody></table></div></details>'}
a.addEventListener('input',go);a.addEventListener('change',go);if(P.u=='y')$('un').value='y';
['am','bm'].forEach(function(i){$(i).dispatchEvent(new Event('input',{bubbles:true}))});go()});
