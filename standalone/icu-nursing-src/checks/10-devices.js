/* Tool 10: Devices (CRRT, chest tube, temporary pacing). See checks/gen.mjs for the format. */
CK.tool({
slug:"devices",
title:"[[Bedside Devices||دستگاه‌های بالین]]",
sub:"[[CRRT, chest tubes and temporary pacing: what is wrong, what to do first, when to call||CRRT، چست تیوب و پیس‌میکر موقت: مشکل چیست، اول چه کنم، چه زمانی تماس بگیرم]]",
safety:"[[Change device settings only within your training, orders and unit protocol.||تنظیمات دستگاه را فقط در حد آموزش، دستور و پروتکل بخش تغییر دهید.]]",
intro:"[[Look at the patient first, then the device. Choose the devices this patient has.||اول بیمار، بعد دستگاه. دستگاه‌های این بیمار را انتخاب کنید.]]",
checks:[
{k:"dev",c:"nav",h:"[[Devices||دستگاه‌ها]]",ticks:[["ct","[[Chest tube||چست تیوب]]"],["pm","[[Temporary pacing||پیس‌میکر موقت]]"],["cr","[[CRRT||CRRT (دیالیز مداوم)]]"]],f:[{id:"sbp",l:"[[Systolic BP (mmHg)||فشار سیستولیک (mmHg)]]",r:[20,300]},{id:"spo",l:"SpO₂ (%)",r:[30,100]}]},
{k:"c",when:"ct",c:"blue",h:"[[Chest tube||چست تیوب]]",f:[
 {id:"co",l:"[[Drainage in the last hour (mL)||درناژ ساعت گذشته (mL)]]",r:[0,5000]},
 {id:"ch",l:"[[Hours at 200 mL or more||چند ساعت 200 mL یا بیشتر بوده است]]",r:[0,48]},
 {id:"cs",l:"[[Heart or chest surgery in the last 24 h||جراحی قلب یا قفسه سینه در 24 ساعت اخیر]]",o:[["","[[Choose…||انتخاب کنید…]]"],["n","[[No||خیر]]"],["y","[[Yes||بله]]"]]},
 {id:"cw",l:"[[Water seal||محفظه آب (water seal)]]",o:[["","[[Choose…||انتخاب کنید…]]"],["t","[[Moves with breathing, no bubbles||نوسان با تنفس، بدون حباب]]"],["s","[[No movement||بدون نوسان]]"],["b","[[Bubbles sometimes, known leak||گاهی حباب، نشت شناخته‌شده]]"],["c","[[New or constant bubbling||حباب جدید یا مداوم]]"]]}],
 hint:"[[No movement can mean the lung is up, or the tube is blocked or kinked. On suction, movement may be hard to see.||نبود نوسان می‌تواند به معنی باز شدن ریه یا انسداد و پیچ‌خوردگی لوله باشد. در حالت ساکشن، نوسان ممکن است دیده نشود.]]<sup>1</sup>"},
{k:"p",when:"pm",c:"redc",h:"[[Temporary pacing||پیس‌میکر موقت]]",f:[
 {id:"pr",l:"[[Set rate (/min)||ضربان تنظیم‌شده (/min)]]",r:[30,180]},
 {id:"pp",l:"[[Pulse by arterial line or finger (/min)||نبض از خط شریانی یا انگشت (/min)]]",r:[0,250]},
 {id:"pc",l:"[[After each pacing spike||پس از هر اسپایک]]",o:[["","[[Choose…||انتخاب کنید…]]"],["ok","[[A beat follows every spike||هر اسپایک یک ضربان دارد]]"],["nr","[[No spikes: own rate is above the set rate||بدون اسپایک: ریتم بیمار تندتر از تنظیم است]]"],["some","[[Some spikes have no beat||بعضی اسپایک‌ها ضربان ندارند]]"],["none","[[No spike has a beat, or no spikes when needed||هیچ اسپایکی ضربان ندارد یا اسپایک لازم دیده نمی‌شود]]"]]},
 {id:"ps",l:"[[Sensing||حس کردن (sensing)]]",o:[["","[[Choose…||انتخاب کنید…]]"],["ok","[[Pacer waits when the patient beats||با ضربان خود بیمار صبر می‌کند]]"],["bad","[[Spikes land on or near the patient's own beats||اسپایک‌ها روی ضربان بیمار می‌افتند]]"]]},
 {id:"pt",l:"[[Capture threshold (mA)||آستانه capture (mA)]]",r:[0.1,25]},
 {id:"po",l:"[[Output set (mA)||خروجی تنظیم‌شده (mA)]]",r:[0.1,200]}],
 run:function(v){if(isNaN(v.pt)||isNaN(v.po)) return {l:"info",h:"[[Enter threshold and output to see the safety margin.||برای دیدن حاشیه ایمنی، آستانه و خروجی را وارد کنید.]]"}; var x=v.po/v.pt; return {l:x<2?"l2":"l1",h:"[[Output is||خروجی]] <b class=\"big\"><bdi dir=\"ltr\">"+x.toFixed(1)+"×</bdi></b> [[the threshold. Usual margin: 2 to 3 times, by order.||برابر آستانه است. حاشیه معمول: 2 تا 3 برابر، طبق دستور.]]<sup>3</sup>"}}},
{k:"r",when:"cr",h:"CRRT",f:[
 {id:"ri",l:"[[Patient (systemic) ionized calcium (mmol/L)||کلسیم یونیزه بیمار (mmol/L)]]",r:[0.2,3]},
 {id:"rt",l:"[[Total calcium (mg/dL)||کلسیم تام (mg/dL)]]",r:[2,20]},
 {id:"rc",l:"[[Anticoagulation||ضد انعقاد]]",o:[["","[[Choose…||انتخاب کنید…]]"],["cit","[[Citrate||سیترات]]"],["hep","[[Heparin||هپارین]]"],["no","[[None||ندارد]]"]]},
 {id:"rm",l:"[[Temperature (°C)||دما (°C)]]",r:[28,43]},
 {id:"rp",l:"[[Machine now||وضعیت دستگاه]]",o:[["","[[Choose…||انتخاب کنید…]]"],["ok","[[Running, pressures steady||در حال کار، فشارها ثابت]]"],["up","[[Running, filter or transmembrane pressure climbing||در حال کار، فشار فیلتر یا TMP رو به افزایش]]"],["al","[[Alarm keeps returning||آلارم مکرر]]"],["st","[[Stopped||متوقف]]"]]}],
 run:function(v){var x=v.rt*0.2495/v.ri; if(isNaN(x)) return {l:"info",h:"[[On citrate, enter both calcium values to see the ratio.||در سیترات، هر دو مقدار کلسیم را برای دیدن نسبت وارد کنید.]]"}; return {l:x>2.5?"l2":"l1",h:"[[Total to ionized calcium ratio||نسبت کلسیم تام به یونیزه]]: <b class=\"big\">"+x.toFixed(2)+"</b>. "+(x>2.5?"[[Above 2.5: possible citrate build-up.||بالای 2.5: احتمال تجمع سیترات.]]":"[[2.5 or less.||2.5 یا کمتر.]]")+"<sup>5</sup>"}}}],
prep:function(v){v.cr=v.rt*0.2495/v.ri},
evaluate:function(v,on,add,need){
 var ct=on("ct"),pm=on("pm"),cr=on("cr"), low=v.sbp<90;
 if(!ct&&!pm&&!cr) need("[[at least one device||دست‌کم یک دستگاه]]");
 if(isNaN(v.sbp)) need("[[the blood pressure||فشار خون]]"); if(isNaN(v.spo)) need("SpO₂");
 var g=ct?"ct":pm?"pm":"cr";
 if(low) add(3,"[[Systolic BP "+v.sbp+".||فشار سیستولیک "+v.sbp+".]]",g); if(v.spo<90) add(ct?3:2,"SpO₂ "+v.spo+"%.",g);
 if(ct){
  if(isNaN(v.co)) need("[[chest drainage||درناژ قفسه سینه]]"); if(!v.cw) need("[[the water seal||محفظه آب]]"); if(!v.cs) need("[[recent surgery||جراحی اخیر]]");
  if(v.co>=200) add(v.co>=400||v.cs==="y"||v.ch>=4?3:2,"[[Chest drainage "+v.co+" mL in the last hour.||درناژ قفسه سینه "+v.co+" mL در ساعت گذشته.]]","ct");
  else if(v.ch>=4) add(3,"[[Drainage of 200 mL/h or more for "+v.ch+" hours.||درناژ 200 mL/h یا بیشتر به مدت "+v.ch+" ساعت.]]","ct");
  if(v.cw==="c") add(2,"[[New or constant bubbling in the water seal.||حباب جدید یا مداوم در محفظه آب.]]","ct");
  if(v.cw==="s") add(1,"[[Water seal not moving: check for kinks and clots.||نبود نوسان: پیچ‌خوردگی و لخته را بررسی کنید.]]");
 }
 if(pm){
  if(!v.pc) need("[[what follows each spike||وضعیت پس از هر اسپایک]]"); if(!v.ps) need("[[sensing||حس کردن]]"); if(isNaN(v.pr)||isNaN(v.pp)) need("[[set rate and pulse||ضربان تنظیمی و نبض]]");
  if(v.pc==="none") add(3,"[[Pacing is not capturing.||پیس‌میکر capture ندارد.]]","pm"); if(v.pc==="some") add(low||v.pp<40?3:2,"[[Pacing captures only some of the time.||پیس‌میکر فقط گاهی capture دارد.]]","pm");
  if(v.pp<v.pr-5&&v.pc!=="none") add(v.pp<40?3:2,"[[Pulse "+v.pp+" is below the set rate of "+v.pr+".||نبض "+v.pp+" کمتر از ضربان تنظیمی "+v.pr+" است.]]","pm");
  if(v.ps==="bad") add(3,"[[Pacer is not sensing the patient's beats: risk of VT or VF.||پیس‌میکر ضربان بیمار را حس نمی‌کند: خطر VT یا VF.]]","pm");
  if(v.pt>10) add(2,"[[Capture threshold "+v.pt+" mA, above 10.||آستانه capture برابر "+v.pt+" mA، بالای 10.]]","pm"); else if(v.po/v.pt<2) add(2,"[[Output is less than twice the threshold.||خروجی کمتر از دو برابر آستانه است.]]","pm");
 }
 if(cr){
  if(!v.rp) need("[[the machine status||وضعیت دستگاه]]"); if(!v.rc) need("[[the anticoagulation||نوع ضد انعقاد]]"); if(v.rc==="cit"&&isNaN(v.ri)) need("[[ionized calcium||کلسیم یونیزه]]");
  if(v.ri<0.8) add(3,"[[Ionized calcium "+v.ri+" mmol/L.||کلسیم یونیزه "+v.ri+" mmol/L.]]","cr"); else if(v.ri<0.95||v.ri>1.4) add(2,"[[Ionized calcium "+v.ri+" mmol/L.||کلسیم یونیزه "+v.ri+" mmol/L.]]","cr");
  if(v.rc==="cit"&&v.cr>2.5) add(2,"[[Calcium ratio "+v.cr.toFixed(2)+": possible citrate build-up.||نسبت کلسیم "+v.cr.toFixed(2)+": احتمال تجمع سیترات.]]","cr");
  if(v.rm<35) add(2,"[[Temperature "+v.rm+" °C on CRRT.||دما "+v.rm+" °C حین CRRT.]]","cr");
  if(v.rp==="al"||v.rp==="st") add(2,v.rp==="st"?"[[CRRT has stopped.||CRRT متوقف شده است.]]":"[[CRRT alarm keeps returning.||آلارم CRRT مکرر است.]]","cr"); if(v.rp==="up") add(2,"[[Filter pressures climbing: the filter may be clotting.||فشار فیلتر رو به افزایش: احتمال لخته شدن فیلتر.]]","cr");
 }
},
groups:[
{k:"ct",when:"ct",n:"[[Chest tube||چست تیوب]]",f:[
 ["ct1",3,"[[Tube fell out||لوله خارج شده است]]","1"],
 ["ct2",3,"[[Suddenly breathless, low oxygen, or breath sounds gone on one side||تنگی نفس یا افت اکسیژن ناگهانی، یا نبود صدای تنفسی یک طرف]]","1"],
 ["ct3",3,"[[Drainage suddenly stopped after heart surgery, with low BP or full neck veins||قطع ناگهانی درناژ پس از جراحی قلب با فشار پایین یا وریدهای گردن برجسته]]","2"],
 ["ct4",2,"[[Tube came apart from the drainage system||جدا شدن لوله از سیستم درناژ]]","1"],
 ["ct5",2,"[[Crackling swelling under the skin is spreading||گسترش آمفیزم زیرجلدی (کرپیتوس)]]",""],
 ["ct6",2,"[[Drainage turned bright red, cloudy, milky or like food||درناژ قرمز روشن، کدر، شیری یا شبیه غذا شده]]","1"],
 ["ct7",2,"[[Drainage stopped within the first 24 hours||قطع درناژ در 24 ساعت اول]]","1"]],
 d:["[[Follow the tube from chest to box: kinks, clots, loose joints, box upright and below the chest.||لوله را از قفسه سینه تا محفظه دنبال کنید: پیچ‌خوردگی، لخته، اتصال شل، محفظه عمودی و پایین‌تر از قفسه سینه.]]<sup>1</sup>",
 "@ct1@[[Tube out: cover the hole with a gauze dressing taped on three sides, and stay with the patient. If breathing gets worse, lift the dressing.||خروج لوله: سوراخ را با گاز بپوشانید و سه طرف آن را چسب بزنید؛ کنار بیمار بمانید. اگر تنفس بدتر شد، پانسمان را بلند کنید.]]<sup>1</sup>",
 "@ct2@[[Think of a tension pneumothorax. Unclamp and unkink the tube, give oxygen, and prepare for needle or finger decompression by the team.||به پنوموتوراکس فشارنده فکر کنید. لوله را از کلمپ و پیچ‌خوردگی آزاد کنید، اکسیژن بدهید و برای دکمپرسیون توسط تیم آماده شوید.]]",
 "@ct3@[[Think of tamponade. Call the surgeon, and have the chest-opening set and blood ready.||به تامپوناد فکر کنید. با جراح تماس بگیرید و ست باز کردن قفسه سینه و خون را آماده کنید.]]",
 "@ct4@[[Came apart: put the end in sterile water, or clean and reconnect to a new system at once. Do not leave it clamped.||جدا شدن: انتهای لوله را در آب استریل بگذارید یا پس از تمیز کردن فوراً به سیستم جدید وصل کنید. بسته رها نکنید.]]",
 "[[Bubbling: check every joint from the chest down. Do not strip the tube or clamp it routinely.||حباب: همه اتصال‌ها را از قفسه سینه به پایین بررسی کنید. لوله را ندوشید و به‌طور معمول کلمپ نکنید.]]<sup>1</sup>",
 "[[Mark the level with the time, and check hemoglobin and clotting if it is bloody, per order.||سطح را با ساعت علامت بزنید و اگر خونی است، طبق دستور هموگلوبین و انعقاد را بررسی کنید.]]"]},
{k:"pm",when:"pm",n:"[[Temporary pacing||پیس‌میکر موقت]]",f:[
 ["pm1",3,"[[Dizzy, fainted, chest pain or confused with a slow pulse||سرگیجه، غش، درد سینه یا گیجی با نبض کند]]","3"],
 ["pm2",3,"[[Wire pulled out or loose, and the patient depends on pacing||سیم خارج یا شل شده و بیمار وابسته به پیس‌میکر است]]","4"],
 ["pm3",3,"[[New low BP after wires were removed||افت فشار جدید پس از خارج کردن سیم‌ها]]","4"],
 ["pm4",2,"[[Hiccups or chest wall twitching with each spike||سکسکه یا پرش دیواره قفسه سینه با هر اسپایک]]",""],
 ["pm5",2,"[[Low battery, or no spare box or battery at the bedside||باتری ضعیف، یا نبود دستگاه یا باتری یدکی بر بالین]]",""]],
 d:["[[Feel a pulse. The monitor can count spikes as beats.||نبض را لمس کنید. مانیتور ممکن است اسپایک را ضربان بشمارد.]]<sup>3</sup>",
 "[[No capture: check every connection from patient to box and the battery. Turn the output up to the maximum per protocol.||نبود capture: همه اتصال‌ها از بیمار تا دستگاه و باتری را بررسی کنید. طبق پروتکل خروجی را تا حداکثر بالا ببرید.]]<sup>4</sup>",
 "[[Put pacing pads on now. If the patient is unstable, start transcutaneous pacing per protocol. No pulse: start CPR.||همین حالا پدهای پیس را بچسبانید. اگر بیمار ناپایدار است، طبق پروتکل پیس پوستی را شروع کنید. بدون نبض: CPR.]]<sup>4</sup>",
 "[[Not sensing: making the mV number lower makes the box more sensitive. Change it only if trained and ordered.||اختلال حس کردن: کمتر کردن عدد mV دستگاه را حساس‌تر می‌کند. فقط با آموزش و دستور تغییر دهید.]]<sup>4</sup>",
 "[[Ask about potassium, blood gas, temperature and new drugs. They all change the threshold.||پتاسیم، گاز خون، دما و داروهای جدید را بررسی کنید. همه آستانه را تغییر می‌دهند.]]<sup>4</sup>",
 "@pm3@[[After wire removal think of tamponade: ask for an urgent echo.||پس از خروج سیم به تامپوناد فکر کنید: اکوی فوری بخواهید.]]<sup>4</sup>"]},
{k:"cr",when:"cr",n:"CRRT",f:[
 ["cr1",3,"[[Line came apart, or blood is leaking||جدا شدن لاین یا نشت خون]]",""],
 ["cr2",3,"[[Air in the return line with sudden breathlessness||هوا در مسیر برگشت همراه با تنگی نفس ناگهانی]]",""],
 ["cr3",3,"[[Low calcium signs: spasm, long QT, falling BP||علائم کلسیم پایین: اسپاسم، QT طولانی، افت فشار]]","5"],
 ["cr4",2,"[[BP drops or vasopressor rises while fluid is removed||افت فشار یا افزایش وازوپرسور هنگام برداشت مایع]]","5"],
 ["cr5",2,"[[Calcium drip needs keep rising||نیاز رو به افزایش به انفوزیون کلسیم]]","5"],
 ["cr6",2,"[[Pink effluent, or a blood leak alarm||مایع خروجی صورتی یا آلارم نشت خون]]","6"],
 ["cr7",2,"[[Catheter site red, wet or bleeding||محل کاتتر قرمز، خیس یا خونریزی‌دهنده]]",""]],
 d:["@cr1 cr2@[[Stop the blood pump and clamp both lines. Air: left side, head down, 100% oxygen.||پمپ خون را متوقف و هر دو لاین را کلمپ کنید. هوا: پهلوی چپ، سر پایین، اکسیژن 100%.]]",
 "@cr4@[[Set fluid removal to zero or reduce it per protocol, and look for bleeding or sepsis.||برداشت مایع را طبق پروتکل صفر یا کم کنید و به دنبال خونریزی یا سپسیس بگردید.]]",
 "@cr3 cr5@[[Citrate: send ionized and total calcium and a blood gas. If the citrate runs, the calcium drip must run too. If CRRT stops, ask about stopping the calcium.||سیترات: کلسیم یونیزه و تام و گاز خون بفرستید. اگر سیترات برقرار است، انفوزیون کلسیم هم باید برقرار باشد. اگر CRRT متوقف شد، درباره قطع کلسیم بپرسید.]]<sup>5</sup>",
 "[[Return the blood early if the filter is clotting, before it stops. If it cannot be returned, record the blood loss.||اگر فیلتر در حال لخته شدن است، پیش از توقف خون را برگردانید. اگر ممکن نیست، حجم خون ازدست‌رفته را ثبت کنید.]]",
 "[[Stopped machine: adjust drugs that CRRT was clearing, and recheck potassium and acid-base as ordered.||توقف دستگاه: داروهایی را که CRRT پاک می‌کرد با پزشک بازبینی کنید و پتاسیم و اسید و باز را طبق دستور کنترل کنید.]]",
 "[[Cold patient: use the blood warmer and an air blanket. CRRT can hide a fever.||بیمار سرد: از گرم‌کننده خون و پتوی هوای گرم استفاده کنید. CRRT می‌تواند تب را پنهان کند.]]<sup>5</sup>"]},
{k:"worry",n:"[[Your concern||نگرانی شما]]",f:[["wr",3,"[[I am seriously worried, even if the numbers look fine||به‌شدت نگرانم، حتی اگر اعداد خوب به نظر برسند]]",""]],d:["[[Say what you see and ask for a bedside review now.||آنچه را می‌بینید بگویید و همین حالا ارزیابی بر بالین بخواهید.]]"]}],
asks:["[[Come to the bedside now||همین حالا بر بالین بیمار حاضر شوید]]","[[Chest X-ray or bedside ultrasound||عکس قفسه سینه یا سونوگرافی بر بالین]]","[[Suction, output or rate settings in writing||تنظیمات مکتوب ساکشن، خروجی یا ضربان]]","[[Surgeon, cardiology or nephrology to be called||تماس با جراح، قلب یا نفرولوژی]]","[[Drainage limit that should make me call||حد درناژ برای تماس]]","[[New fluid-removal goal||هدف جدید برداشت مایع]]"],
green:"[[The devices are working as expected. Recheck them every hour and after every move.||دستگاه‌ها طبق انتظار کار می‌کنند. هر ساعت و پس از هر جابه‌جایی دوباره بررسی کنید.]]",
tabs:[
{k:"chest",t:"[[Chest tube care||مراقبت چست تیوب]]",cards:[
 {c:"blue",h:"[[Hourly check||بررسی ساعتی]]",b:"<ol><li>[[Patient: breathing, SpO₂, breath sounds on both sides, pain.||بیمار: تنفس، SpO₂، صدای تنفسی دو طرف، درد.]]</li><li>[[Site: dressing dry, no crackling under the skin.||محل: پانسمان خشک، بدون کرپیتوس زیر پوست.]]</li><li>[[Tube: no kinks or loops hanging down, joints taped.||لوله: بدون پیچ یا حلقه آویزان، اتصال‌ها محکم.]]</li><li>[[Box: upright, below the chest, water at the 2 cm line, suction as ordered (often −20 cmH₂O).||محفظه: عمودی، پایین‌تر از قفسه سینه، آب در خط 2 cm، ساکشن طبق دستور (اغلب −20 cmH₂O).]]<sup>1</sup></li><li>[[Drainage: amount, color, change from last hour.||درناژ: مقدار، رنگ، تغییر نسبت به ساعت قبل.]]</li></ol><p>[[Keep at the bedside: two padded clamps, sterile water, gauze and tape.||بر بالین نگه دارید: دو کلمپ روکش‌دار، آب استریل، گاز و چسب.]]</p>"},
 {c:"amb",h:"[[Clamp only when||فقط در این موارد کلمپ کنید]]",b:"<ul><li>[[Changing the drainage box, for seconds||تعویض محفظه، برای چند ثانیه]]</li><li>[[Finding an air leak, briefly||پیدا کردن محل نشت هوا، کوتاه]]</li><li>[[A physician orders a clamp trial||پزشک آزمایش کلمپ را دستور دهد]]</li></ul><p>[[Do not clamp for transport. Take it off suction and keep the box below the chest.||برای انتقال کلمپ نکنید. از ساکشن جدا کنید و محفظه را پایین‌تر از قفسه سینه نگه دارید.]]<sup>1</sup></p>"}]},
{k:"pace",t:"[[Pacing care||مراقبت پیس‌میکر]]",cards:[
 {c:"redc",h:"[[Name the problem||نام مشکل]]",b:"<div class=\"tw\"><table><tr><th>[[You see||می‌بینید]]</th><th>[[Problem||مشکل]]</th><th>[[Usual causes||علل معمول]]</th></tr><tr><td>[[Spike, no beat||اسپایک بدون ضربان]]</td><td><b>[[Failure to capture||نبود capture]]</b></td><td>[[Wire moved, output too low, potassium, acid, drugs||جابه‌جایی سیم، خروجی کم، پتاسیم، اسیدوز، دارو]]</td></tr><tr><td>[[No spike when one is due||نبود اسپایک در زمان لازم]]</td><td><b>[[Failure to pace, or oversensing||نبود تحریک یا حساسیت بیش از حد]]</b></td><td>[[Loose cable, battery, shivering or electrical noise||کابل شل، باتری، لرز یا نویز الکتریکی]]</td></tr><tr><td>[[Spike on top of own beats||اسپایک روی ضربان بیمار]]</td><td><b>[[Undersensing||حساسیت ناکافی]]</b></td><td>[[mV number set too high, wire moved||عدد mV زیاد، جابه‌جایی سیم]]</td></tr></table></div><p><sup>4</sup></p>"},
 {c:"blue",h:"[[Every shift||هر شیفت]]",b:"<ul><li>[[Chart mode, rate, output (mA), sensitivity (mV), the rhythm under the pacer if safe to check, and wire position.||مد، ضربان، خروجی (mA)، حساسیت (mV)، ریتم زمینه‌ای در صورت ایمن بودن بررسی، و محل سیم را ثبت کنید.]]</li><li>[[Threshold tests are done at least daily by trained staff, with a defibrillator nearby.||آزمون آستانه دست‌کم روزانه توسط فرد آموزش‌دیده و با دفیبریلاتور در دسترس انجام می‌شود.]]<sup>4</sup></li><li>[[Lock the box, keep it dry and secured to the patient, and cover bare wire ends with insulation. Wear gloves.||دستگاه را قفل، خشک و به بیمار ثابت نگه دارید و سر سیم‌های لخت را عایق کنید. دستکش بپوشید.]]</li><li>[[Spare battery and box, and pacing pads, at the bedside.||باتری و دستگاه یدکی و پدهای پیس بر بالین باشد.]]</li></ul>"}]},
{k:"crrt",t:"[[CRRT alarms||آلارم‌های CRRT]]",cards:[
 {c:"blue",h:"[[Which alarm?||کدام آلارم؟]]",f:[{id:"al",l:"[[Alarm||آلارم]]",o:[["","[[Choose…||انتخاب کنید…]]"],["a","[[Access pressure very negative||فشار مسیر گرفتن خون بسیار منفی]]"],["r","[[Return pressure high||فشار برگشت بالا]]"],["f","[[Filter or transmembrane pressure high||فشار فیلتر یا TMP بالا]]"],["d","[[Disconnection, or pressure too low||جدا شدن یا فشار بسیار کم]]"],["i","[[Air detected||تشخیص هوا]]"],["b","[[Blood leak||نشت خون]]"],["w","[[Bag weight or balance||وزن کیسه یا تعادل]]"]]}],
  run:function(v){var A={
   a:"Coughing, moving or suctioning?||سرفه، حرکت یا ساکشن؟;Kinked, clamped or twisted line, or bent hip or neck?||لاین پیچ‌خورده یا کلمپ‌شده، یا خم بودن ران یا گردن؟;Dry patient? Tell the physician.||بیمار کم‌حجم است؟ به پزشک بگویید.;Lower the blood flow briefly, reposition. Swap the lines only per protocol.||جریان خون را کوتاه کم کنید و وضعیت را تغییر دهید. جابه‌جایی لاین‌ها فقط طبق پروتکل.",
   r:"Kinked or clamped return line, or patient moving?||پیچ‌خوردگی یا کلمپ مسیر برگشت، یا حرکت بیمار؟;Clot in the return chamber or catheter?||لخته در محفظه برگشت یا کاتتر؟;Do not force a flush against resistance.||در برابر مقاومت با فشار شست‌وشو ندهید.",
   f:"Clots or dark streaks in the filter?||لخته یا رگه تیره در فیلتر؟;Clamped or kinked line after the filter?||کلمپ یا پیچ‌خوردگی پس از فیلتر؟;Check that the anticoagulant is really running.||مطمئن شوید ضد انعقاد واقعاً در حال تجویز است.;Rising steadily: return the blood now and plan a new filter.||افزایش پیوسته: همین حالا خون را برگردانید و فیلتر جدید آماده کنید.",
   d:"Look at the catheter and all joints first, under the blanket too.||اول کاتتر و همه اتصال‌ها را ببینید، حتی زیر پتو.;If a line is off: stop the pump, clamp both sides, and call for help.||اگر لاینی جدا شده: پمپ را متوقف، هر دو طرف را کلمپ و کمک بخواهید.;All connected: the blood flow may be too slow, or the pressure pod needs reseating.||اگر وصل است: شاید جریان خون کم است یا سنسور فشار باید دوباره جا بیفتد.",
   i:"Do not override the alarm.||آلارم را نادیده نگیرید.;Look for loose joints, empty bags and foam.||اتصال شل، کیسه خالی و کف را بررسی کنید.;Clear the air with the on-screen steps.||هوا را طبق مراحل روی صفحه خارج کنید.",
   b:"Look at the effluent: pink or red?||مایع خروجی را ببینید: صورتی یا قرمز؟;A bubble or light on the sensor can cause a false alarm.||حباب یا نور روی سنسور می‌تواند آلارم کاذب بدهد.;Test the effluent for blood per protocol. True leak: do not return the blood, change the filter.||مایع خروجی را طبق پروتکل برای خون بررسی کنید. نشت واقعی: خون را برنگردانید و فیلتر را عوض کنید.",
   w:"Bag swinging, resting on something, or on the wrong hook?||کیسه تاب می‌خورد، به چیزی تکیه دارد یا روی قلاب اشتباه است؟;Unbroken seal or closed clamp?||پین کیسه نشکسته یا کلمپ بسته است؟;Do not keep pressing continue: the fluid balance will be wrong.||مرتب دکمه ادامه را نزنید: تعادل مایعات اشتباه می‌شود."}[v.al];
   return A?{l:"info",h:"<ol><li>"+A.split(";").map(function(x){return "[["+x+"]]"}).join("</li><li>")+"</li></ol><sup>6</sup>"}:{l:"info",h:"[[Choose an alarm to see the steps.||برای دیدن مراحل، یک آلارم انتخاب کنید.]]"}}},
 {c:"nav",h:"[[Dose and fluid removal||دوز و برداشت مایع]]",f:[{id:"de",l:"[[Total effluent (mL/h)||کل مایع خروجی (mL/h)]]",r:[100,12000]},{id:"dw",l:"[[Weight (kg)||وزن (kg)]]",r:[25,350]},{id:"dn",l:"[[Net fluid removal (mL/h)||برداشت خالص مایع (mL/h)]]",r:[0,1500]}],
  run:function(v){var d=v.de/v.dw, n=v.dn/v.dw, o=[]; if(!isNaN(d)) o.push("[[Dose||دوز]]: <bdi dir=\"ltr\"><b class=\"big\">"+d.toFixed(0)+"</b> mL/kg/h</bdi>. [[Usual delivered dose: 20 to 25, so 25 to 30 is often ordered.||دوز معمول دریافتی: 20 تا 25؛ بنابراین اغلب 25 تا 30 دستور داده می‌شود.]]<sup>5</sup>"); if(!isNaN(n)) o.push("[[Net removal||برداشت خالص]]: <bdi dir=\"ltr\"><b>"+n.toFixed(1)+"</b> mL/kg/h</bdi>"); return {l:"info",h:o.length?o.join("<br>"):"[[Enter the numbers from the machine.||اعداد دستگاه را وارد کنید.]]"}}},
 {c:"amb",h:"[[Citrate in brief||سیترات به اختصار]]",b:"<ul><li>[[Two calcium samples: after the filter (is the filter protected?) and from the patient (is the patient safe?). Do not mix them up.||دو نمونه کلسیم: پس از فیلتر (آیا فیلتر محافظت می‌شود؟) و از بیمار (آیا بیمار ایمن است؟). آن‌ها را اشتباه نگیرید.]]</li><li>[[One published protocol keeps patient ionized calcium at 1.05 to 1.25 mmol/L, checked at 2, 4 and 6 hours and then every 6 hours. It calls the team below 0.95 or above 1.4.||یک پروتکل منتشرشده کلسیم یونیزه بیمار را 1.05 تا 1.25 mmol/L نگه می‌دارد و در ساعت 2، 4 و 6 و سپس هر 6 ساعت می‌سنجد. زیر 0.95 یا بالای 1.4 با تیم تماس می‌گیرد.]]<sup>7</sup></li><li>[[Citrate build-up: patient ionized calcium falling, total calcium rising, more acid, calcium drip going up. Liver failure and shock raise the risk.||تجمع سیترات: افت کلسیم یونیزه، افزایش کلسیم تام، اسیدوز بیشتر، افزایش انفوزیون کلسیم. نارسایی کبد و شوک خطر را بالا می‌برد.]]<sup>5</sup></li><li>[[Watch phosphorus, potassium and magnesium: they fall on CRRT.||فسفر، پتاسیم و منیزیم را پایش کنید: در CRRT افت می‌کنند.]]<sup>5</sup></li></ul>"}]}],
review:["[[Chest drainage of 200 mL in one hour is yellow. It is red after heart or chest surgery, at 400 mL, or after 4 hours. Surgeons often set tighter limits.||درناژ 200 mL در یک ساعت زرد است. پس از جراحی قلب یا قفسه سینه، در 400 mL، یا پس از 4 ساعت قرمز می‌شود. جراحان اغلب حدود سخت‌گیرانه‌تری دارند.]]","[[A disconnected chest tube is yellow if the patient is stable; a tube that is out is red.||جدا شدن چست تیوب در بیمار پایدار زرد و خروج کامل آن قرمز است.]]","[[Pacing that does not sense is always red, because of the risk of VT or VF.||پیس‌میکری که حس نمی‌کند همیشه قرمز است، به دلیل خطر VT یا VF.]]","[[An output under twice the threshold is yellow.||خروجی کمتر از دو برابر آستانه زرد است.]]","[[Raising pacing output to the maximum when capture is lost is written as \"per protocol\". Please confirm nurses may do this in your unit.||بالا بردن خروجی تا حداکثر هنگام از دست رفتن capture «طبق پروتکل» نوشته شده است. لطفاً تأیید کنید پرستاران بخش شما مجاز به آن هستند.]]","[[Ionized calcium limits on CRRT come from one published citrate protocol; red under 0.8 is this tool's choice.||حدود کلسیم یونیزه در CRRT از یک پروتکل منتشرشده سیترات است؛ حد قرمز زیر 0.8 انتخاب این ابزار است.]]"],
refs:["Open RN Nursing Advanced Skills. Chapter 6: manage chest tube drainage systems. WTCS Pressbooks.","Early chest re-exploration for excessive bleeding in post cardiac surgery patients: does it matter? PMC8212849.","StatPearls. Temporary cardiac pacing. NCBI Bookshelf NBK549874.","Temporary epicardial pacing after cardiac surgery: settings, threshold checks and troubleshooting (review). PMC10433321.","Continuous kidney replacement therapy: practical review of dose, citrate and complications. PMC9717642.","Alberta Health Services. Dialyzing Wisely: CRRT alarm management care pathway.","Regional citrate anticoagulation protocol for CKRT, calcium titration table. Kidney360. doi:10.34067/KID.0005342020 (PMC8740983)."],
cases:[
["[[Chest tube, stable||چست تیوب، پایدار]]",{sbp:124,spo:97,co:40,cs:"n",cw:"t"},["all","ct"]],
["[[Air leak||نشت هوا]]",{sbp:118,spo:94,co:30,cs:"n",cw:"c"},["all","ct"]],
["[[Pacer not capturing||پیس‌میکر بدون capture]]",{sbp:78,spo:93,pr:80,pp:34,pc:"none",ps:"ok",pt:8,po:10},["all","pm","pm1"]],
["[[CRRT on citrate||CRRT با سیترات]]",{sbp:104,spo:96,ri:0.9,rt:10.4,rc:"cit",rm:35.8,rp:"ok"},["all","cr","cr5"]]]
});
