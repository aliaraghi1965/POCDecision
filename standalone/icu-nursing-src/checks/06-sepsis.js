/* Tool 6: Sepsis & shock. See checks/gen.mjs for the format. */
CK.tool({
slug:"sepsis-shock",
title:"[[Sepsis & Shock||سپسیس و شوک]]",
sub:"[[Is this sepsis or another shock? What is due now? When do I call?||آیا این سپسیس است یا نوع دیگری از شوک؟ الان چه کاری باید انجام شود؟ چه زمانی تماس بگیرم؟]]",
safety:"[[Antibiotics, fluids and vasopressors need an order or a unit protocol.||آنتی‌بیوتیک، مایع وریدی و وازوپرسور به دستور پزشک یا پروتکل بخش نیاز دارند.]]",
intro:"[[Enter the numbers you have, then tick what is new or getting worse. The colored bar above updates as you go.||اعدادی را که دارید وارد کنید، سپس هر یافته‌ی جدید یا رو به بدتر شدن را علامت بزنید. نوار رنگی بالا هم‌زمان به‌روز می‌شود.]]",
checks:[
{k:"inf",c:"blue",h:"[[Infection||عفونت]]",f:[
 {id:"inf",l:"[[Infection in this patient||عفونت در این بیمار]]",o:[["","[[Choose…||انتخاب کنید…]]"],["no","[[None suspected||مشکوک نیست]]"],["known","[[Known, on treatment, not getting worse||شناخته‌شده، تحت درمان، بدون بدتر شدن]]"],["pos","[[Possible, new||احتمالی و جدید]]"],["prob","[[Probable, or getting worse||محتمل یا رو به بدتر شدن]]"]]},
 {id:"press",l:"[[Vasopressor drip||انفوزیون وازوپرسور]]",o:[["","[[Choose…||انتخاب کنید…]]"],["no","[[No||خیر]]"],["yes","[[Yes, dose stable or falling||بله، دوز ثابت یا رو به کاهش]]"],["up","[[Yes, dose rising||بله، دوز رو به افزایش]]"]]}]},
{k:"perf",h:"[[Perfusion numbers||اعداد خون‌رسانی بافتی]]",f:[
 {id:"sbp",l:"[[Systolic BP (mmHg)||فشار سیستولیک (mmHg)]]",r:[20,300]},
 {id:"dbp",l:"[[Diastolic BP (mmHg)||فشار دیاستولیک (mmHg)]]",r:[5,200]},
 {id:"mapt",l:"[[MAP target on order (mmHg)||هدف MAP طبق دستور (mmHg)]]",r:[40,120],d:65},
 {id:"crt",l:"[[Capillary refill (seconds)||پرشدگی مویرگی (ثانیه)]]",r:[0,20],s:0.5},
 {id:"lac",l:"[[Lactate now (mmol/L)||لاکتات فعلی (mmol/L)]]",r:[0,30],s:0.1},
 {id:"lac0",l:"[[Lactate before (mmol/L)||لاکتات قبلی (mmol/L)]]",r:[0,30],s:0.1},
 {id:"wt",l:"[[Weight (kg)||وزن (kg)]]",r:[25,350],s:0.1},
 {id:"uo",l:"[[Urine (mL)||ادرار (mL)]]",r:[0,20000]},
 {id:"uh",l:"[[Over how many hours||در چند ساعت]]",r:[0.5,48],s:0.5}],
 hint:"[[Capillary refill: press a fingertip firmly for 10 seconds, release, and count until the color returns. Over 3 seconds is slow.||پرشدگی مویرگی: نوک انگشت را 10 ثانیه محکم فشار دهید، رها کنید و تا برگشت رنگ بشمارید. بیش از 3 ثانیه کند است.]]<sup>3</sup>",
 run:function(v){
  if(isNaN(v.map)) return {l:"info",h:"[[Enter both blood pressures to see the MAP.||برای دیدن MAP هر دو عدد فشار خون را وارد کنید.]]"};
  var low=v.map<v.mapt;
  return {l:low?"l2":"l1",h:"<bdi dir=\"ltr\">MAP <b class=\"big\">"+v.map+"</b> mmHg</bdi>. "+(low?"[[Below the target of "+v.mapt+".||پایین‌تر از هدف "+v.mapt+".]]":"[[At or above the target of "+v.mapt+".||در حد هدف "+v.mapt+" یا بالاتر.]]")+(isNaN(v.uor)?"":"<br>[[Urine "+v.uor.toFixed(2)+" mL/kg/h.||ادرار "+v.uor.toFixed(2)+" mL/kg/h.]]")};
 }}],
prep:function(v){
 v.map=v.dbp<v.sbp?Math.round((v.sbp+2*v.dbp)/3):NaN; v.uor=v.uo/v.wt/v.uh;
},
evaluate:function(v,on,add,need){
 var sick=v.inf==="pos"||v.inf==="prob", G=sick?"septic":"low", slow=v.crt>3||on("mott");
 if(!v.inf) need("[[infection||وضعیت عفونت]]");
 if(!v.press) need("[[vasopressor||وازوپرسور]]");
 if(isNaN(v.map)) need("[[a valid blood pressure||فشار خون معتبر]]");
 if(isNaN(v.crt)) need("[[capillary refill||پرشدگی مویرگی]]");
 if(v.sbp<90) add(3,"[[Systolic BP "+v.sbp+".||فشار سیستولیک "+v.sbp+".]]",G);
 if(v.map<v.mapt) add(slow||sick||v.press==="yes"||v.press==="up"?3:2,"[[MAP "+v.map+", below the target of "+v.mapt+".||MAP برابر "+v.map+"، پایین‌تر از هدف "+v.mapt+".]]",G);
 if(v.lac>=4) add(sick?3:2,"[[Lactate "+v.lac+" mmol/L"+(sick?", in the septic shock range":"")+".||لاکتات "+v.lac+" mmol/L"+(sick?"، در محدوده‌ی شوک سپتیک":"")+".]]",G);
 else if(v.lac>2) add(2,"[[Lactate "+v.lac+" mmol/L, above 2.||لاکتات "+v.lac+" mmol/L، بالاتر از 2.]]",G);
 if(v.lac>v.lac0&&v.lac>2) add(2,"[[Lactate rising: "+v.lac0+" to "+v.lac+".||لاکتات رو به افزایش: از "+v.lac0+" به "+v.lac+".]]",G);
 if(v.crt>3) add(2,"[[Capillary refill "+v.crt+" seconds.||پرشدگی مویرگی "+v.crt+" ثانیه.]]",G);
 if(v.press==="up") add(2,"[[Vasopressor dose is rising.||دوز وازوپرسور رو به افزایش است.]]",G);
 if((v.uh>=6||(sick&&v.uh>=2))&&v.uor<0.5) add(2,"[[Urine "+v.uor.toFixed(2)+" mL/kg/h over "+v.uh+" h.||ادرار "+v.uor.toFixed(2)+" mL/kg/h در "+v.uh+" ساعت.]]",G);
 if(v.inf==="prob") add(2,"[[Probable or worsening infection.||عفونت محتمل یا رو به بدتر شدن.]]","septic");
 if(v.inf==="pos") add(2,"[[Possible new infection.||احتمال عفونت جدید.]]","septic");
 if(sick&&isNaN(v.lac)) add(2,"[[No lactate result entered with a suspected infection.||با وجود شک به عفونت، نتیجه‌ی لاکتات وارد نشده است.]]","septic");
 this.bundle(v,on).forEach(function(b){if(b.late) add(2,"[[Bundle item late: "+b.en+".||مورد عقب‌افتاده از بسته: "+b.fa+".]]","septic")});
},
bundle:function(v,on){
 if(!v.t0) return [];
 var shock=v.kind==="shock", out=[], now=CK.now(), el=CK.since(v.t0,now);
 function b(id,h,en,fa){out.push({id:id,en:en,fa:fa,due:CK.plus(v.t0,h*60),done:on(id),late:!on(id)&&el>h*60})}
 b("b_lac",3,"lactate sent","ارسال لاکتات");
 b("b_cx",v.kind==="poss"?3:1,"blood cultures drawn","گرفتن کشت خون");
 b("b_abx",v.kind==="poss"?3:1,"antibiotic started","شروع آنتی‌بیوتیک");
 if(shock) b("b_fl",3,"ordered fluid given","تجویز مایع دستور داده‌شده");
 if(v.lac>2||v.lac0>2) b("b_lac2",6,"lactate repeated","تکرار لاکتات");
 if(shock) b("b_re",6,"perfusion rechecked by the physician","ارزیابی مجدد خون‌رسانی توسط پزشک");
 return out;
},
groups:[
{k:"low",n:"[[Low perfusion||خون‌رسانی ناکافی]]",f:[],d:["[[Look at the patient and recheck with a cuff pressure. Re-level and re-zero the arterial line.||به بیمار نگاه کنید و فشار را با کاف دوباره بگیرید. خط شریانی را هم‌سطح و صفر کنید.]]","[[Trace every drip from bag to vein.||مسیر هر انفوزیون را از کیسه تا رگ دنبال کنید.]]","[[Ask yourself: bleeding, heart, clot, allergy or infection? Go through the shock list again.||از خود بپرسید: خونریزی، قلب، آمبولی، آلرژی یا عفونت؟ فهرست انواع شوک را دوباره مرور کنید.]]"]},
{k:"septic",n:"[[Signs that suggest sepsis||علائمی که به نفع سپسیس است]]",f:[
 ["conf",2,"[[New confusion, or harder to wake||گیجی جدید یا کاهش هوشیاری]]","2"],
 ["temp",2,"[[New fever, low temperature or shaking chills||تب جدید، دمای پایین یا لرز تکان‌دهنده]]","2"],
 ["resp",2,"[[Breathing faster, or needs more oxygen than earlier||تنفس تندتر یا نیاز به اکسیژن بیشتر از قبل]]","2"],
 ["mott",2,"[[Mottled, cold or clammy skin||پوست لکه‌لکه، سرد یا مرطوب]]","3"],
 ["src",2,"[[New pus, redness, foul drainage, or a tender swollen abdomen||چرک، قرمزی یا ترشح بدبوی جدید، یا شکم متورم و دردناک]]",""],
 ["pmax",3,"[[Vasopressor at the ordered maximum and MAP still low||وازوپرسور در حداکثر دوز دستور و MAP همچنان پایین]]",""]],
 d:["[[Say the word \"sepsis\" in the call.||در تماس، کلمه‌ی «سپسیس» را به زبان بیاورید.]]",
 "[[Send lactate and draw two sets of blood cultures per order or unit protocol, before the antibiotic if this causes no real delay.||طبق دستور یا پروتکل بخش، لاکتات بفرستید و دو نوبت کشت خون بگیرید؛ قبل از آنتی‌بیوتیک، به شرطی که تأخیر جدی ایجاد نکند.]]<sup>1</sup>",
 "[[Ask for the antibiotic order now. Get the first dose from the nearest supply and start it as soon as it is ordered.||همین حالا دستور آنتی‌بیوتیک را بخواهید. اولین دوز را از نزدیک‌ترین محل تهیه و بلافاصله پس از دستور شروع کنید.]]",
 "[[Check IV access: two working lines. Vasopressors can start through a good peripheral line while a central line is arranged, per order and policy.||دسترسی وریدی را بررسی کنید: دو رگ سالم. تا آماده شدن کاتتر مرکزی، وازوپرسور می‌تواند طبق دستور و مقررات از رگ محیطی مناسب شروع شود.]]<sup>1</sup>",
 "@pmax@[[Before saying the drip has failed, trace it from bag to vein and re-zero the arterial line.||پیش از آنکه انفوزیون را بی‌اثر بدانید، مسیر آن را از کیسه تا رگ دنبال و خط شریانی را دوباره صفر کنید.]]",
 "@src@[[Look at every line, wound, drain and dressing. Report the likely source: it may need to be removed or drained.||همه‌ی کاتترها، زخم‌ها، درن‌ها و پانسمان‌ها را ببینید. منبع احتمالی را گزارش کنید؛ شاید به خارج کردن یا تخلیه نیاز باشد.]]"]},
{k:"fluid",n:"[[Response to fluid||پاسخ به مایع درمانی]]",f:[
 ["wet",2,"[[During or after a bolus: more breathless, new crackles, or oxygen need going up||حین یا پس از بولوس: تنگی نفس بیشتر، کراکل جدید یا افزایش نیاز به اکسیژن]]",""],
 ["nores",2,"[[BP or perfusion no better after the ordered bolus||عدم بهبود فشار خون یا خون‌رسانی پس از بولوس دستور داده‌شده]]","1"]],
 d:["@wet@[[Pause the bolus, sit the patient up, give oxygen to the ordered target and call.||بولوس را موقتاً قطع کنید، بیمار را بنشانید، اکسیژن را تا هدف دستور بدهید و تماس بگیرید.]]",
 "@nores@[[Report how much fluid went in and what changed: MAP, heart rate, capillary refill, urine.||حجم مایع داده‌شده و تغییرات را گزارش کنید: MAP، ضربان قلب، پرشدگی مویرگی، ادرار.]]"]},
{k:"other",n:"[[Could it be another kind of shock?||آیا ممکن است نوع دیگری از شوک باشد؟]]",f:[
 ["bleed",3,"[[Bleeding, black stool, or a sudden drop in hemoglobin with low BP||خونریزی، مدفوع سیاه یا افت ناگهانی هموگلوبین همراه با فشار پایین]]",""],
 ["ana",3,"[[Hives, swelling or wheeze after a drug, food or blood product||کهیر، تورم یا خس‌خس پس از دارو، غذا یا فرآورده‌ی خونی]]","5"],
 ["card",3,"[[Chest pain, new rhythm, or cold skin with wet lungs||درد قفسه سینه، ریتم جدید، یا پوست سرد همراه با ریه‌ی مرطوب]]",""],
 ["tamp",3,"[[Distended neck veins with sudden low BP, or breath sounds gone on one side||برجستگی وریدهای گردن با افت ناگهانی فشار، یا نبود صدای تنفسی در یک سمت]]",""],
 ["pe",3,"[[Sudden breathlessness and low oxygen, or a newly swollen leg||تنگی نفس و افت اکسیژن ناگهانی، یا تورم جدید یک پا]]",""],
 ["spine",3,"[[Low BP with slow heart rate after spinal cord injury or high spinal block||فشار پایین با ضربان کند پس از آسیب نخاعی یا بلوک نخاعی بالا]]",""],
 ["steroid",2,"[[Long-term steroid use with missed doses||مصرف طولانی‌مدت استروئید و جا افتادن دوزها]]",""]],
 d:["@bleed@[[Bleeding: direct pressure, two large IVs, current type and screen, and ask about the massive transfusion protocol.||خونریزی: فشار مستقیم، دو رگ با سوزن درشت، نمونه‌ی گروه خون و کراس‌مچ معتبر، و پرسش درباره‌ی پروتکل ترانسفوزیون انبوه.]]",
 "@ana@[[Anaphylaxis: stop the trigger and give IM epinephrine 0.5 mg (1 mg/mL) in the outer mid-thigh per order or protocol. Do not wait for a rash.||آنافیلاکسی: عامل محرک را قطع کنید و طبق دستور یا پروتکل، اپی‌نفرین عضلانی 0.5 mg ‏(1 mg/mL) در قسمت خارجی میانه‌ی ران بزنید. منتظر بثورات نمانید.]]<sup>5</sup>",
 "@card@[[Heart: 12-lead ECG now, pads on, and hold further fluid until you have spoken to the physician.||قلب: فوراً ECG دوازده لیدی، نصب پد دفیبریلاتور، و تا صحبت با پزشک مایع بیشتری ندهید.]]",
 "@tamp@[[Obstruction: ask for bedside ultrasound. On a ventilator, check for a sudden rise in airway pressure.||انسداد: درخواست سونوگرافی بر بالین. در بیمار تحت ونتیلاتور، افزایش ناگهانی فشار راه هوایی را بررسی کنید.]]",
 "@pe@[[Possible clot: oxygen, no leg massage, and have the anticoagulant history ready.||احتمال آمبولی: اکسیژن بدهید، پا را ماساژ ندهید و سابقه‌ی داروی ضد انعقاد را آماده داشته باشید.]]",
 "@steroid@[[Tell the physician the home steroid, its dose and the last time it was taken.||نام و دوز استروئید مصرفی در منزل و زمان آخرین مصرف را به پزشک بگویید.]]"]},
{k:"worry",n:"[[Your concern||نگرانی شما]]",f:[["wr",3,"[[I am seriously worried, even if the numbers look fine||به‌شدت نگرانم، حتی اگر اعداد خوب به نظر برسند]]",""]],d:["[[Trust it. Say what you see: color, sweating, restlessness, \"not themselves\".||به آن اعتماد کنید. آنچه را می‌بینید بگویید: رنگ پوست، تعریق، بی‌قراری، «مثل همیشه نیست».]]"]}],
asks:["[[Come to the bedside now||همین حالا بر بالین بیمار حاضر شوید]]","[[Antibiotic order||دستور آنتی‌بیوتیک]]","[[Orders for lactate and cultures||دستور لاکتات و کشت‌ها]]","[[Fluid order: which, how much, how fast||دستور مایع: نوع، حجم و سرعت]]","[[Vasopressor order with a MAP target||دستور وازوپرسور با هدف MAP]]","[[Source control: line removal, drainage, surgery||کنترل منبع: خارج کردن کاتتر، تخلیه، جراحی]]"],
green:"[[Perfusion looks adequate and no trigger was found. Recheck MAP, capillary refill and urine on your unit's schedule.||خون‌رسانی کافی به نظر می‌رسد و محرکی پیدا نشد. MAP، پرشدگی مویرگی و ادرار را طبق برنامه‌ی بخش دوباره بررسی کنید.]]",
tabs:[
{k:"bundle",t:"[[Timed bundle||بسته‌ی زمان‌دار]]",intro:"[[Enter when sepsis was first recognized. Due times appear and late items turn yellow on the Decision tab.||زمان اولین تشخیص سپسیس را وارد کنید. مهلت هر مورد نمایش داده می‌شود و موارد عقب‌افتاده در برگه‌ی تصمیم زرد می‌شوند.]]",
 cards:[
 {c:"amb",h:"[[Bundle clock||ساعت بسته]]",f:[{id:"t0",l:"[[Time recognized||زمان تشخیص]]",y:"time"},{id:"kind",l:"[[What is it?||وضعیت]]",o:[["shock","[[Septic shock, possible or certain||شوک سپتیک، احتمالی یا قطعی]]"],["prob","[[Probable or definite sepsis, no shock||سپسیس محتمل یا قطعی، بدون شوک]]"],["poss","[[Possible sepsis, no shock||سپسیس احتمالی، بدون شوک]]"]]}],
  ticks:[["b_lac","[[Lactate sent||لاکتات ارسال شد]]"],["b_cx","[[Blood cultures drawn||کشت خون گرفته شد]]"],["b_abx","[[Antibiotic started||آنتی‌بیوتیک شروع شد]]"],["b_fl","[[Ordered fluid given||مایع دستور داده‌شده تجویز شد]]"],["b_lac2","[[Lactate repeated (if the first was above 2)||لاکتات تکرار شد (اگر اولی بالای 2 بود)]]"],["b_re","[[Perfusion rechecked by the physician and charted||خون‌رسانی توسط پزشک دوباره ارزیابی و ثبت شد]]"]],
  run:function(v,on,t){
   var b=t.bundle(v,on); if(!b.length) return {l:"info",h:"[[Enter the time to see what is due.||برای دیدن مهلت‌ها زمان را وارد کنید.]]"};
   var el=CK.since(v.t0,CK.now());
   return {l:b.some(function(x){return x.late})?"l2":"l1",h:"<p>[["+Math.floor(el/60)+" h "+(el%60)+" min since recognition.||"+Math.floor(el/60)+" ساعت و "+(el%60)+" دقیقه از تشخیص گذشته است.]]"+(el>720?" [[Over 12 hours: check the time you entered.||بیش از 12 ساعت: زمان واردشده را بررسی کنید.]]":"")+"</p><ul>"+b.map(function(x){return "<li>"+(x.done?"✓ ":x.late?"<b>[[LATE||دیر شده]]</b> ":"")+"[["+x.en+"||"+x.fa+"]], [[due by||مهلت]] <b>"+x.due+"</b></li>"}).join("")+"</ul>"};
  }},
 {c:"nav",h:"[[Where the times come from||منبع این زمان‌ها]]",b:"<ul><li>[[<b>Antibiotic within 1 hour</b>: possible, probable or definite septic shock, and probable or definite sepsis without shock.||<b>آنتی‌بیوتیک ظرف 1 ساعت</b>: شوک سپتیک احتمالی، محتمل یا قطعی، و سپسیس محتمل یا قطعی بدون شوک.]]<sup>1,2</sup></li><li>[[<b>Within 3 hours</b>: possible sepsis without shock, if the concern remains after a rapid work-up.||<b>ظرف 3 ساعت</b>: سپسیس احتمالی بدون شوک، اگر پس از بررسی سریع نگرانی باقی باشد.]]<sup>1,2</sup></li><li>[[<b>US quality measure (SEP-1)</b>: lactate, cultures before antibiotics, antibiotics and 30 mL/kg fluid for low BP or lactate of 4 or more within 3 hours; repeat lactate if above 2, vasopressor for low BP after fluid, and a repeat perfusion check within 6 hours.||<b>شاخص کیفیت آمریکا (SEP-1)</b>: ظرف 3 ساعت لاکتات، کشت قبل از آنتی‌بیوتیک، آنتی‌بیوتیک، و مایع 30 mL/kg برای فشار پایین یا لاکتات 4 یا بیشتر؛ ظرف 6 ساعت تکرار لاکتات اگر بالای 2 بود، وازوپرسور برای فشار پایین پس از مایع، و ارزیابی مجدد خون‌رسانی.]]<sup>4</sup></li><li>[[Your hospital may set shorter times. Those come first.||ممکن است بیمارستان شما زمان‌های کوتاه‌تری تعیین کرده باشد. آن‌ها در اولویت‌اند.]]</li></ul>"}]},
{k:"fluidcalc",t:"[[Fluid volume||حجم مایع]]",cards:[
 {c:"blue",h:"[[Check the 30 mL/kg volume||بررسی حجم 30 mL/kg]]",hint:"[[Use this to check an order, not to replace one.||برای کنترل دستور پزشک است، نه جایگزین آن.]]",
  f:[{id:"fwt",l:"[[Actual weight (kg)||وزن واقعی (kg)]]",r:[25,350],s:0.1},{id:"fht",l:"[[Height (cm)||قد (cm)]]",r:[120,230]},{id:"fsex",l:"[[Sex||جنس]]",o:[["f","[[Female||زن]]"],["m","[[Male||مرد]]"]]},{id:"fin",l:"[[Already given (mL)||داده‌شده تا الان (mL)]]",r:[0,10000]}],
  run:function(v){
   if(isNaN(v.fwt)) return {l:"info",h:"[[Enter the weight.||وزن را وارد کنید.]]"};
   var bmi=v.fwt/Math.pow(v.fht/100,2), ibw=(v.fsex==="m"?50:45.5)+0.9055*(v.fht-152.4), w=v.fwt, note="";
   if(bmi>30&&ibw>25){w=ibw+0.4*(v.fwt-ibw); note="<br>[[BMI is "+bmi.toFixed(0)+", so adjusted weight "+w.toFixed(0)+" kg is used. Confirm this with the physician.||BMI برابر "+bmi.toFixed(0)+" است؛ پس وزن تعدیل‌شده‌ی "+w.toFixed(0)+" kg به کار رفت. با پزشک تأیید کنید.]]<sup>2</sup>"}
   else if(isNaN(bmi)) note="<br>[[Add the height: if BMI is over 30, a lower weight is used.||قد را هم وارد کنید: اگر BMI بالای 30 باشد، وزن کمتری به کار می‌رود.]]<sup>2</sup>";
   var t=Math.round(w*30/10)*10, left=isNaN(v.fin)?NaN:Math.max(0,t-v.fin);
   return {l:"info",h:"<bdi dir=\"ltr\">30 mL/kg = <b class=\"big\">"+t+"</b> mL</bdi>"+(isNaN(left)?"":". [["+left+" mL left.||"+left+" mL باقی مانده.]]")+note};
  }},
 {c:"amb",h:"[[While the fluid runs||هنگام تجویز مایع]]",b:"<ul><li>[[The guideline suggests at least 30 mL/kg of crystalloid in the first 3 hours for sepsis with poor perfusion. A balanced fluid is preferred over saline.||راهنما برای سپسیس با خون‌رسانی ضعیف، دست‌کم 30 mL/kg کریستالوئید در 3 ساعت اول پیشنهاد می‌کند. محلول متعادل به سالین ترجیح دارد.]]<sup>1,2</sup></li><li>[[Recheck after each bolus: MAP, heart rate, breathing, lung sounds, SpO₂, capillary refill.||پس از هر بولوس دوباره بررسی کنید: MAP، ضربان، تنفس، صدای ریه، SpO₂، پرشدگی مویرگی.]]</li><li>[[Tell the physician before starting if the patient has heart failure, dialysis, or rising oxygen need.||اگر بیمار نارسایی قلبی، دیالیز یا نیاز رو به افزایش به اکسیژن دارد، پیش از شروع به پزشک بگویید.]]</li></ul>"}]},
{k:"types",t:"[[Types of shock||انواع شوک]]",cards:[
 {c:"nav",h:"[[What you see at the bedside||آنچه بر بالین می‌بینید]]",b:"<div class=\"tw\"><table><tr><th>[[Type||نوع]]</th><th>[[Skin||پوست]]</th><th>[[Clues||سرنخ‌ها]]</th><th>[[Have ready||آماده کنید]]</th></tr><tr><td><b>[[Septic||سپتیک]]</b></td><td>[[Warm early, cold and mottled late||ابتدا گرم، سپس سرد و لکه‌لکه]]</td><td>[[Fever or low temperature, infection source, wide pulse pressure||تب یا دمای پایین، منبع عفونت، فشار نبض پهن]]</td><td>[[Cultures, antibiotic, fluid, norepinephrine||کشت، آنتی‌بیوتیک، مایع، نوراپی‌نفرین]]</td></tr><tr><td><b>[[Hypovolemic or bleeding||هیپوولمیک یا خونریزی]]</b></td><td>[[Cold, pale||سرد، رنگ‌پریده]]</td><td>[[Fast heart rate, blood loss, flat neck veins||ضربان تند، از دست دادن خون، وریدهای گردن صاف]]</td><td>[[Blood, large IVs, warmer||خون، رگ درشت، گرم‌کننده]]</td></tr><tr><td><b>[[Cardiogenic||کاردیوژنیک]]</b></td><td>[[Cold, clammy||سرد، مرطوب]]</td><td>[[Wet lungs, chest pain, new rhythm||ریه‌ی مرطوب، درد سینه، ریتم جدید]]</td><td>[[ECG, pads, echo; go slow with fluid||ECG، پد، اکو؛ احتیاط در مایع]]</td></tr><tr><td><b>[[Obstructive||انسدادی]]</b></td><td>[[Cold||سرد]]</td><td>[[Full neck veins, one-sided breath sounds, sudden change||وریدهای گردن پر، صدای تنفسی یک‌طرفه، تغییر ناگهانی]]</td><td>[[Ultrasound, chest tube or drain set||سونوگرافی، ست چست تیوب یا تخلیه]]</td></tr><tr><td><b>[[Anaphylactic||آنافیلاکتیک]]</b></td><td>[[Warm, flushed, hives||گرم، برافروخته، کهیر]]</td><td>[[Wheeze, swelling, recent exposure||خس‌خس، تورم، تماس اخیر]]</td><td>[[IM epinephrine, airway cart||اپی‌نفرین عضلانی، ترالی راه هوایی]]</td></tr><tr><td><b>[[Neurogenic||نوروژنیک]]</b></td><td>[[Warm, dry||گرم، خشک]]</td><td>[[Low BP with slow heart rate, spinal injury||فشار پایین با ضربان کند، آسیب نخاعی]]</td><td>[[Fluid, vasopressor, atropine||مایع، وازوپرسور، آتروپین]]</td></tr></table></div>"},
 {h:"[[Expected treatment in septic shock||درمان مورد انتظار در شوک سپتیک]]",b:"<ul><li>[[MAP target: 65 for most adults. For age 65 and over, 60 to 65 is suggested. Ask for the target in writing.||هدف MAP: برای بیشتر بزرگسالان 65. برای سن 65 سال و بالاتر، 60 تا 65 پیشنهاد می‌شود. هدف را به‌صورت مکتوب بخواهید.]]<sup>1,2</sup></li><li>[[Norepinephrine first. As the dose climbs, expect vasopressin to be added, then epinephrine.||ابتدا نوراپی‌نفرین. با بالا رفتن دوز، افزودن وازوپرسین و سپس اپی‌نفرین محتمل است.]]<sup>1</sup></li><li>[[Ongoing vasopressor need: ask whether IV hydrocortisone is planned.||در نیاز مداوم به وازوپرسور: بپرسید آیا هیدروکورتیزون وریدی در برنامه است.]]<sup>1,2</sup></li><li>[[Capillary refill is a useful guide alongside lactate and MAP.||پرشدگی مویرگی در کنار لاکتات و MAP راهنمای خوبی است.]]<sup>1,2</sup></li></ul>"}]}],
review:["[[Suspected new infection alone shows yellow, before any low number.||شک به عفونت جدید به‌تنهایی، پیش از هر عدد پایین، زرد نشان داده می‌شود.]]","[[MAP below target turns red when infection, slow refill or a vasopressor is present.||MAP پایین‌تر از هدف، همراه با عفونت، پرشدگی کند یا وازوپرسور قرمز می‌شود.]]","[[Lactate of 4 or more is red with suspected infection and yellow without it.||لاکتات 4 یا بیشتر، با شک به عفونت قرمز و بدون آن زرد است.]]","[[Low urine counts after 2 hours when infection is suspected (the SEP-1 limit) and after 6 hours otherwise.||ادرار کم، در صورت شک به عفونت پس از 2 ساعت (حد SEP-1) و در غیر این صورت پس از 6 ساعت محاسبه می‌شود.]]","[[The guideline gives no single formula for obesity. This tool uses adjusted weight when BMI is over 30.||راهنما فرمول واحدی برای چاقی نمی‌دهد. این ابزار در BMI بالای 30 وزن تعدیل‌شده را به کار می‌برد.]]","[[The IM epinephrine dose shown is the usual adult dose.||دوز اپی‌نفرین عضلانی نشان داده‌شده، دوز معمول بزرگسالان است.]]"],
refs:["Prescott H, Antonelli M, Alhazzani W, et al. Surviving Sepsis Campaign: international guidelines for management of sepsis and septic shock 2026. Crit Care Med. 2026. doi:10.1097/CCM.0000000000007075","Prioritizing the patient through a continuum of personalized care: insights from the 2026 Surviving Sepsis Campaign guidelines. Acute Crit Care. 2026. doi:10.4266/acc.004550","ANDROMEDA-SHOCK-2 Investigators. Personalized hemodynamic resuscitation targeting capillary refill time in early septic shock. JAMA. 2025. doi:10.1001/jama.2025.20402","CMS SEP-1 Early Management Bundle, as summarized in PMC11487102 and PMC8189682 (Table 3).","2025 American Heart Association Guidelines for CPR and Emergency Cardiovascular Care: anaphylaxis."],
cases:[
["[[Stable||پایدار]]",{inf:"known",press:"no",sbp:124,dbp:70,crt:2,lac:1.4,wt:70,uo:260,uh:4},["all"]],
["[[Early sepsis||سپسیس زودرس]]",{inf:"prob",press:"no",sbp:108,dbp:62,crt:3,lac:2.6,wt:74,uo:150,uh:3,kind:"prob"},["all","temp","conf"]],
["[[Septic shock||شوک سپتیک]]",{inf:"prob",press:"up",sbp:84,dbp:44,crt:5,lac:4.8,lac0:3.1,wt:80,uo:40,uh:3},["all","mott","conf"]],
["[[Another kind of shock||نوع دیگری از شوک]]",{inf:"no",press:"no",sbp:86,dbp:52,crt:4,lac:3.4,wt:68,uo:60,uh:3},["all","bleed"]]]
});
