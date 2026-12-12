(function(){var D=document,fr=D.documentElement.lang!='en';
var Y=window.Y={fr:fr,
t:function(f,e){return fr?f:e},
$:function(s,r){return(r||D).querySelector(s)},
num:function(v){var x=parseFloat(String(v).replace(/[\s\u00a0\u202f]/g,'').replace(',','.'));return isFinite(x)?x:NaN},
f:function(x,d){return isFinite(x)?x.toLocaleString(fr?'fr-FR':'en-US',{maximumFractionDigits:d==null?0:d}):'-'},
inp:function(id,lab,val,u,o){o=o||{};return'<div class=fld><label for='+id+'>'+lab+'</label><div class=iw><input class="in'+(u?' pu':'')+'" id='+id+' inputmode='+(o.m||'decimal')+' autocomplete=off'+(o.e?' data-e="'+o.e+'"':'')+' value="'+(val==null?'':val)+'">'+(u?'<span class=u>'+u+'</span>':'')+'</div>'+(o.e?'<div class=echo id='+id+'E></div>':'')+'</div>'},
seg:function(el,items,cur,cb){function d(){el.innerHTML=items.map(function(i){return'<button type=button data-k="'+i[0]+'" aria-pressed='+(i[0]==cur)+'>'+i[1]+'</button>'}).join('')}d();el.onclick=function(e){var b=e.target.closest('button');if(!b)return;cur=b.getAttribute('data-k');d();cb(cur)}},
copy:function(s,b){var o=b.textContent,done=function(){b.textContent=Y.t('Copié','Copied');setTimeout(function(){b.textContent=o},1400)};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).then(done,function(){})}else{var x=D.createElement('textarea');x.value=s;D.body.appendChild(x);x.select();try{D.execCommand('copy');done()}catch(e){}D.body.removeChild(x)}},
today:function(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())},
iso:function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)},
pd:function(s){var p=String(s).split('-');if(p.length<3)return null;var d=new Date(+p[0],p[1]-1,+p[2]);return isNaN(d)?null:d},
dim:function(y,m){return new Date(y,m,0).getDate()},
ymd:function(a,b){var y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();if(d<0){m--;var pm=b.getMonth()==0?12:b.getMonth(),py=b.getMonth()==0?b.getFullYear()-1:b.getFullYear();d+=Y.dim(py,pm)}if(m<0){y--;m+=12}return{y:y,m:m,d:d}},
days:function(a,b){return Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5)},
wd:function(d,o){return d.toLocaleDateString(fr?'fr-FR':'en-US',o||{weekday:'long'})},
run:function(fn){var a=Y.$('#app');if(a)fn(a,window.YP||{})}};
D.addEventListener('input',function(e){var t=e.target,u=t.getAttribute&&t.getAttribute('data-e');if(u!==null&&u!==undefined){var x=D.getElementById(t.id+'E'),n=Y.num(t.value);if(x)x.textContent=isNaN(n)?'':'= '+Y.f(n,2)+' '+u}});
if('serviceWorker' in navigator&&location.protocol!='file:'){navigator.serviceWorker.register('/sw.js').catch(function(){})}
})();
