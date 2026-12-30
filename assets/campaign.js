/* Only for the predeclared Nuda stationery links. No ID, cookies or app SDK. */
(() => {
  "use strict";
  const home = new URL(document.currentScript.dataset.home);
  const sources = new Set(["card_day","card_exam","bookmark","planner","tent","poster_day","poster_exam","text_day","text_exam","poster_home","duo_day","duo_exam"]);
  const args = new URLSearchParams(location.search);
  const tag = args.getAll("utm_source");
  const explicit = tag.length === 1 && sources.has(tag[0]) ? tag[0] : null;
  // The exam ticket should open on what it promised, with the same download controls.
  if (explicit?.endsWith("_exam") && document.querySelector(".homepage .hero")) {
    const one = s => document.querySelector(".hero " + s);
    one("h1").firstChild.nodeValue = "哪天考，";
    one("h1 > span").firstChild.nodeValue = "坐几号";
    one(".end-stop").textContent = "？";
    one(".swash").style.left = ".54em";
    one(".swash").style.width = "2.28em";
    one(".context").innerHTML = "把时间、考场和座位号记进课表，考前分次提醒。<br class=\"wide-only\">考试安排记得对照学校通知核实。";
    const phone = one(".hero-phone");
    phone.dataset.gallery = "exams";
    phone.setAttribute("aria-label","放大浏览 Nuda 考试周真机截图");
    one(".hero-phone .screen").src = "./screenshots/exams.webp";
    one(".hero-phone .screen").alt = "Nuda 考试周安排示例";
    one(".class-pop").setAttribute("href","#exams");
    one(".class-pop").setAttribute("aria-label","查看考试周示例");
    one(".pop-sub").textContent = "考试安排示例";
    one(".pop-text strong").textContent = "数据结构";
    one(".pop-time").innerHTML = "博学楼 302 <i></i> 18 号";
  }

  const key = "nuda-promo-v1:";
  const policy = document.getElementById("promo-preference");
  const protectedMode = navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true || window.doNotTrack === "1";
  function off(){
    try {return protectedMode || localStorage.getItem(key+"off") === "1"} catch {return true}
  }
  function draw(){
    if (!policy) return;
    policy.disabled = protectedMode;
    policy.textContent = protectedMode ? "已按浏览器偏好关闭统计" : off() ? "允许此浏览器参与汇总" : "关闭此浏览器的宣传统计";
  }
  if (policy) {
    policy.hidden = false;
    draw();
    policy.addEventListener("click",()=>{
      try {
        if (off()) localStorage.removeItem(key+"off");
        else {
          localStorage.setItem(key+"off","1");
          for(const s of sources)sessionStorage.removeItem(key+s);
          sessionStorage.removeItem(key+"current");
        }
        draw();
      } catch {policy.textContent="当前浏览器已限制本地存储，统计已停用";policy.disabled=true;}
    });
  }

  // Never send from local copies, test domains, unknown sources, embedded frames or opted-out browsers.
  if(location.origin!==home.origin || !location.pathname.startsWith(home.pathname) ||
     self!==top || off() || args.has("preview_wx") || (tag.length && !explicit))return;
  const isHome = location.pathname===home.pathname || location.pathname===home.pathname+"index.html";
  const now=()=>Date.now();
  const lifetime = 30*60*1000;
  const diagnostic=args.get("nuda_test")==="1";
  const pageType=performance.getEntriesByType("navigation")[0]?.type;
  let fromSite=false;
  try {const ref = new URL(document.referrer);fromSite=ref.origin===home.origin&&ref.pathname.startsWith(home.pathname)}catch{}
  let src = explicit;
  let state;
  let cache;
  const localKey=key+(diagnostic?"test:":"");
  try{
    if (!src && (fromSite || pageType==="reload" || pageType==="back_forward")) src=sessionStorage.getItem(localKey+"current");
    if (!sources.has(src)) {
      if (isHome) sessionStorage.removeItem(localKey+"current");
      return;
    }
    cache=localKey+src;
    state=JSON.parse(sessionStorage.getItem(cache)||"null");
    if(!state || !Number.isFinite(state.started) || now()<state.started || now()-state.started>=lifetime){
      if(!explicit || !isHome)return;
      state = {started:now(),visit:false,download:false};
    }
    sessionStorage.setItem(localKey+"current",src);
    document.documentElement.dataset.promo=src;
    sessionStorage.setItem(cache,JSON.stringify(state));
  } catch {return}
  function save(){try{sessionStorage.setItem(cache,JSON.stringify(state))}catch{}}
  const api="https://nuda-campus-metrics.ngoc-le-9613.chatgpt.site/v1/"+(diagnostic?"test":"event");
  const bridge=/MicroMessenger|\bQQ\/|QQTheme|Weibo|DingTalk|BytedanceWebview/i.test(navigator.userAgent);
  const slot=()=>Math.floor(now()/300000);
  // After a confirmed in-app visit, a handoff to the system browser may cross storage contexts.
  // A coarse five-minute bucket carries no per-person token, and is dropped on arrival.
  const incoming=Number(args.get("nuda_continue"));
  if (args.has("nuda_continue") && !bridge) {
    if (explicit && isHome && (incoming===slot() || incoming===slot()-1)) {state.visit=true;save()}
    try{const u=new URL(location.href);u.searchParams.delete("nuda_continue");history.replaceState(history.state,"",u)}catch{}
  }
  function markHandoff(){
    if(!bridge||!state.visit||!isHome||!explicit||off())return;
    try{
      const u=new URL(location.href);
      u.searchParams.set("nuda_continue",String(slot()));
      if(location.href!==u.href)history.replaceState(history.state,"",u);
    } catch {}
  }
  const pending=new Set();
  function send(action,flag){
    if(off() || state[flag] || pending.has(flag) || now()-state.started>=lifetime)return;
    pending.add(flag);
    try {
      // No page URL, other query parameters, referrer, credentials or third-party scripts.
      fetch(api,{method:"POST",mode:"cors",redirect:"error",credentials:"omit",referrerPolicy:"no-referrer",
        headers:{"Content-Type":"text/plain;charset=UTF-8"},body:src+"."+action,keepalive:true,cache:"no-store"})
        .then(r=>{if(r.status===204 && !off()){state[flag]=true;save();if(flag==="visit")markHandoff()}})
        .catch(()=>{}).finally(()=>pending.delete(flag));
    } catch {pending.delete(flag)}
  }
  function visible(){
    if (document.visibilityState==="visible" && !document.prerendering && !off()) {
      if (!state.visit && explicit && isHome) send("visit","visit");
      else markHandoff();
    }
  }
  document.addEventListener("visibilitychange",visible);
  document.addEventListener("prerenderingchange",visible);
  window.addEventListener("pageshow",visible);
  visible();
  // main.js dispatches only for a real download target, never for a version dialog or copy.
  window.addEventListener("nuda:download",event=>{
    if(event.detail!=="full" && event.detail!=="lite")return;
    visible();
    send(event.detail,"download");
  });
})();
