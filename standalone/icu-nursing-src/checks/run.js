/* Page script for the check-style tools (6 to 10). gen.mjs puts it before each tool's data. */
var CK=(function(){
"use strict";
var $=function(id){return document.getElementById(id)}, tool, vals;
function two(n){return (n<10?"0":"")+n}
function mins(t){var p=String(t).split(":"); return +p[0]*60+ +p[1]}
function tk(id){return RN.on("f-"+id)}
/* `when` is "field=value|value" or a tick id. Hidden cards never count. */
function active(w){if(!w) return true; var p=w.split("="); return p.length>1?p[1].split("|").indexOf($("v-"+p[0]).value)>=0:tk(w)}
function cards(fn){tool.checks.forEach(function(c,j){fn(c,"o-c"+j)}); (tool.tabs||[]).forEach(function(t){t.cards.forEach(function(c,j){fn(c,"o-"+t.k+j)})})}
function groupOf(id){return tool.groups.filter(function(g){return g.f.some(function(f){return f[0]===id})})[0]}
function on(id){var g=groupOf(id); return tk(id)&&(!g||active(g.when))}
function read(){
  var v={};
  cards(function(c){var a=active(c.when); (c.f||[]).forEach(function(f){
    if(f.o||f.y){v[f.id]=a?$("v-"+f.id).value:""; return}
    var n=RN.num("v-"+f.id,f.r[0],f.r[1]); v[f.id]=a?n:NaN;
  })});
  if(tool.prep) tool.prep(v,on); return v;
}
function evaluate(){
  var v=read(), why=[], todo=[], hit={}, l;
  tool.groups.forEach(function(g){if(active(g.when)) g.f.forEach(function(f){if(tk(f[0])){why.push({l:f[1],t:f[2]}); hit[g.k]=1}})});
  tool.evaluate(v,on,function(l,t,g){why.push({l:l,t:t}); if(g&&l>1) hit[g]=1},function(t){todo.push("[[enter ||وارد کردن ]]"+t)});
  l=why.reduce(function(m,w){return Math.max(m,w.l)},0);
  if(!tk("all")) todo.push("[[check every item and tick the last box||بررسی همه موارد و علامت زدن کادر آخر]]");
  if(l<2) l=todo.length?0:1;
  return {level:l,why:why,todo:todo,sub:l===1?tool.green:"",v:v,hit:hit};
}
function render(e){
  Array.prototype.forEach.call(document.querySelectorAll("#rn [data-when]"),function(x){x.hidden=!active(x.getAttribute("data-when"))});
  cards(function(c,id){if(!c.run) return; var r=c.run(e.v,on,tool); RN.out(id,r.l==="info"?"info":r.l,r.h)});
  $("ck-do").innerHTML=tool.groups.filter(function(g){return e.hit[g.k]}).map(function(g){return "<h3>"+RN.h(g.n)+"</h3>"+RN.steps(g.d.map(function(d){return d.replace(/^@([^@]*)@/,function(m,a){return "@"+a.split(" ").map(function(x){return "f-"+x}).join(" ")+"@"})}),false)}).join("")||
    RN.h("<ul><li>[[Keep alarms on and set to this patient's limits.||آلارم‌ها را روشن و متناسب با محدوده این بیمار نگه دارید.]]</li><li>[[Chart this check and the time of the next one.||این بررسی و زمان بررسی بعدی را ثبت کنید.]]</li><li>[[Know today's written targets.||هدف‌های مکتوب امروز را بدانید.]]</li></ul>");
}
/* Numbers entered on the first tab, for the call script */
function facts(){
  var o=[]; tool.checks.forEach(function(c){if(active(c.when)) (c.f||[]).forEach(function(f){
    var e=$("v-"+f.id), x=e.value; if(x===""||f.q||e.classList.contains("bad")) return;
    if(f.o){if(x!==f.o[0][0]) o.push(f.l+": "+f.o.filter(function(q){return q[0]===x})[0][1])} else o.push(f.l+": "+x);
  })}); return o;
}
return {
  now:function(){var d=new Date(); return two(d.getHours())+":"+two(d.getMinutes())},
  since:function(a,b){return (mins(b)-mins(a)+1440)%1440},
  plus:function(t,m){var x=(mins(t)+Math.round(m))%1440; return two(Math.floor(x/60))+":"+two(x%60)},
  tool:function(t){tool=t;
    RN.start({evaluate:evaluate,render:render,facts:facts,cases:t.cases.map(function(c){var o={}; Object.keys(c[1]).forEach(function(k){o["v-"+k]=c[1][k]}); c[2].forEach(function(k){o["f-"+k]=true}); return [c[0],o]})});
    setInterval(RN.render,60000);
  }
};
})();
