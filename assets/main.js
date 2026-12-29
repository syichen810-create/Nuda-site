/* Nuda website, zero requests to campus services. All interactions below use public release data or examples. */
(() => {
  "use strict";
  const $ = (sel, parent=document) => parent.querySelector(sel);
  const $$ = (sel, parent=document) => [...parent.querySelectorAll(sel)];
  const on = (el, event, fn, opts) => el?.addEventListener(event, fn, opts);
  const text = (sel, value) => { $(sel).textContent = value; };
  const smallScreen = window.matchMedia("(max-width:900px)");
  const header = $("#site-bar"), toggle = $(".hamburger"), nav = $("#navigation");
  const sections = $$(".bar nav a").map(link => [link, link.hash && document.getElementById(link.hash.slice(1))]).filter(([,section])=>section);
  const releasePage = $(".document.changelog");
  if (releasePage) $('.bar nav a[href="./changelog.html"]').setAttribute("aria-current","page");

  function closeMenu(focus = false) {
    header.classList.remove("open");
    toggle.setAttribute("aria-label","展开导航");
    toggle.setAttribute("aria-expanded","false");
    if(focus) toggle.focus({preventScroll:true});
  }
  on(toggle,"click",()=>{
    if (header.classList.contains("open")) return closeMenu();
    header.classList.add("open");
    toggle.setAttribute("aria-label","收起导航");
    toggle.setAttribute("aria-expanded","true");
    $("a",nav).focus({preventScroll:true});
  });
  on(document,"click",e=>{
    if (header.classList.contains("open") && !toggle.contains(e.target)) closeMenu();
  });
  on(document,"focusin",e=>{
    if (header.classList.contains("open") && !header.contains(e.target)) closeMenu();
  });
  on(document,"keydown",e=>{
    if (e.key==="Escape" && header.classList.contains("open")) closeMenu(true);
  });
  on(smallScreen,"change",()=>closeMenu());
  let pendingScroll=false;
  function updateBar(){
    pendingScroll=false;
    header.classList.toggle("scrolled",window.scrollY>14);
    const top = Math.min(155, window.innerHeight*.36);
    for(const [link,section] of sections) {
      const rect=section.getBoundingClientRect();
      if (rect.top<=top && rect.bottom>top) {
        if (!link.hasAttribute("aria-current")) link.setAttribute("aria-current","location");
      } else if (link.hasAttribute("aria-current")) link.removeAttribute("aria-current");
    }
  }
  on(window,"scroll",()=>{
    if(!pendingScroll){pendingScroll=true;requestAnimationFrame(updateBar);}
  },{passive:true});
  on(window,"pageshow",updateBar);
  updateBar();

  const picker=$("#picker"), gallery=$("#gallery");
  const editions=JSON.parse($("#download-data").textContent);
  const editionNames={full:"完整版",lite:"轻量版"};
  const params=new URLSearchParams(location.search);
  const previewWx=params.get("preview_wx")==="1";
  const inApp=previewWx || /MicroMessenger|\bQQ\/|QQTheme|Weibo|DingTalk|BytedanceWebview/i.test(navigator.userAgent);
  const apple=/iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);
  const nativeHarmony=/OpenHarmony|HarmonyOS NEXT/i.test(navigator.userAgent) && !/Android/i.test(navigator.userAgent);
  const cannotInstall=apple || nativeHarmony;
  const localPreview=location.protocol==="file:" || /^(localhost|127\.|0\.0\.0\.0|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(location.hostname) || /\.local$/i.test(location.hostname);
  let selected = "full", copiedUrl="", noticeTimer=0, lastNotice;
  // Webviews pass the current page URL to the system browser. Carry the selected build with it.
  function syncEditionURL(edition) {
    if(!inApp || cannotInstall || !/^https?:$/.test(location.protocol))return;
    const target=new URL(location.href);
    if(edition)target.searchParams.set("edition",edition);
    else target.searchParams.delete("edition");
    if(target.href!==location.href){
      try{history.replaceState(history.state,"",target);}catch{}
    }
  }
  on(picker,"close",()=>syncEditionURL(null));
  function notify(message,inside=picker.open) {
    const element=inside?$(".modal-status",picker):$(".toast");
    clearTimeout(noticeTimer);
    if(lastNotice) lastNotice.textContent="";
    lastNotice=element;
    element.textContent=message;
    noticeTimer=setTimeout(()=>{element.textContent="";},2600);
  }
  function openDialog(dialog){
    if (dialog.open) return;
    if (typeof dialog.showModal==="function") dialog.showModal();
    else dialog.setAttribute("open","");
    dialog.scrollTop=0;
    $("[data-close]",dialog)?.focus({preventScroll:true});
  }
  function dismiss(dialog){
    if (dialog.close) dialog.close();
    else dialog.removeAttribute("open");
  }
  for(const dialog of $$("dialog")){
    on($("[data-close]",dialog),"click",()=>dismiss(dialog));
    on(dialog,"click",e=>{
      if(e.target===dialog) {
        const rect=dialog.getBoundingClientRect();
        if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom) dismiss(dialog);
      }
    });
    on(dialog,"close",()=>{
      if(lastNotice) lastNotice.textContent="";
    });
  }
  async function copyValue(value,message) {
    let success=false;
    try{
      if(navigator.clipboard?.writeText){
        await navigator.clipboard.writeText(value);
        success=true;
      }
    }catch{}
    if(!success){
      const proxy = document.createElement("textarea");
      proxy.value=value;
      proxy.readOnly=true;
      proxy.style.cssText="position:fixed;top:0;left:-120vw;opacity:0;font-size:16px";
      const current=document.activeElement;
      (picker.open ? picker : document.body).append(proxy);
      try{proxy.focus({preventScroll:true});proxy.select();proxy.setSelectionRange(0,value.length);success=document.execCommand("copy");}catch{}
      proxy.remove();
      current?.focus({preventScroll:true});
    }
    if(success){notify(message);return;}
    const panel=picker.open ? picker : $("#manual-copy");
    const input=$(".manual",panel);
    input.hidden=false;
    input.value=value;
    openDialog(panel);
    input.focus();
    input.select();
    input.setSelectionRange(0,value.length);
    if(panel===picker)notify("请长按或选中以下内容复制");
  }
  function makeQR(url){
    const box=$("#code-box");
    try{
      const code=window.qrcode(0,"M");
      code.addData(url,"Byte");
      code.make();
      const n=code.getModuleCount(), size=n+8;
      const segments=[];
      for(let y=0;y<n;y++){
        for(let x=0;x<n;x++)if(code.isDark(y,x)) segments.push("M"+(x+4)+" "+(y+4)+"h1v1h-1z");
      }
      box.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 '+size+' '+size+'"><path fill="#fff" d="M0 0h'+size+'v'+size+'H0z"/><path fill="#0f223c" d="'+segments.join("")+'"/></svg>';
      box.setAttribute("aria-label",editionNames[selected]+"下载二维码");
      box.hidden=false;
    }catch{
      box.hidden=true;
      text("#scan-caption","暂时无法生成二维码，请复制链接到手机浏览器。");
    }
  }
  const mobileQR=$("#mobile-qr");
  function toggleQr(visible) {
    mobileQR.setAttribute("aria-expanded",String(visible));
    text("#mobile-qr span",visible?"收起二维码":"显示下载二维码");
  }
  on(mobileQR,"click",()=>toggleQr(mobileQR.getAttribute("aria-expanded")!=="true"));
  function setEdition(name){
    selected = name==="lite"?"lite":"full";
    syncEditionURL(selected);
    const lite=selected==="lite", info=editions[selected], label=editionNames[selected];
    const direct = "./downloads/"+new URL(info.backupDownloadUrl).pathname.split("/").pop();
    const publicPage=new URL("./index.html",location.href);
    publicPage.search="?edition="+selected;
    const source=document.documentElement.dataset.promo;
    if(source)publicPage.searchParams.set("utm_source",source);
    if(source && params.get("nuda_test")==="1")publicPage.searchParams.set("nuda_test","1");
    publicPage.hash="download";
    // A local file or loopback URL cannot be opened by another device.
    const qrTarget=localPreview?info.downloadUrl:publicPage.href;
    copiedUrl=localPreview?info.downloadUrl:new URL(direct,location.href).href;
    const link=$("[data-apk]",picker);
    link.setAttribute("href",direct);
    link.dataset.apk=selected;
    $$(".edition-toggle button").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.edition===selected)));
    text("#download-name","下载"+label+" APK");
    text("#picker-benefit",lite?"支持教务、Excel 和 PDF 导入、粘贴通知。不含图片识别，适合只用文件或教务导入的同学。":"支持教务、Excel 和 PDF 导入，还能在手机上离线识别课表图片和通知截图。");
    $("#pgy").href=info.downloadUrl;
    $("#github").href=info.backupDownloadUrl;
    text("#sha-code",info.sha256);
    $(".checks button").dataset.copy=info.sha256;
    $(".manual",picker).hidden=true;
    $(".modal-status").textContent="";
    $(".guide").hidden=!(inApp||cannotInstall);
    $(".qr-area").hidden=mobileQR.hidden=inApp || cannotInstall;
    link.hidden=inApp || cannotInstall;
    $(".backup").hidden=cannotInstall;
    $(".checks").hidden=cannotInstall;
    $(".lite-notice").hidden=!lite || cannotInstall;
    if(cannotInstall){
      text("#guide-title","当前仅提供安卓版");
      text("#guide-detail","这台设备无法安装 Android 安装包。可以复制"+label+"链接，发送到支持的安卓手机。");
    } else if(inApp) {
      text("#guide-title","请在系统浏览器中下载");
      text("#guide-detail","点右上角「···」，选择「在浏览器中打开」。也可以复制下方"+label+"链接，粘贴到系统浏览器。");
    } else {
      text("#scan-caption","安卓手机扫码下载"+label+(localPreview?" · 蒲公英":""));
      makeQR(qrTarget);
    }
  }
  function openPicker(name){
    $(".checks").open=false;
    toggleQr(false);
    setEdition(name);
    openDialog(picker);
  }
  on(document,"click",e=>{
    const target=e.target.closest("a,button");
    if(!target)return;
    const data=target.dataset;
    if (e.metaKey||e.altKey||e.ctrlKey||e.shiftKey) return;
    if(data.picker){
      if(!picker.showModal) return;
      e.preventDefault();
      openPicker(data.picker);
    } else if(data.edition){
      setEdition(data.edition);
    } else if(data.apk){
      if(inApp||cannotInstall){
        e.preventDefault();
        openPicker(data.apk);
      } else {
        if(e.isTrusted && !e.defaultPrevented)window.dispatchEvent(new CustomEvent("nuda:download",{detail:data.apk}));
        notify("已请求下载"+editionNames[data.apk]+"，可在浏览器下载列表中查看");
      }
    } else if(target.hasAttribute("data-backup") && inApp){
      e.preventDefault();
      copyValue(target.href,"已复制备用链接，请在系统浏览器打开");
    } else if(target.hasAttribute("data-backup") && !cannotInstall && e.isTrusted && !e.defaultPrevented){
      window.dispatchEvent(new CustomEvent("nuda:download",{detail:selected}));
    } else if(target.hasAttribute("data-copy-url")){
      copyValue(copiedUrl,"已复制"+editionNames[selected]+"下载链接");
    } else if(data.copy){
      copyValue(data.copy,target.closest(".checks")?"已复制 SHA-256 校验值":"已复制反馈 QQ 群号");
    }
  });
  const requested=params.get("edition");
  if ((requested==="full"||requested==="lite"||previewWx) && picker.showModal) openPicker(requested);

  if(!gallery) return;
  // Also accept the anchors from links shared before the redesign.
  function legacyAnchor(){
    const anchors={"#faq":"questions","#features":"experience","#pain-points":"experience","#matrix":"campus"};
    if(anchors[location.hash]) document.getElementById(anchors[location.hash])?.scrollIntoView({behavior:"instant"});
  }
  on(window,"hashchange",legacyAnchor);
  on(window,"load",legacyAnchor);
  const shots=$$("[data-shot]",gallery);
  const imageCache=new Map();
  function prepareShot(name) {
    if(imageCache.has(name)) return;
    const image=new Image();
    imageCache.set(name,image);
    image.fetchPriority="low";
    image.src="./screenshots/"+name+".webp";
    image.decode?.().catch(()=>imageCache.delete(name));
  }
  // Prepare only the nearby campus views. Opening the gallery fetches its neighbours.
  if ("IntersectionObserver" in window && !navigator.connection?.saveData) {
    const ahead=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return;
      ahead.disconnect();
      for(const button of $$("[data-service]:not([data-service='rooms'])"))prepareShot(button.dataset.service);
    }, {rootMargin:"580px 0px"});
    ahead.observe($("#campus"));
  }
  const zoom=$("#zoom"), viewport=$(".shot-window",gallery), photo=$("#gallery-image");
  let shotIndex=0, gesture=null, blockClick=false;
  function setZoom(on){
    zoom.setAttribute("aria-pressed",String(on));
    zoom.setAttribute("aria-label",on?"还原截图大小":"放大截图");
    viewport.scrollTop=0;
    viewport.scrollLeft=on?(viewport.scrollWidth-viewport.clientWidth)/2:0;
  }
  function showShot(index){
    shotIndex=(index+shots.length)%shots.length;
    const {shot,label,detail}=shots[shotIndex].dataset;
    photo.src="./screenshots/"+shot+".webp";
    photo.alt="Nuda 简课表 · "+label+"真机截图";
    if(!navigator.connection?.saveData){
      prepareShot(shots[(shotIndex+1)%shots.length].dataset.shot);
      prepareShot(shots[(shotIndex+shots.length-1)%shots.length].dataset.shot);
    }
    text("#shot-title",label);
    text("#shot-detail",detail);
    text("#shot-counter",(shotIndex+1)+" / "+shots.length);
    shots.forEach((item,i)=>item.setAttribute("aria-pressed",String(i===shotIndex)));
    setZoom(false);
  }
  $$("[data-gallery]").forEach(button=>on(button,"click",()=>{
    showShot(Math.max(0,shots.findIndex(item=>item.dataset.shot===button.dataset.gallery)));
    openDialog(gallery);
  }));
  shots.forEach((item,i)=>on(item,"click",()=>showShot(i)));
  $$("[data-turn]").forEach(b=>on(b,"click",()=>showShot(shotIndex+Number(b.dataset.turn))));
  on(gallery,"keydown",e=>{
    if (e.key==="ArrowLeft" || e.key==="ArrowRight"){
      e.preventDefault();showShot(shotIndex+(e.key==="ArrowLeft"?-1:1));
    }
  });
  on(zoom,"click",()=>{
    if (blockClick){blockClick=false;return;}
    setZoom(zoom.getAttribute("aria-pressed")!=="true");
  });
  on(viewport,"touchstart",e=>{
    const t=e.touches[0];
    blockClick=false;
    gesture=e.touches.length===1 && zoom.getAttribute("aria-pressed")==="false" ? {x:t.clientX,y:t.clientY} : null;
  },{passive:true});
  on(viewport,"touchend",e=>{
    if(!gesture) return;
    const x=e.changedTouches[0].clientX-gesture.x, y=e.changedTouches[0].clientY-gesture.y;
    gesture=null;
    if(Math.abs(x)>44 && Math.abs(x)>Math.abs(y)*1.45){
      blockClick=true;showShot(shotIndex+(x>0?-1:1));setTimeout(()=>{blockClick=false},360);
    }
  },{passive:true});
  on(viewport,"touchcancel",()=>{gesture=null;},{passive:true});

  // Sample Monday, based on the demo timetable. All times are minutes after midnight.
  const clock=$("#clock"), scene=$(".scene");
  const stamp=n=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
  function refreshClock(){
    const m=Number(clock.value);
    const before=m<480, next=m>=580, pause=m>=525&&m<535;
    const state=before?"before":next?"next":pause?"break":"current";
    const title=before?"课前提醒":next?"下一节课":pause?"课间休息":"上课中";
    const counter=before?480-m+" 分钟后上课":next?600-m+" 分钟后上课":pause?535-m+" 分钟后继续":(m<525?525-m:580-m)+" 分钟后下课";
    const room=next?"求实楼 302":"信工楼 A204";
    const formatted=stamp(m);
    clock.style.setProperty("--pct",(m-470)/1.2+"%");
    scene.dataset.period=state;
    text("#clock-text",formatted);
    $("#clock-text").dateTime=formatted;
    text("#mini-clock",formatted);
    text("#alarm-title",title);
    text("#alarm-count",counter);
    text("#alarm-class",next?"数据结构与算法":"深度学习原理");
    text("#alarm-room",room);
    text("#alarm-range",next?"10:00 – 11:40":"08:00 – 09:40");
    const taught=m<=525?m-480:m<535?45:m-490;
    $(".note-progress span").style.width=Math.max(0,Math.min(100,taught/90*100))+"%";
    const active=before?"470":next?"590":pause?"530":"505";
    $$("[data-minute]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.minute===active)));
    clock.setAttribute("aria-valuetext",formatted+"，"+title+"，"+counter+"，"+room);
  }
  on(clock,"input",refreshClock);
  $$("[data-minute]").forEach(b=>on(b,"click",()=>{clock.value=b.dataset.minute;refreshClock();}));
  refreshClock();

  // These examples never issue a request to any school or dormitory service.
  const roomOptions=[
    [[101,164],[105,60],[107,82],[108,79],[109,80],[110,81]],
    [[105,60],[108,79],[110,81]],
    [[101,164],[107,82],[108,79],[109,80]]
  ];
  $$("[data-slot]").forEach(button=>on(button,"click",()=>{
    const rooms=roomOptions[Number(button.dataset.slot)];
    $$("[data-slot]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
    text("#room-total",rooms.length+" 间空闲");
    $("#room-grid").replaceChildren(...rooms.map(([number,count])=>{
      const row=document.createElement("div"), size=document.createElement("small");
      row.textContent="A"+number;
      size.textContent=count+" 座";
      row.append(size);
      return row;
    }));
  }));
  const serviceShot=$(".service-shot"), roomDemo=$("#room-demo"), caption=$("#service-caption");
  $$("[data-service]").forEach(button=>on(button,"click",()=>{
    const service=button.dataset.service;
    if ($(".campus-show").dataset.current===service) return;
    $(".campus-show").dataset.current=service;
    $$("[data-service]").forEach(b=>{
      b.classList.toggle("active",b===button);
      b.setAttribute("aria-pressed",String(b===button));
    });
    text(".service-description",$(".service-words span",button).textContent);
    const rooms=service==="rooms";
    serviceShot.hidden=rooms;
    caption.hidden=rooms;
    roomDemo.hidden=!rooms;
    if(!rooms) {
      const label=shots.find(s=>s.dataset.shot===service).dataset.label;
      const image=$("img",serviceShot);
      serviceShot.dataset.gallery=service;
      serviceShot.setAttribute("aria-label","放大"+label+"真机截图");
      image.src="./screenshots/"+service+".webp";
      image.alt=label+"真机截图";
      caption.textContent=label+" · 点开看完整截图";
    }
  }));

  const samples={
    room:{
      msg:"大家注意，今天的数据结构改到创新中心 506 上课。",
      title:"换教室",time:"周一　10:00 – 11:40",from:"A305",to:"创新中心 506",
      action:"确认变更",applied:"已换教室 · 示例",result:"新教室　创新中心 506"
    },
    cancel:{
      msg:"本周五上午的数据结构停课一次，下周照常上课。",
      title:"本次停课",time:"周五　10:00 – 11:40",from:"正常上课",to:"本次停课",
      action:"确认停课",applied:"已停课 · 示例",result:"本周五停课，下周照常上课"
    },
    exam:{
      msg:"数据结构期末考试，1 月 6 日上午 9 点到 11 点，博学楼 302。",
      title:"新增考试",time:"1 月 6 日　09:00 – 11:00",from:"",to:"考场　博学楼 302",
      action:"确认添加",applied:"已加入考表 · 示例",result:"已添加考试　博学楼 302"
    }
  };
  let example="room";
  const applied=new Set();
  function renderSample(){
    const item=samples[example], done=applied.has(example);
    const result=$(".result");
    result.dataset.result=example;
    result.dataset.applied=String(done);
    text("#message-text",item.msg);
    text("#result-kind",item.title);
    text("#result-time", item.time);
    text("#demo-status",done?item.applied:"识别预览 · 示例");
    const change=$("#result-change");
    change.replaceChildren();
    if(item.from&&!done){
      const prev=document.createElement("s");
      prev.textContent=item.from;
      change.append(prev," → ");
    }
    change.append(done?item.result:item.to);
    text("#apply",done?"撤销":item.action);
    result.classList.remove("flip");
    requestAnimationFrame(()=>result.classList.add("flip"));
    $$("[data-message]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.message===example)));
  }
  $$("[data-message]").forEach(b=>on(b,"click",()=>{
    example=b.dataset.message;
    renderSample();
  }));
  on($("#apply"),"click",()=>{
    if(applied.has(example))applied.delete(example);
    else applied.add(example);
    renderSample();
  });
  renderSample();

  // Add arrow-key navigation alongside Tab and the native button controls.
  $$('[role="group"]').forEach(group=>on(group,"keydown",e=>{
    if(group.classList.contains("gallery-dots") || !["ArrowRight","ArrowLeft","ArrowUp","ArrowDown"].includes(e.key))return;
    const buttons=$$("button",group);
    const pos=buttons.indexOf(document.activeElement);
    if(pos===-1)return;
    e.preventDefault();
    const delta=(e.key==="ArrowRight"||e.key==="ArrowDown")?1:-1;
    const focus=buttons[(pos+delta+buttons.length)%buttons.length];
    focus.focus({preventScroll:true});
    focus.click();
  }));
})();
