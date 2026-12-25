/* ICU RN kit. Text is written once as [[English||فارسی]].
   RN.h(s)  -> HTML holding both languages (CSS shows the current one); Latin runs in Farsi are isolated left to right
   RN.t(s)  -> plain text in the current language (or RN.t(s,"fa")) for scripts, options and textContent */
var RN=(function(){
"use strict";
var root=document.getElementById("rn"), KEY="icurn-lang", lang="en", cfg=null, last=null;
function $(id){return document.getElementById(id)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var LAT=/[<>≤≥±~+−]?[ ]?[A-Za-z0-9₀-₉](?:[A-Za-z0-9₀-₉%°\/.:+\-−–×·₂ ]*[A-Za-z0-9₀-₉%+])?/g;
function ltr(x){var lead=/^ /.test(x)?" ":""; return lead+'<bdi dir="ltr">'+x.replace(/^ /,"")+"</bdi>"}
function iso(html){return html.replace(/(<[^>]*>|&[a-z#0-9]+;)|([^<&]+)/g,function(m,tag,text){return tag?({"&lt;":"&lt;","&gt;":"&gt;"}[tag]||tag):text.replace(LAT,ltr)})}
var PAIR=/\[\[([\s\S]*?)\|\|([\s\S]*?)\]\]/g;
function h(s){return String(s).replace(PAIR,function(m,a,b){return '<span lang="en">'+a+'</span><span lang="fa">'+iso(b)+"</span>"})}
function plain(s){return s.replace(/<[^>]*>/g,"").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&")}
function t(s,l){l=l||lang; return plain(String(s).replace(/<sup>.*?<\/sup>/g,"").replace(PAIR,function(m,a,b){return l==="fa"?b.replace(/(<[^>]*>)|([^<]+)/g,function(m2,g,x){return g||x.replace(LAT,function(y){var sp=/^ /.test(y)?" ":"";return sp+"\u2066"+y.replace(/^ /,"")+"\u2069"})}):a}))}
/* ---- form values ---- */
function el(id){return $(id)}
function on(id){var e=$(id); return !!e&&e.checked}
function val(id){return $(id).value.trim()}
function digits(s){return s.replace(/[۰-۹]/g,function(c){return c.charCodeAt(0)-1776}).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}).replace(/٫/g,".").replace(/[−–]/g,"-")}
function num(id,lo,hi){ /* NaN when empty, not a number or outside the plausible range (field turns red) */
  var e=$(id), s=e.value.trim(), v=/^-?(\d+\.?\d*|\.\d+)$/.test(s)?parseFloat(s):NaN, bad=s!==""&&(isNaN(v)||(lo!==undefined&&(v<lo||v>hi)));
  e.classList.toggle("bad",bad); e.setAttribute("aria-invalid",bad); return bad?NaN:v;
}
function fmt(x,d){return isNaN(x)?"–":String(+x.toFixed(d===undefined?1:d))}
function out(id,l,html){$(id).className="out "+(typeof l==="number"?"l"+l:l); $(id).innerHTML=h(html)}
/* ---- shared pieces ---- */
var NAME={3:"[[Rapid response||واکنش سریع]]",2:"[[Call physician||تماس با پزشک]]",1:"[[Continue||ادامه مراقبت]]"};
function tag(l){return '<span class="tag '+(l===1?"g":"t"+l)+'">'+h(NAME[l])+"</span>"}
function row(id,l,text,ref){return '<label class="chk"><input type="checkbox" id="'+id+'"><span>'+h(text)+(ref?"<sup>"+ref+"</sup>":"")+(l?" "+tag(l):"")+"</span></label>"}
/* flags: [id, level, text, ref]. Boxes get id "f-"+id */
function flags(box,list){$(box).innerHTML=list.map(function(f){return row("f-"+f[0],f[1],f[2],f[3])}).join("")}
function ticked(list){return list.filter(function(f){return on("f-"+f[0])}).map(function(f){return{l:f[1],t:f[2],id:f[0]}})}
/* a step written "@id id@text" shows only when one of those boxes is ticked, unless all is true */
function steps(list,all){return "<ul>"+list.map(function(d){var m=/^@([^@]*)@([\s\S]*)$/.exec(d); return !m?"<li>"+h(d)+"</li>":all||m[1].split(" ").some(on)?"<li>"+h(m[2])+"</li>":""}).join("")+"</ul>"}
var V={
 "-1":["[[Not for this patient||برای این بیمار مناسب نیست]]","[[This tool is for adults. Use your pediatric early warning score and call criteria.||این ابزار برای بزرگسالان است. از امتیاز هشدار زودهنگام و معیارهای تماس ویژه کودکان استفاده کنید.]]"],
 0:["[[Not finished yet||هنوز کامل نیست]]",""],
 1:["[[Continue and reassess||ادامه مراقبت و ارزیابی مجدد]]","[[No trigger found. Keep to the plan and repeat the full check on your ICU's schedule, or sooner if anything changes.||مورد هشداری پیدا نشد. برنامه مراقبت را ادامه دهید و ارزیابی کامل را طبق برنامه بخش، یا با هر تغییری زودتر، تکرار کنید.]]"],
 2:["[[Call the physician now||همین حالا با پزشک تماس بگیرید]]","[[Call now with an SBAR. Stay close, keep monitoring continuously and repeat the full check within the hour. If there is a delay, no improvement or a new finding, call rapid response.||همین حالا با قالب SBAR تماس بگیرید. نزدیک بیمار بمانید، پایش مداوم را ادامه دهید و ارزیابی کامل را ظرف یک ساعت تکرار کنید. اگر پاسخ دیر شد، بیمار بهتر نشد یا یافته تازه‌ای دیدید، تیم واکنش سریع را خبر کنید.]]"],
 3:["[[Call rapid response now||همین حالا تیم واکنش سریع را خبر کنید]]","[[Get the rapid response or ICU team to the bedside now, by your unit's emergency number. Stay with the patient and send someone else to call. No pulse or not breathing normally: start CPR and call a code.||همین حالا با شماره اضطراری بخش، تیم واکنش سریع یا تیم ICU را به بالین بیاورید. کنار بیمار بمانید و از همکارتان بخواهید تماس بگیرد. اگر نبض ندارد یا تنفس طبیعی ندارد، CPR را شروع کنید و کد احیا اعلام کنید.]]"]};
/* ---- drawing ----
   evaluate() returns {level:-1..3, why:[{l,t}], sub (optional), todo:[..] for level 0, note (optional strip text)} */
function each(sel,f){Array.prototype.forEach.call(root.querySelectorAll(sel),f)}
function render(){
  if(!cfg) return;
  var e=last=cfg.evaluate(), c=Math.max(e.level,0), sub=e.sub||V[e.level][1];
  e.why.sort(function(a,b){return b.l-a.l});
  if(e.level===0) sub=e.todo&&e.todo.length?"[[To finish:||برای تکمیل:]] "+e.todo.join("[[; ||؛ ]]")+".":"[[Enter the findings below.||یافته‌ها را در زیر وارد کنید.]]";
  $("rn-strip").className="strip l"+c;
  $("rn-strip").innerHTML="<b>"+h(e.title||V[e.level][0])+"</b><span>"+(e.note?h(e.note)+" · ":"")+h("[[See why ›||دلیل ‹]]")+"</span>";
  each("[data-verdict]",function(x){x.className="verdict l"+c; x.innerHTML="<h2>"+h(e.title||V[e.level][0])+"</h2><p>"+h(sub)+"</p>"});
  each("[data-why]",function(x){x.innerHTML=e.why.length?"<ul>"+e.why.map(function(w){return "<li>"+(w.l>1?tag(w.l)+" ":"")+h(w.t)+"</li>"}).join("")+"</ul>"+(e.level===2&&e.why.filter(function(w){return w.l===2}).length>1?"<p>"+h("[[<b>Several findings together</b> mean more than any one alone. Have a low threshold for rapid response.||<b>چند یافته همزمان</b> مهم‌تر از هر کدام به تنهایی است. برای خبر کردن تیم واکنش سریع درنگ نکنید.]]")+"</p>":""):"<p>"+h("[[Nothing found so far.||تا اینجا موردی پیدا نشده است.]]")+"</p>"});
  if(cfg.render) cfg.render(e);
  each("[data-call]",function(x){x.textContent=call(e)});
}
/* Short call script for any tool: cfg.facts(e,T) returns extra lines, T(s) gives the script language */
var said="";
function sayLang(){return said||lang}
function call(e){
  var l=sayLang(), T=function(s){return t(s,l)}, top=e.why.filter(function(w){return w.l>1}), f=cfg.facts?cfg.facts(e,T):[];
  return [T("[[This is [your name, role, unit]. I am calling about [room or bed, age].||من [نام، سمت، بخش] هستم. درباره بیمار [اتاق یا تخت، سن] تماس می‌گیرم.]]"),
    T("[[I am calling because:||علت تماس:]]")].concat(top.length?top.map(function(w){return "- "+T(w.t)}):[T("[[- (say it in one sentence)||- (در یک جمله بگویید)]]")])
    .concat(f.length?["",T("[[What I see now:||وضعیت فعلی:]]")].concat(f.map(function(x){return "- "+T(x)})):[],
    ["",T("[[I have already done: [actions and response].||تا الان انجام داده‌ام: [اقدام‌ها و پاسخ بیمار].]]"),
     T(e.level===3?"[[I need you at the bedside now.||لازم است همین حالا بر بالین بیمار بیایید.]]":"[[I need: [orders, or come to see the patient].||درخواست من: [دستور لازم، یا آمدن بر بالین بیمار].]]"),
     T("[[Let me read the orders back to you. What should make me call again?||اجازه بدهید دستورها را برایتان بازخوانی کنم. در چه صورتی دوباره تماس بگیرم؟]]")]).join("\n");
}
/* ---- language ---- */
function setLang(l,tell){
  lang=l==="fa"?"fa":"en"; root.lang=lang; root.dir=lang==="fa"?"rtl":"ltr";
  each("[data-en]",function(x){var s=x.getAttribute("data-"+lang); if(x.tagName==="INPUT"||x.tagName==="TEXTAREA") x.placeholder=s; else x.textContent=s});
  each("[data-lang]",function(b){b.setAttribute("aria-pressed",b.getAttribute("data-lang")===lang)});
  if(tell){try{localStorage.setItem(KEY,lang)}catch(x){} document.dispatchEvent(new CustomEvent(KEY,{detail:lang})); if(window.parent!==window) window.parent.postMessage({type:"rn-lang",lang:lang},"*")}
  render(); mark();
}
document.addEventListener(KEY,function(e){if(e.detail!==lang) setLang(e.detail)});
window.addEventListener("message",function(e){var d=e.data; if(d&&d.type==="rn-lang"&&(d.lang==="en"||d.lang==="fa")&&d.lang!==lang) setLang(d.lang)});
window.addEventListener("storage",function(e){if(e.key===KEY&&e.newValue&&e.newValue!==lang) setLang(e.newValue)});
function saved(){var a=document.documentElement.getAttribute("data-start-lang"); if(a==="en"||a==="fa") return a; var q=/[?&]lang=(en|fa)/.exec(location.search); if(q) return q[1]; try{return localStorage.getItem(KEY)||"en"}catch(x){return "en"}}
/* ---- tabs, cases, copy ---- */
function mark(){var a=root.querySelector(".tabs a.on"); if(!a) return; var b=a.parentNode, r=a.getBoundingClientRect(), p=b.getBoundingClientRect(); b.scrollLeft+=lang==="fa"?r.right-p.right+40:r.left-p.left-40}
function show(id,scroll){
  each(".main>section",function(s){s.hidden=s.id!=="view-"+id});
  each(".tabs a",function(a){var o=a.getAttribute("data-v")===id; a.classList.toggle("on",o); if(o) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current")}); mark();
  if(scroll){var y=root.querySelector(".main").getBoundingClientRect().top+window.pageYOffset-root.querySelector(".stick").offsetHeight; if(window.pageYOffset>y) window.scrollTo(0,y)}
}
function clear(){each("input,select,textarea",function(e){if(e.type==="checkbox") e.checked=false; else if(e.tagName==="SELECT") e.selectedIndex=0; else e.value=e.getAttribute("data-default")||""})}
function load(c){clear(); Object.keys(c[1]).forEach(function(k){var e=$(k), v=c[1][k]; if(e.type==="checkbox") e.checked=!!v; else e.value=typeof v==="string"?t(v):v}); if(cfg.loaded) cfg.loaded(); render()}
function copy(pre,msg){
  var ok=function(){msg.textContent=t("[[Copied.||کپی شد.]]"); setTimeout(function(){msg.textContent=""},3000)};
  function manual(){var r=document.createRange(); r.selectNodeContents(pre); var s=getSelection(); s.removeAllRanges(); s.addRange(r); var d=false; try{d=document.execCommand("copy")}catch(x){} if(d) ok(); else msg.textContent=t("[[Text selected: press Ctrl+C, or hold and tap Copy.||متن انتخاب شد: Ctrl+C را بزنید یا انگشت را نگه دارید و Copy را انتخاب کنید.]]")}
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(pre.textContent).then(ok,manual); else manual();
}
root.addEventListener("click",function(ev){
  var b=ev.target.closest("[data-v],[data-case],[data-lang],[data-clear],[data-copy],[data-say]"); if(!b) return;
  var g=function(n){return b.getAttribute(n)};
  if(g("data-lang")!==null) setLang(g("data-lang"),true);
  else if(g("data-case")!==null) load(cfg.cases[+g("data-case")]);
  else if(g("data-clear")!==null){clear(); if(cfg.loaded) cfg.loaded(); render()}
  else if(g("data-say")!==null){said=sayLang()==="fa"?"en":"fa"; render()}
  else if(g("data-copy")!==null) copy($(g("data-copy")),b.parentNode.querySelector("[role=status]"));
  else{ev.preventDefault(); show(g("data-v"),true)}
});
root.addEventListener("input",function(e){var x=e.target; if(x.type==="text"&&x.dir==="ltr"){var d=digits(x.value); if(d!==x.value) x.value=d} render()});
root.addEventListener("change",render);
function start(c){
  cfg=c;
  if($("rn-cases")) $("rn-cases").innerHTML=c.cases.map(function(x,i){return '<button type="button" class="btn" data-case="'+i+'">'+h("[[Practice: ||تمرین: ]]"+x[0])+"</button>"}).join("");
  show(root.querySelector(".tabs a").getAttribute("data-v")); setLang(saved());
}
return {start:start,h:h,t:t,esc:esc,on:on,val:val,num:num,fmt:fmt,out:out,tag:tag,row:row,flags:flags,ticked:ticked,steps:steps,sayLang:sayLang,setLang:setLang,render:render,show:show,get last(){return last}};
})();
