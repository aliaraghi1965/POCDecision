/* Tool 7: Neuro checks. See checks/gen.mjs for the format. */
CK.tool({
slug:"neuro-checks",
title:"[[Neuro Checks||بررسی عصبی]]",
sub:"[[Is the brain getting worse? What can I do now? When do I call?||آیا وضعیت مغز بدتر می‌شود؟ الان چه کنم؟ چه زمانی تماس بگیرم؟]]",
safety:"[[Do not pause sedation, change a drain or give osmotic therapy without an order or a unit protocol.||بدون دستور یا پروتکل بخش، سدیشن را قطع نکنید، تنظیم درن را تغییر ندهید و درمان اسموتیک ندهید.]]",
intro:"[[Compare with the last check. The change matters more than the score.||با بررسی قبلی مقایسه کنید. تغییر مهم‌تر از خود امتیاز است.]]",
checks:[
{k:"gcs",c:"blue",h:"[[Glasgow Coma Scale||مقیاس کمای گلاسکو (GCS)]]",f:[
 {id:"e",l:"[[Eyes (E)||چشم (E)]]",o:[["","[[Choose…||انتخاب کنید…]]"],["4","[[4 · Open on their own||4 · خودبه‌خود باز]]"],["3","[[3 · Open to voice||3 · باز شدن با صدا]]"],["2","[[2 · Open to pressure||2 · باز شدن با تحریک فشاری]]"],["1","[[1 · None||1 · باز نمی‌شود]]"],["NT","[[Not testable (swelling)||غیرقابل بررسی (تورم)]]"]]},
 {id:"vb",l:"[[Verbal (V)||کلامی (V)]]",o:[["","[[Choose…||انتخاب کنید…]]"],["5","[[5 · Oriented||5 · آگاه به زمان، مکان و شخص]]"],["4","[[4 · Confused||4 · گیج]]"],["3","[[3 · Words only||3 · فقط کلمات]]"],["2","[[2 · Sounds only||2 · فقط صدا]]"],["1","[[1 · None||1 · بدون پاسخ]]"],["NT","[[Not testable (breathing tube)||غیرقابل بررسی (لوله تراشه)]]"]]},
 {id:"m",l:"[[Best motor (M)||بهترین پاسخ حرکتی (M)]]",o:[["","[[Choose…||انتخاب کنید…]]"],["6","[[6 · Obeys commands||6 · اجرای دستور]]"],["5","[[5 · Localizes||5 · محل تحریک را پیدا می‌کند]]"],["4","[[4 · Normal flexion (withdraws)||4 · عقب کشیدن طبیعی اندام]]"],["3","[[3 · Abnormal flexion||3 · فلکسیون غیرطبیعی]]"],["2","[[2 · Extension||2 · اکستانسیون]]"],["1","[[1 · None||1 · بدون پاسخ]]"],["NT","[[Not testable (paralyzed)||غیرقابل بررسی (فلج دارویی)]]"]]},
 {id:"pe",l:"[[Eye score at last check||امتیاز چشم در بررسی قبلی]]",r:[1,4]},
 {id:"pv",l:"[[Verbal score at last check (blank if it was not testable)||امتیاز کلامی قبلی (خالی اگر قابل بررسی نبود)]]",r:[1,5]},
 {id:"pm",l:"[[Motor score at last check||امتیاز حرکتی در بررسی قبلی]]",r:[1,6]},
 {id:"sed",l:"[[Sedation||سدیشن]]",o:[["no","[[None||ندارد]]"],["same","[[Same dose as last check||همان دوز بررسی قبلی]]"],["up","[[Dose raised or bolus given||افزایش دوز یا بولوس]]"]]},
 {id:"tube",l:"[[Airway||راه هوایی]]",o:[["no","[[No breathing tube||بدون لوله تراشه]]"],["yes","[[Breathing tube or trach||لوله تراشه یا تراکئوستومی]]"]]}],
 hint:"[[Score the best response on either side. Use the same pressure points each time: fingertip, trapezius, then above the eye. Report the parts, such as E3 V4 M6, not only the total.||بهترین پاسخ هر سمت را امتیاز دهید. هر بار از همان نقاط فشار استفاده کنید: نوک انگشت، عضله ذوزنقه، سپس بالای چشم. اجزا را گزارش کنید، مثل E3 V4 M6، نه فقط جمع را.]]<sup>1</sup>",
 run:function(v){
  if(!v.e||!v.vb||!v.m) return {l:"info",h:"[[Choose all three parts.||هر سه بخش را انتخاب کنید.]]"};
  var full=!isNaN(v.tot);
  return {l:full&&v.tot<=8?"l2":"info",h:"<bdi dir=\"ltr\">E"+v.e+" V"+v.vb+" M"+v.m+(full?" = <b class=\"big\">"+v.tot+"</b>":"")+"</bdi>"+(full&&!isNaN(v.prs)?"<br>[[With pupils (GCS-P): "+(v.tot-v.prs)+"||با مردمک‌ها (GCS-P): "+(v.tot-v.prs)+"]]<sup>2</sup>":"")+(full?"":"<br>[[No total is given when a part cannot be tested.||وقتی بخشی قابل بررسی نیست، جمع محاسبه نمی‌شود.]]<sup>1</sup>")};
 }},
{k:"pup",h:"[[Pupils||مردمک‌ها]]",f:[
 {id:"ls",l:"[[Left size (mm)||اندازه چپ (mm)]]",r:[1,9]},{id:"rs",l:"[[Right size (mm)||اندازه راست (mm)]]",r:[1,9]},
 {id:"lr",l:"[[Left reaction||واکنش چپ]]",o:[["","[[Choose…||انتخاب کنید…]]"],["b","[[Brisk||سریع]]"],["s","[[Sluggish||کند]]"],["n","[[None||ندارد]]"]]},
 {id:"rr",l:"[[Right reaction||واکنش راست]]",o:[["","[[Choose…||انتخاب کنید…]]"],["b","[[Brisk||سریع]]"],["s","[[Sluggish||کند]]"],["n","[[None||ندارد]]"]]},
 {id:"pc",l:"[[Compared with the last check||در مقایسه با بررسی قبلی]]",o:[["","[[Choose…||انتخاب کنید…]]"],["same","[[Same as before||مثل قبل]]"],["new","[[Changed, or not sure||تغییر کرده یا مطمئن نیستم]]"]]}],
 hint:"[[Dim the room. Check for eye drops, eye surgery, an artificial eye and opioids before you explain a finding away, and still report a change.||نور اتاق را کم کنید. قطره چشمی، جراحی چشم، چشم مصنوعی و اپیوئید را در نظر بگیرید، اما تغییر را در هر حال گزارش کنید.]]"},
{k:"bp",c:"nav",h:"[[Pressure and ICP||فشار خون و فشار داخل جمجمه]]",f:[
 {id:"why",l:"[[Main brain problem||مشکل اصلی مغزی]]",o:[["","[[Choose…||انتخاب کنید…]]"],["none","[[None, or not listed||ندارد یا در فهرست نیست]]"],["lys","[[Stroke: clot-dissolving drug or thrombectomy in the last 24 h||سکته: داروی حل‌کننده لخته یا ترومبکتومی در 24 ساعت اخیر]]"],["isch","[[Stroke: neither treatment||سکته ایسکمیک: بدون این درمان‌ها]]"],["ich","[[Bleeding in the brain (ICH)||خونریزی مغزی (ICH)]]"],["sah","[[Aneurysm bleed (SAH)||خونریزی آنوریسم (SAH)]]"],["tbi","[[Head injury or brain surgery||ضربه سر یا جراحی مغز]]"]]},
 {id:"sbp",l:"[[Systolic BP (mmHg)||فشار سیستولیک (mmHg)]]",r:[20,300]},{id:"dbp",l:"[[Diastolic BP (mmHg)||فشار دیاستولیک (mmHg)]]",r:[5,200]},
 {id:"smax",l:"[[Highest systolic allowed on order||حداکثر سیستولیک مجاز طبق دستور]]",r:[90,230]},
 {id:"icp",l:"[[ICP, if monitored (mmHg)||ICP در صورت پایش (mmHg)]]",r:[-10,120]},
 {id:"icpt",l:"[[ICP above 22 for||ICP بالای 22 به مدت]]",o:[["s","[[Under 5 minutes, or only with care||کمتر از 5 دقیقه یا فقط هنگام مراقبت]]"],["l","[[5 minutes or more||5 دقیقه یا بیشتر]]"]]}],
 run:function(v){
  if(isNaN(v.map)) return {l:"info",h:"[[Enter the blood pressure. Add the ICP to see the CPP.||فشار خون را وارد کنید. برای دیدن CPP، عدد ICP را هم وارد کنید.]]"};
  return {l:v.cpp<60||v.icp>22?"l2":"info",h:"<bdi dir=\"ltr\">MAP "+v.map+(isNaN(v.cpp)?"":" · CPP = "+v.map+" − "+v.icp+" = <b class=\"big\">"+v.cpp+"</b>")+" mmHg</bdi>"+(isNaN(v.cpp)?"":"<br>[[Usual goals: ICP 22 or less, CPP 60 to 70.||اهداف معمول: ICP برابر 22 یا کمتر، CPP بین 60 تا 70.]]<sup>3</sup>")};
 }}],
prep:function(v,on){
 var n=function(x){return x===""||x==="NT"?NaN:+x};
 v.tot=n(v.e)+n(v.vb)+n(v.m); v.prs=v.lr&&v.rr?(v.lr==="n")+(v.rr==="n"):NaN;
 v.un=0; v.nn=on("nihdone");
 v.nih=["1a","1b","1c","2","3","4","5a","5b","6a","6b","7","8","9","10","11"].reduce(function(a,k){var x=v["n"+k]; if(x==="UN"){v.un++; return a} return a+ +x},0);
 v.map=v.dbp<v.sbp?Math.round((v.sbp+2*v.dbp)/3):NaN; v.cpp=v.map-v.icp;
 v.drop=(v.pe-n(v.e)||0)+(v.pv-n(v.vb)||0)+(v.pm-n(v.m)||0); v.md=v.pm-n(v.m);
},
evaluate:function(v,on,add,need){
 if(!v.e||!v.vb||!v.m) need("[[all three parts of the GCS||هر سه بخش GCS]]");
 if(isNaN(v.pe)&&v.e!=="NT"||isNaN(v.pm)&&v.m!=="NT") need("[[the last GCS||GCS قبلی]]");
 if(!v.lr||!v.rr||!v.pc||isNaN(v.ls)||isNaN(v.rs)) need("[[both pupils||هر دو مردمک]]");
 if(!v.why) need("[[the brain problem||مشکل مغزی]]");
 if(isNaN(v.map)) need("[[a valid blood pressure||فشار خون معتبر]]");
 var sd=v.sed==="up"?" [[Sedation was raised: say so in the call.||سدیشن بیشتر شده است: در تماس بگویید.]]":"";
 if(v.md>=1) add(3,"[[Motor score fell from "+v.pm+" to "+v.m+".||امتیاز حرکتی از "+v.pm+" به "+v.m+" رسید.]]"+sd,"coma");
 if(v.drop>=2) add(3,"[[GCS fell by "+v.drop+" points.||GCS به اندازه "+v.drop+" نمره افت کرد.]]"+sd,"coma");
 else if(v.drop===1&&!(v.md>=1)) add(2,"[[GCS fell by 1 point.||GCS به اندازه 1 نمره افت کرد.]]"+sd,"coma");
 if(v.tot<=8&&v.tube==="no") add(3,"[[GCS "+v.tot+" with no breathing tube: the airway is at risk.||GCS برابر "+v.tot+" بدون لوله تراشه: راه هوایی در خطر است.]]","coma");
 var fixed=v.lr==="n"||v.rr==="n", uneq=Math.abs(v.ls-v.rs)>=1;
 if(v.pc==="new"){
  if(fixed) add(3,"[[A pupil has newly stopped reacting.||یک مردمک به‌تازگی واکنش ندارد.]]","coma");
  if(uneq) add(3,"[[New unequal pupils: left "+v.ls+", right "+v.rs+" mm.||نابرابری جدید مردمک‌ها: چپ "+v.ls+"، راست "+v.rs+" mm.]]","coma");
  if(!fixed&&!uneq) add(2,"[[Pupil size or reaction has changed.||اندازه یا واکنش مردمک تغییر کرده است.]]","coma");
 } else if(v.pc==="same"&&(fixed||uneq)) add(1,"[[Pupils abnormal but unchanged. Make sure the team knows.||مردمک‌ها غیرطبیعی ولی بدون تغییر. مطمئن شوید تیم اطلاع دارد.]]");
 if(v.icp>22) add(v.icpt==="l"?3:2,"[[ICP "+v.icp+" mmHg"+(v.icpt==="l"?" for 5 minutes or more":"")+".||ICP برابر "+v.icp+" mmHg"+(v.icpt==="l"?" به مدت 5 دقیقه یا بیشتر":"")+".]]","icp");
 if(v.cpp<60) add(v.cpp<50?3:2,"[[CPP "+v.cpp+" mmHg, below 60.||CPP برابر "+v.cpp+" mmHg، کمتر از 60.]]","icp");
 var over=!isNaN(v.smax)&&v.sbp>v.smax;
 if(over) add(2,"[[Systolic BP "+v.sbp+", above the ordered limit of "+v.smax+".||فشار سیستولیک "+v.sbp+"، بالاتر از حد دستور ("+v.smax+").]]","bpg");
 else if(isNaN(v.smax)){
  if(v.why==="lys"&&(v.sbp>180||v.dbp>105)) add(2,"[[BP "+v.sbp+"/"+v.dbp+", above 180/105 in the first 24 hours after treatment.||فشار "+v.sbp+"/"+v.dbp+"، بالاتر از 180/105 در 24 ساعت اول پس از درمان.]]","bpg");
  if(v.why==="isch"&&(v.sbp>220||v.dbp>120)) add(2,"[[BP "+v.sbp+"/"+v.dbp+", above 220/120.||فشار "+v.sbp+"/"+v.dbp+"، بالاتر از 220/120.]]","bpg");
  if(v.why==="ich"&&v.sbp>150) add(2,"[[Systolic BP "+v.sbp+", above the usual 130 to 150 after a brain bleed.||فشار سیستولیک "+v.sbp+"، بالاتر از محدوده معمول 130 تا 150 پس از خونریزی مغزی.]]","bpg");
  if((v.why==="sah"||v.why==="tbi")&&v.sbp>160) add(2,"[[Systolic BP "+v.sbp+" and no limit entered. Ask for a written target.||فشار سیستولیک "+v.sbp+" و حد مجاز وارد نشده است. هدف مکتوب بخواهید.]]","bpg");
 }
 if(v.why==="ich"&&v.sbp<130&&v.sbp>=90) add(2,"[[Systolic BP "+v.sbp+", below 130 after a brain bleed.||فشار سیستولیک "+v.sbp+"، کمتر از 130 پس از خونریزی مغزی.]]","bpg");
 if(v.sbp<90) add(3,"[[Systolic BP "+v.sbp+": the injured brain needs pressure.||فشار سیستولیک "+v.sbp+": مغز آسیب‌دیده به فشار کافی نیاز دارد.]]","bpg");
 if(v.nn&&!isNaN(v.np)){var d=v.nih-v.np; if(d>=4) add(3,"[[NIHSS rose by "+d+" points.||NIHSS به اندازه "+d+" نمره بالا رفت.]]","stroke"); else if(d>=2) add(2,"[[NIHSS rose by "+d+" points.||NIHSS به اندازه "+d+" نمره بالا رفت.]]","stroke")}
},
groups:[
{k:"coma",n:"[[Alertness||هوشیاری]]",f:[
 ["wake",3,"[[Suddenly harder to wake||ناگهان سخت‌تر بیدار می‌شود]]","4"],
 ["cush",3,"[[BP rising with slowing heart rate and irregular breathing||افزایش فشار خون با کند شدن ضربان و تنفس نامنظم]]","4"],
 ["post",3,"[[New stiff bending or straightening of the arms||خم یا راست شدن سفت و جدید دست‌ها]]","4"],
 ["del",2,"[[New confusion or agitation||گیجی یا بی‌قراری جدید]]",""]],
 d:["[[Airway first: position, suction, oxygen to the ordered target.||اول راه هوایی: وضعیت سر، ساکشن، اکسیژن تا هدف دستور.]]",
 "[[Check glucose now. Low sugar can look like a stroke.||همین حالا قند خون را چک کنید. قند پایین می‌تواند شبیه سکته باشد.]]",
 "[[Repeat GCS and pupils every 15 minutes, or as ordered, until the team arrives.||تا رسیدن تیم، GCS و مردمک‌ها را هر 15 دقیقه یا طبق دستور تکرار کنید.]]",
 "[[Get ready for an urgent CT: monitor, oxygen, airway bag, drain plan.||برای CT فوری آماده شوید: مانیتور، اکسیژن، کیف راه هوایی، برنامه درن.]]",
 "@cush post@[[Signs of herniation: head up 30° and midline, and tell the team you need osmotic therapy orders and airway help now.||علائم فتق مغزی: سر 30° بالا و در خط وسط؛ به تیم بگویید همین حالا به دستور درمان اسموتیک و کمک راه هوایی نیاز دارید.]]"]},
{k:"stroke",n:"[[Stroke and bleeding||سکته و خونریزی]]",f:[
 ["fast",3,"[[New face droop, arm or leg weakness, or trouble speaking or seeing||افتادگی صورت، ضعف دست یا پا، یا اختلال گفتار یا بینایی جدید]]","5"],
 ["ha",3,"[[Sudden severe headache, or headache with vomiting||سردرد شدید ناگهانی یا سردرد همراه با استفراغ]]","5"],
 ["seiz",3,"[[Seizure, or not waking up after one||تشنج، یا بیدار نشدن پس از آن]]",""],
 ["tong",3,"[[Tongue or lip swelling after a clot-dissolving drug||تورم زبان یا لب پس از داروی حل‌کننده لخته]]","6"],
 ["dci",3,"[[After an aneurysm bleed: new weakness, speech change or drowsiness||پس از خونریزی آنوریسم: ضعف، تغییر گفتار یا خواب‌آلودگی جدید]]","7"],
 ["ooze",2,"[[Bleeding from gums, IV sites or urine after a clot-dissolving drug||خونریزی از لثه، محل رگ یا ادرار پس از داروی حل‌کننده لخته]]",""]],
 d:["@fast ha dci@[[Write down the exact time last known well. Activate your stroke alert.||زمان دقیق آخرین وضعیت طبیعی را بنویسید. هشدار سکته را فعال کنید.]]",
 "@ha fast tong@[[If alteplase is still running, stop it and call. Expect an urgent CT.||اگر آلتپلاز هنوز در حال انفوزیون است، آن را قطع کنید و تماس بگیرید. انتظار CT فوری داشته باشید.]]<sup>6</sup>",
 "@tong@[[Watch the airway closely and bring the airway cart. Swelling can progress fast.||راه هوایی را دقیق زیر نظر بگیرید و ترالی راه هوایی را بیاورید. تورم می‌تواند سریع پیشرفت کند.]]",
 "@seiz@[[Seizure: time it, turn to the side, protect the head, nothing in the mouth, oxygen, glucose. Have the ordered benzodiazepine ready; give it per order or protocol if it lasts 5 minutes.||تشنج: زمان بگیرید، به پهلو بچرخانید، سر را محافظت کنید، چیزی در دهان نگذارید، اکسیژن و قند خون. بنزودیازپین دستور داده‌شده را آماده کنید و اگر 5 دقیقه طول کشید، طبق دستور یا پروتکل بدهید.]]",
 "@dci@[[After an aneurysm bleed, new signs may be delayed ischemia, most often on days 3 to 14. Do not let BP fall while you wait.||پس از خونریزی آنوریسم، علائم جدید می‌تواند ایسکمی تأخیری باشد؛ بیشتر در روزهای 3 تا 14. در زمان انتظار نگذارید فشار خون افت کند.]]<sup>7</sup>",
 "[[Nothing by mouth until a swallow screen is passed.||تا پیش از موفقیت در غربالگری بلع، چیزی از راه دهان ندهید.]]<sup>8</sup>"]},
{k:"icp",n:"[[ICP and drain (EVD)||ICP و درن بطنی (EVD)]]",f:[
 ["evdout",3,"[[Drain pulled out or disconnected||خارج شدن یا جدا شدن درن]]","9"],
 ["evdred",3,"[[Sudden bright red fluid in the drain||مایع قرمز روشن و ناگهانی در درن]]","9"],
 ["evdfast",2,"[[Drainage over 20 mL in one hour, or over your ordered limit||بیش از 20 mL در یک ساعت، یا بیش از حد دستور]]","9"],
 ["evdstop",2,"[[Drainage stopped, or waveform flat, after your checks||قطع درناژ یا صاف شدن موج پس از بررسی‌های شما]]","9"],
 ["evdcloud",2,"[[Cloudy fluid, leak at the site, or fever||مایع کدر، نشت از محل، یا تب]]","9"]],
 d:["[[Head of bed 30° if allowed, head in the midline, loosen anything tight around the neck.||سر تخت 30° در صورت اجازه، سر در خط وسط، هر چیز تنگ دور گردن را شل کنید.]]",
 "[[Settle pain, coughing, a full bladder and fever. Space out care, and pause it if ICP rises.||درد، سرفه، مثانه پر و تب را رفع کنید. مراقبت‌ها را با فاصله انجام دهید و با بالا رفتن ICP متوقف کنید.]]",
 "[[Re-level at the ear canal and re-zero before you trust the number.||پیش از اعتماد به عدد، هم‌سطح مجرای گوش تنظیم و دوباره صفر کنید.]]<sup>9</sup>",
 "@evdout@[[Disconnected: clamp the side nearest the patient and cover the end with sterile gauze. Pulled out: cover the site with sterile gauze. Call neurosurgery and expect a CT.||جدا شدن: سمت نزدیک به بیمار را کلمپ و سر آن را با گاز استریل بپوشانید. خارج شدن: محل را با گاز استریل بپوشانید. با جراح مغز تماس بگیرید و انتظار CT داشته باشید.]]<sup>9</sup>",
 "@evdfast@[[Too fast: clamp the drain, check its height, and call now. Do not leave it clamped without a plan.||درناژ سریع: درن را کلمپ کنید، ارتفاع آن را بررسی و فوراً تماس بگیرید. بدون برنامه، آن را بسته رها نکنید.]]<sup>9</sup>",
 "@evdstop@[[Stopped: look for kinks and closed stopcocks, re-level, then lower the drain briefly to see if fluid moves. Do not flush it.||قطع درناژ: پیچ‌خوردگی و شیرهای بسته را ببینید، هم‌سطح کنید، سپس درن را لحظه‌ای پایین ببرید تا حرکت مایع را ببینید. شست‌وشو ندهید.]]<sup>9,10</sup>"]},
{k:"bpg",n:"[[Blood pressure||فشار خون]]",f:[],d:["[[Repeat the reading in the correct arm with the right cuff, or re-zero the arterial line.||فشار را در بازوی مناسب با کاف درست تکرار کنید یا خط شریانی را دوباره صفر کنید.]]","[[Treat pain, a full bladder and agitation. Give BP drugs only within the ordered range, and avoid sudden drops.||درد، مثانه پر و بی‌قراری را رفع کنید. داروی فشار خون را فقط در محدوده دستور بدهید و از افت ناگهانی بپرهیزید.]]","[[No written target? Ask for the upper and lower limits.||هدف مکتوب ندارید؟ حد بالا و پایین را بپرسید.]]"]},
{k:"body",n:"[[Whole-body threats to the brain||تهدیدهای عمومی برای مغز]]",f:[
 ["fev",2,"[[Temperature above 38 °C||دمای بالاتر از 38 °C]]","3"],
 ["di",2,"[[Urine over 250 mL/h for 2 hours, pale and dilute||ادرار بیش از 250 mL/h به مدت 2 ساعت، کم‌رنگ و رقیق]]",""],
 ["na",2,"[[Sodium outside the ordered range, or changing fast||سدیم خارج از محدوده دستور یا با تغییر سریع]]",""],
 ["worry",3,"[[I am seriously worried, even if the numbers look fine||به‌شدت نگرانم، حتی اگر اعداد خوب به نظر برسند]]",""]],
 d:["@fev@[[Fever: start ordered cooling and look for the source. Prevent shivering.||تب: خنک کردن طبق دستور را شروع کنید و منبع را پیدا کنید. از لرز پیشگیری کنید.]]",
 "@di na@[[Ask for sodium, serum and urine osmolality. Do not use hypotonic fluid unless ordered.||سدیم و اسمولالیته سرم و ادرار را بخواهید. بدون دستور، مایع هیپوتونیک ندهید.]]",
 "@worry@[[Say what you see and ask for a bedside review now.||آنچه را می‌بینید بگویید و همین حالا ارزیابی بر بالین بخواهید.]]"]}],
asks:["[[Come to the bedside now||همین حالا بر بالین بیمار حاضر شوید]]","[[Urgent CT||CT فوری]]","[[Written limits for BP, ICP and CPP||حدود مکتوب فشار خون، ICP و CPP]]","[[Osmotic therapy or drain orders||دستور درمان اسموتیک یا درن]]","[[Whether to pause sedation for an exam||قطع موقت سدیشن برای معاینه]]","[[Neurology or neurosurgery to be called||تماس با نورولوژی یا جراحی مغز]]"],
green:"[[No neurological change was found. Repeat at the ordered interval, and do one check together with the next nurse at handoff.||تغییر عصبی پیدا نشد. در فاصله دستور داده‌شده تکرار کنید و هنگام تحویل شیفت، یک بررسی را همراه با پرستار بعدی انجام دهید.]]",
tabs:[
{k:"nihss",t:"NIHSS",intro:"[[Score what the patient does, not what you think they can do. Take the first answer. Complete NIHSS training before you use it in care.||آنچه بیمار انجام می‌دهد را امتیاز دهید، نه آنچه فکر می‌کنید می‌تواند. پاسخ اول را ثبت کنید. پیش از استفاده بالینی، آموزش NIHSS را بگذرانید.]]<sup>11</sup>",cards:[
 {c:"blue",h:"[[NIH Stroke Scale||مقیاس سکته NIH]]",f:[
  {id:"n1a",l:"[[1a Alertness||1a هوشیاری]]",o:[["0","[[0 · Alert||0 · هوشیار]]"],["1","[[1 · Wakes to minor stimulation||1 · بیداری با تحریک جزئی]]"],["2","[[2 · Needs repeated or strong stimulation||2 · نیاز به تحریک مکرر یا قوی]]"],["3","[[3 · Reflexes only, or none||3 · فقط رفلکس یا بدون پاسخ]]"]]},
  {id:"n1b",l:"[[1b Month and age||1b ماه و سن]]",o:[["0","[[0 · Both right||0 · هر دو درست]]"],["1","[[1 · One right||1 · یکی درست]]"],["2","[[2 · Neither||2 · هیچ‌کدام]]"]]},
  {id:"n1c",l:"[[1c Close eyes, grip hand||1c بستن چشم، مشت کردن دست]]",o:[["0","[[0 · Does both||0 · هر دو]]"],["1","[[1 · Does one||1 · یکی]]"],["2","[[2 · Does neither||2 · هیچ‌کدام]]"]]},
  {id:"n2",l:"[[2 Gaze||2 نگاه]]",o:[["0","[[0 · Normal||0 · طبیعی]]"],["1","[[1 · Partial palsy||1 · فلج نسبی]]"],["2","[[2 · Forced deviation||2 · انحراف کامل]]"]]},
  {id:"n3",l:"[[3 Visual fields||3 میدان بینایی]]",o:[["0","[[0 · No loss||0 · بدون نقص]]"],["1","[[1 · Partial hemianopia||1 · همی‌آنوپی نسبی]]"],["2","[[2 · Complete hemianopia||2 · همی‌آنوپی کامل]]"],["3","[[3 · Both sides, or blind||3 · دوطرفه یا نابینا]]"]]},
  {id:"n4",l:"[[4 Face||4 صورت]]",o:[["0","[[0 · Normal||0 · طبیعی]]"],["1","[[1 · Minor||1 · خفیف]]"],["2","[[2 · Partial, lower face||2 · نسبی، پایین صورت]]"],["3","[[3 · Complete||3 · کامل]]"]]}
  ].concat([["5a","Left arm (10 s)","دست چپ (10 ثانیه)"],["5b","Right arm (10 s)","دست راست (10 ثانیه)"],["6a","Left leg (5 s)","پای چپ (5 ثانیه)"],["6b","Right leg (5 s)","پای راست (5 ثانیه)"]].map(function(x){return {id:"n"+x[0],l:"[["+x[0]+" "+x[1]+"||"+x[0]+" "+x[2]+"]]",o:[["0","[[0 · No drift||0 · بدون افت]]"],["1","[[1 · Drifts, does not hit bed||1 · افت، بدون رسیدن به تخت]]"],["2","[[2 · Some effort, falls to bed||2 · تلاش نسبی، افتادن روی تخت]]"],["3","[[3 · No effort against gravity||3 · بدون توان مقابل جاذبه]]"],["4","[[4 · No movement||4 · بدون حرکت]]"],["UN","[[Untestable: amputation or fused joint||غیرقابل بررسی: قطع عضو یا جوش خوردن مفصل]]"]]}}),[
  {id:"n7",l:"[[7 Limb ataxia||7 آتاکسی اندام]]",o:[["0","[[0 · None||0 · ندارد]]"],["1","[[1 · One limb||1 · یک اندام]]"],["2","[[2 · Two limbs||2 · دو اندام]]"],["UN","[[Untestable||غیرقابل بررسی]]"]]},
  {id:"n8",l:"[[8 Sensation||8 حس]]",o:[["0","[[0 · Normal||0 · طبیعی]]"],["1","[[1 · Mild to moderate loss||1 · کاهش خفیف تا متوسط]]"],["2","[[2 · Severe or total loss||2 · شدید یا کامل]]"]]},
  {id:"n9",l:"[[9 Language||9 زبان]]",o:[["0","[[0 · Normal||0 · طبیعی]]"],["1","[[1 · Mild to moderate aphasia||1 · آفازی خفیف تا متوسط]]"],["2","[[2 · Severe aphasia||2 · آفازی شدید]]"],["3","[[3 · Mute or global aphasia||3 · بدون گفتار یا آفازی کامل]]"]]},
  {id:"n10",l:"[[10 Slurred speech||10 تکلم نامفهوم]]",o:[["0","[[0 · Normal||0 · طبیعی]]"],["1","[[1 · Mild to moderate||1 · خفیف تا متوسط]]"],["2","[[2 · Severe or mute||2 · شدید یا بدون گفتار]]"],["UN","[[Untestable: breathing tube||غیرقابل بررسی: لوله تراشه]]"]]},
  {id:"n11",l:"[[11 Neglect||11 بی‌توجهی یک‌طرفه]]",o:[["0","[[0 · None||0 · ندارد]]"],["1","[[1 · One sense||1 · یک حس]]"],["2","[[2 · More than one sense, or profound||2 · بیش از یک حس یا شدید]]"]]},
  {id:"np",l:"[[Previous NIHSS||NIHSS قبلی]]",r:[0,42]}]),
  ticks:[["nihdone","[[I scored every item||همه موارد را امتیاز دادم]]"]],
  hint:"[[If 1a is 3, score sensation 2 and language 3.||اگر 1a برابر 3 است، حس را 2 و زبان را 3 بدهید.]]<sup>11</sup>",
  run:function(v,on){
   var un=v.un, s=v.nih;
   if(!v.nn) return {l:"info",h:"[[Total so far||جمع تا اینجا]]: <b class=\"big\">"+s+"</b>. [[Tick the box when every item is scored.||پس از امتیازدهی همه موارد، کادر را علامت بزنید.]]"};
   var d=s-v.np;
   return {l:d>=2?"l2":"info",h:"<bdi dir=\"ltr\">NIHSS <b class=\"big\">"+s+"</b> / 42</bdi>"+(un?" ([["+un+" untestable||"+un+" مورد غیرقابل بررسی]])":"")+(isNaN(d)?"":"<br>[[Change since last||تغییر نسبت به قبل]]: <bdi dir=\"ltr\">"+(d>0?"+":"")+d+"</bdi>")+(d>=4?". [[Call rapid response or your stroke team now.||همین حالا تیم واکنش سریع یا تیم سکته را خبر کنید.]]":d>=2?". [[Call the physician now.||همین حالا با پزشک تماس بگیرید.]]":"")};
  }}]},
{k:"lysis",t:"[[After stroke treatment||پس از درمان سکته]]",cards:[
 {c:"amb",h:"[[Check schedule for the first 24 hours||برنامه بررسی 24 ساعت اول]]",f:[{id:"t0",l:"[[Time treatment started||زمان شروع درمان]]",y:"time"}],
  hint:"[[BP and neuro checks: every 15 minutes for 2 hours, every 30 minutes for 6 hours, then hourly to 24 hours. Your unit's schedule comes first.||فشار خون و بررسی عصبی: هر 15 دقیقه تا 2 ساعت، هر 30 دقیقه تا 6 ساعت، سپس هر ساعت تا 24 ساعت. برنامه بخش شما اولویت دارد.]]<sup>6</sup>",
  run:function(v){
   if(!v.t0) return {l:"info",h:"[[Enter the time to see the next check.||برای دیدن زمان بررسی بعدی، ساعت را وارد کنید.]]"};
   var el=CK.since(v.t0,CK.now()), step=el<120?15:el<480?30:60, next=(Math.floor(el/step)+1)*step;
   return {l:"info",h:"[[Next check at||بررسی بعدی در]] <b class=\"big\">"+CK.plus(v.t0,next)+"</b> [[(every "+step+" min now)||(اکنون هر "+step+" دقیقه)]]<ul><li>[[Every 15 min until||هر 15 دقیقه تا]] "+CK.plus(v.t0,120)+"</li><li>[[Every 30 min until||هر 30 دقیقه تا]] "+CK.plus(v.t0,480)+"</li><li>[[Hourly until||هر ساعت تا]] "+CK.plus(v.t0,1440)+" [[the next day||روز بعد]]</li></ul>"};
  }},
 {c:"redc",h:"[[Watch for||مراقب باشید]]",b:"<ul><li>[[<b>Bleeding in the brain:</b> severe headache, sudden high BP, nausea or vomiting, worse exam. Stop alteplase if running and call.||<b>خونریزی مغزی:</b> سردرد شدید، فشار بالای ناگهانی، تهوع یا استفراغ، بدتر شدن معاینه. اگر آلتپلاز در حال انفوزیون است قطع کنید و تماس بگیرید.]]<sup>6</sup></li><li>[[<b>BP:</b> keep at or below 180/105 for 24 hours. Pushing systolic below 140 after thrombectomy is harmful.||<b>فشار خون:</b> تا 24 ساعت حداکثر 180/105. رساندن سیستولیک به کمتر از 140 پس از ترومبکتومی زیان‌بار است.]]<sup>5</sup></li><li>[[<b>Glucose:</b> treat below 60 mg/dL; 140 to 180 is a reasonable range when high.||<b>قند خون:</b> کمتر از 60 mg/dL را درمان کنید؛ در قند بالا، محدوده 140 تا 180 مناسب است.]]<sup>5</sup></li><li>[[<b>Blood thinners:</b> none for 24 hours after a clot-dissolving drug unless the physician orders otherwise.||<b>ضد انعقاد و ضد پلاکت:</b> تا 24 ساعت پس از داروی حل‌کننده لخته، مگر با دستور پزشک.]]</li><li>[[<b>Lines and tubes:</b> avoid new urinary catheters, feeding tubes and arterial sticks early on if they can wait.||<b>کاتتر و لوله:</b> اگر می‌تواند منتظر بماند، در ساعات اول از سوند ادراری، لوله معده و پونکسیون شریانی جدید بپرهیزید.]]</li></ul>"},
 {c:"nav",h:"[[Brain bleed and aneurysm bleed||خونریزی مغزی و آنوریسم]]",b:"<ul><li>[[<b>ICH:</b> usual systolic goal 140, range 130 to 150. Below 130 may harm. Frequent checks for up to 72 hours.||<b>ICH:</b> هدف معمول سیستولیک 140، محدوده 130 تا 150. کمتر از 130 ممکن است زیان‌بار باشد. بررسی مکرر تا 72 ساعت.]]<sup>8</sup></li><li>[[<b>SAH:</b> give enteral nimodipine on time. Tell the physician before the dose if BP is low. Keep fluid balance even.||<b>SAH:</b> نیمودیپین خوراکی یا گوارشی را سر وقت بدهید. اگر فشار پایین است، پیش از دوز به پزشک بگویید. تعادل مایعات را حفظ کنید.]]<sup>12</sup></li><li>[[Delayed ischemia: a new deficit, or a GCS drop of 2 or more, lasting an hour. Do not wait the hour to call.||ایسکمی تأخیری: نقص جدید یا افت GCS به میزان 2 یا بیشتر که یک ساعت بماند. برای تماس، یک ساعت صبر نکنید.]]<sup>7</sup></li></ul>"}]},
{k:"evd",t:"[[ICP & drain care||مراقبت ICP و درن]]",cards:[
 {c:"blue",h:"[[Every hour with a ventricular drain||هر ساعت با درن بطنی]]",b:"<ol><li>[[Level: the reference mark at the ear canal (tragus). Recheck after every move or bed change.||سطح: علامت مرجع هم‌سطح مجرای گوش (تراگوس). پس از هر جابه‌جایی یا تغییر تخت دوباره بررسی کنید.]]<sup>9,10</sup></li><li>[[Height: is the drip chamber at the ordered level?||ارتفاع: آیا محفظه چکه در سطح دستور داده‌شده است؟]]</li><li>[[Drain: hourly volume, color, clarity.||درناژ: حجم ساعتی، رنگ، شفافیت.]]</li><li>[[Record ICP with the drain closed to drainage for the reading, then reopen it as ordered.||ICP را با بستن موقت مسیر درناژ ثبت کنید و سپس طبق دستور دوباره باز کنید.]]</li><li>[[Site dry, tubing free of kinks, stopcocks in the right position.||محل خشک، لوله بدون پیچ‌خوردگی، شیرها در وضعیت درست.]]</li></ol>"},
 {c:"amb",h:"[[Moving the patient||جابه‌جایی بیمار]]",b:"<ul><li>[[Clamp briefly before you turn, sit up, suction or change bed height. Re-level and reopen right after.||پیش از چرخاندن، نشاندن، ساکشن یا تغییر ارتفاع تخت، درن را کوتاه کلمپ کنید. بلافاصله هم‌سطح و باز کنید.]]<sup>9</sup></li><li>[[For transport, ask the team: open or clamped? If clamped, watch ICP.||برای انتقال از تیم بپرسید: باز یا بسته؟ اگر بسته است، ICP را زیر نظر بگیرید.]]<sup>9</sup></li><li>[[Only trained staff flush a drain, on order. Never aspirate.||فقط افراد آموزش‌دیده و با دستور درن را شست‌وشو می‌دهند. هرگز آسپیره نکنید.]]<sup>9</sup></li></ul>"},
 {c:"nav",h:"[[Reading the ICP wave||خواندن موج ICP]]",b:"<ul><li>[[Normal: three small peaks going down, P1 tallest.||طبیعی: سه قله کوچک رو به پایین، P1 بلندترین.]]</li><li>[[P2 taller than P1: the brain has little room left. Report it.||P2 بلندتر از P1: مغز فضای کمی دارد. گزارش کنید.]]</li><li>[[Flat wave: check level, stopcocks and tubing first.||موج صاف: اول سطح، شیرها و لوله را بررسی کنید.]]</li></ul>"}]}],
review:["[[A fall of 1 point in the motor score, or 2 in the total, is red. A fall of 1 elsewhere is yellow.||افت 1 نمره در امتیاز حرکتی یا 2 نمره در جمع، قرمز است. افت 1 نمره در بخش‌های دیگر، زرد است.]]","[[GCS of 8 or less without a breathing tube is always red, even if it is not new.||GCS برابر 8 یا کمتر بدون لوله تراشه همیشه قرمز است، حتی اگر جدید نباشد.]]","[[ICP over 22 turns red after 5 minutes. CPP under 60 is yellow and under 50 is red.||ICP بالای 22 پس از 5 دقیقه قرمز می‌شود. CPP زیر 60 زرد و زیر 50 قرمز است.]]","[[NIHSS rise of 4 or more is red, 2 to 3 is yellow.||افزایش NIHSS به میزان 4 یا بیشتر قرمز و 2 تا 3 زرد است.]]","[[An entered BP limit replaces the built-in limits (180/105, 220/120, 150). With SAH or head injury and no limit entered, systolic over 160 is yellow.||حد فشار واردشده جایگزین حدود پیش‌فرض (180/105، 220/120، 150) می‌شود. در SAH یا ضربه سر بدون حد واردشده، سیستولیک بالای 160 زرد است.]]","[[Drainage over 20 mL/h comes from one published adult policy. Units differ.||حد درناژ بیش از 20 mL/h از یک دستورالعمل منتشرشده بزرگسالان است. بخش‌ها متفاوت‌اند.]]","[[The check schedule is the common US post-thrombolysis schedule.||برنامه بررسی، برنامه رایج پس از ترومبولیز در آمریکا است.]]"],
refs:["Teasdale G, et al. Glasgow Coma Scale assessment aid: check, observe, stimulate, rate. glasgowcomascale.org","Brennan PM, Murray GD, Teasdale GM. Simplifying the use of prognostic information in traumatic brain injury. Part 1: the GCS-Pupils score. J Neurosurg. 2018;128(6):1612–1620.","Hawryluk GWJ, Aguilera S, Buki A, et al. A management algorithm for patients with intracranial pressure monitoring (SIBICC). Intensive Care Med. 2019;45(12):1783–1794.","McCredie VA, Chavarría J, Baker AJ. How do we identify the crashing traumatic brain injury patient: the intensivist's view. Curr Opin Crit Care. 2021;27(3):320–327.","Prabhakaran S, Gonzalez NR, et al. 2026 guideline for the early management of patients with acute ischemic stroke (AHA/ASA). Stroke. 2026. doi:10.1161/STR.0000000000000513","Minnesota Department of Health. Post-thrombolysis transfer protocol (sample): checks, BP limits, when to stop alteplase, angioedema. And: Powers WJ, et al. 2019 update to the 2018 AHA/ASA guidelines. Stroke. 2019;50:e344–e418.","Delayed cerebral ischemia after aneurysmal subarachnoid hemorrhage (review). PMC12196565. 2025.","Greenberg SM, Ziai WC, Cordonnier C, et al. 2022 guideline for the management of patients with spontaneous intracerebral hemorrhage (AHA/ASA). Stroke. 2022;53:e282–e361.","SNACC. External ventricular drain policy and procedure. apsf.org patient safety resources.","American Nurse. Managing cerebrospinal fluid drainage. myamericannurse.com","NINDS. NIH Stroke Scale. May 2024. ninds.nih.gov","Hoh BL, Ko NU, Amin-Hanjani S, et al. 2023 guideline for the management of patients with aneurysmal subarachnoid hemorrhage (AHA/ASA). Stroke. 2023;54:e314–e370."],
cases:[
["[[Stable||پایدار]]",{e:4,vb:5,m:6,pe:4,pv:5,pm:6,ls:3,rs:3,lr:"b",rr:"b",pc:"same",why:"isch",sbp:148,dbp:82},["all"]],
["[[Small change||تغییر کوچک]]",{e:4,vb:4,m:6,pe:4,pv:5,pm:6,ls:3,rs:3,lr:"b",rr:"b",pc:"same",why:"lys",sbp:188,dbp:96},["all","del"]],
["[[Brain swelling||تورم مغز]]",{e:2,vb:"NT",m:4,pe:3,pm:5,sed:"same",tube:"yes",ls:5,rs:3,lr:"n",rr:"b",pc:"new",why:"tbi",sbp:168,dbp:78,icp:31,icpt:"l"},["all","cush"]],
["[[Sedated, no change||تحت سدیشن، بدون تغییر]]",{e:2,vb:"NT",m:5,pe:2,pm:5,sed:"same",tube:"yes",ls:2,rs:2,lr:"s",rr:"s",pc:"same",why:"sah",sbp:138,dbp:66,icp:12},["all"]]]
});
