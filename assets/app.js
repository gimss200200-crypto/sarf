(function(){
var B=document.body,L=B.dataset.lang,T=window.T||{};
var $=function(i){return document.getElementById(i)};
Array.prototype.forEach.call(document.querySelectorAll(".lang a"),function(a){a.addEventListener("click",function(){try{localStorage.setItem("lang",a.dataset.l)}catch(e){}})});
try{localStorage.setItem("lang",L)}catch(e){}
var mn=document.querySelector(".menu");if(mn){document.addEventListener("click",function(e){if(!mn.contains(e.target))mn.removeAttribute("open")});document.addEventListener("keydown",function(e){if(e.key=="Escape")mn.removeAttribute("open")})}
if(!$("amt"))return;
var LOC={ar:"ar-u-nu-latn",tr:"tr-TR",en:"en-US"}[L],TVL={ar:"ar_AE",tr:"tr",en:"en"}[L];
var PRI=["USD","EUR","GBP","TRY","SAR","AED","EGP","SYP","IQD","LBP","JOD","KWD","QAR","BHD","OMR","ILS","MAD","DZD","TND","LYD","SDG","YER"];
var PAIRS=[["USD","TRY"],["TRY","SYP"],["USD","SYP"],["EUR","TRY"]];
var SUP="USD EUR GBP TRY JPY CHF CAD AUD SAR AED EGP KWD QAR JOD ILS CNY".split(" ");
var STEPS=[1,5,10,50,100,500,1000];
var DN=null;try{DN=new Intl.DisplayNames([L],{type:"currency"})}catch(e){}
function nm(c){try{return(DN&&DN.of(c))||c}catch(e){return c}}
var R=null,S={amt:100,from:B.dataset.from,to:B.dataset.to};
function rate(f,t){return R[t]/R[f]}
function fmt(n){var d=n>=1000?0:n>=100?2:n>=1?3:5;return n.toLocaleString(LOC,{maximumFractionDigits:d})}
function fill(){var ks=Object.keys(R).filter(function(k){return R[k]>0});
var pr=PRI.filter(function(k){return R[k]>0}),rest=ks.filter(function(k){return PRI.indexOf(k)<0}).sort(function(a,b){return nm(a).localeCompare(nm(b),L)});
var all=pr.concat(rest);["from","to"].forEach(function(id){$(id).innerHTML=all.map(function(k){return'<option value="'+k+'">'+k+" - "+nm(k)+"</option>"}).join("")});
if(!R[S.from])S.from="USD";if(!R[S.to])S.to="TRY"}
function chart(){var el=$("chart"),f=S.from,t=S.to;el.innerHTML="";
if(f==t||SUP.indexOf(f)<0||SUP.indexOf(t)<0){el.innerHTML='<p class="note">'+T.noch+"</p>";return}
var c=document.createElement("div");c.className="tradingview-widget-container";c.innerHTML='<div class="tradingview-widget-container__widget" style="height:100%"></div>';
var s=document.createElement("script");s.src="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";s.async=true;
s.text=JSON.stringify({autosize:true,symbol:"FX_IDC:"+f+t,interval:"60",timezone:"Etc/UTC",theme:matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light",style:"1",locale:TVL,allow_symbol_change:false,studies:["RSI@tv-basicstudies"],support_host:"https://www.tradingview.com"});
c.appendChild(s);el.appendChild(c)}
function qtable(){var qt=$("qtable");if(!qt||!R)return;
var r=rate(S.from,S.to),h1=T.qfrom||S.from,h2=T.qto||S.to;
qt.innerHTML='<table class="qtable"><thead><tr><th>'+h1+' ('+S.from+')</th><th>'+h2+' ('+S.to+')</th></tr></thead><tbody>'+
STEPS.map(function(x){return'<tr><td>'+fmt(x)+' '+S.from+'</td><td>'+fmt(x*r)+' '+S.to+'</td></tr>'}).join("")+'</tbody></table>'}
function show(){var v=parseFloat(String(S.amt).replace(/,/g,""))||0;
$("out").innerHTML=fmt(v*rate(S.from,S.to))+"<span>"+S.to+"</span>";$("rt").textContent="1 "+S.from+" = "+fmt(rate(S.from,S.to))+" "+S.to;
var sy=$("synote");if(sy)sy.hidden=!(S.from=="SYP"||S.to=="SYP");qtable()}
function pop(){$("pop").innerHTML=PAIRS.filter(function(p){return R[p[0]]&&R[p[1]]}).map(function(p){return'<a href="/'+L+"/"+p[0].toLowerCase()+"-"+p[1].toLowerCase()+'/"><b>'+p[0]+"/"+p[1]+"</b><span>"+fmt(rate(p[0],p[1]))+"</span></a>"}).join("")}
function bind(){$("amt").oninput=function(e){S.amt=e.target.value;show()};
$("from").onchange=function(e){S.from=e.target.value;show();chart()};$("to").onchange=function(e){S.to=e.target.value;show();chart()};
$("swap").onclick=function(){var t=S.from;S.from=S.to;S.to=t;$("from").value=S.from;$("to").value=S.to;show();chart()}}
function ready(d){R=d.rates;fill();$("from").value=S.from;$("to").value=S.to;show();pop();bind();
var u=new Date(d.updated);$("upd").textContent=T.upd+(isNaN(u)?(d.updated||""):u.toLocaleString(LOC,{dateStyle:"medium",timeStyle:"short"}))}
chart();
function load(){fetch("/api/rates").then(function(r){return r.json()}).then(function(d){if(d&&d.rates){if(!R)ready(d);else{R=d.rates;show();pop()}}else throw 0}).catch(function(){if(!R){$("rt").textContent=T.fail;$("out").textContent="–"}})}
load();setInterval(load,600000);
})();
