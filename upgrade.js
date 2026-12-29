// AVCOE Study Hub: back button system + UI polish
(() => {
  const $ = id => document.getElementById(id);
  const open = id => !$(id).classList.contains("hide");

  const css = document.createElement("style");
  css.textContent = `
  @import url("https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap");
  html:root{--bg:#101418;--c:#1a2027;--c2:#232b34;--b:#313b46;--t:#f4f6f8;--m:#9aa7b4;--p:#ffb020;--p2:#ffb020}
  html[data-t=light]{--bg:#f4f6fa;--c:#fff;--c2:#eaeef4;--b:#dbe2ea;--t:#17212b;--m:#5d6b79;--p:#e59500;--p2:#e59500}
  body{font-family:"Plus Jakarta Sans",system-ui,sans-serif}
  body:before,body:after{display:none}
  button{background:var(--p);color:#1b1300;font-weight:700}
  .card{background:var(--c);box-shadow:none;border-radius:18px}
  .top{background:var(--bg)}
  .logo{background:var(--p);border-radius:12px}
  .hero{background:#1f5c4a;color:#fff;border:6px solid #a9784a;border-radius:14px;padding:22px 18px}
  .hero h1{font-size:25px}
  .sbar{position:sticky;top:calc(63px + env(safe-area-inset-top,0px));z-index:15;display:flex;gap:8px;align-items:center;padding:8px 0;background:var(--bg)}
  .sbar input{margin:0;border-radius:99px;padding-left:20px;background:var(--c)}
  #bk{flex:none;width:46px;height:46px;padding:0;font-size:24px;border-radius:50%}
  .sec{font-weight:800}
  .grid{grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:22px 12px;padding-top:12px}
  .item{text-align:left;padding:14px;min-height:128px;border:0;border-radius:0 14px 14px 14px;background:hsl(var(--h) 70% 78%);color:#14202b;animation:none}
  .item:before{content:"";position:absolute;left:0;bottom:100%;width:46%;height:11px;border-radius:10px 10px 0 0;background:inherit}
  .item:hover{transform:translateY(-3px);box-shadow:0 10px 20px rgba(0,0,0,.25)}
  .item:active{transform:scale(.97)}
  .item .i{font-size:30px;margin-bottom:10px}
  .item .nm{font-weight:800;font-size:15px;line-height:1.3}
  .item small{color:#3b4a58;font-weight:700}
  .fv{color:rgba(20,32,43,.35)}.fv.on{color:#a85a00}
  .nw{top:auto;left:auto;right:10px;bottom:10px;background:#14202b;color:#fff}
  button:focus-visible,input:focus-visible{outline:2px solid var(--p);outline-offset:2px}
  @media(max-width:640px){
    .grid{grid-template-columns:repeat(2,1fr)}
    .modal{align-items:flex-end;padding:0}
    .modal .card{border-radius:22px 22px 0 0;padding-bottom:calc(22px + env(safe-area-inset-bottom,0px))}
  }
  @media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}`;
  document.head.appendChild(css);

  // search bar sticky + back button
  const q = $("q"), bar = document.createElement("div"), bk = document.createElement("button");
  bar.className = "sbar";
  bk.id = "bk"; bk.textContent = "‹"; bk.className = "hide"; bk.setAttribute("aria-label", "Back");
  q.before(bar); bar.append(bk, q);

  let depth = 0, skip = false;
  const searching = () => !!q.value.trim();
  const upgrading = () => open("pending") && open("tb");
  const inApp = () => open("app") || upgrading();
  function level() {
    if (!searching()) depth = Math.max(0, $("crumb").querySelectorAll("b").length - 1);
    return depth + searching() + open("viewer") + open("rq") + upgrading();
  }
  const pos = () => history.state?.d;

  // history ko screen ke saath match rakho
  function sync() {
    if (!inApp()) return;
    const want = level() + 1;
    bk.classList.toggle("hide", want === 1);
    if (pos() === undefined) history.replaceState({ d: 0 }, "");
    if (want > pos()) for (let i = pos() + 1; i <= want; i++) history.pushState({ d: i }, "");
    else if (want < pos()) { skip = true; history.go(want - pos()); }
  }
  const later = () => setTimeout(sync, 0);
  document.addEventListener("click", later, true);
  q.addEventListener("input", later);

  // ek back = ek step peeche
  function step() {
    if (open("viewer")) window.closeViewer();
    else if (open("rq")) window.closeReq();
    else if (upgrading()) window.backToApp();
    else if (searching()) { q.value = ""; q.dispatchEvent(new Event("input")); }
    else if (depth > 0) window.goTo(depth - 1);
  }
  bk.onclick = e => { e.stopPropagation(); history.back(); };

  addEventListener("popstate", () => {
    if (skip) { skip = false; return; }
    if (!inApp()) return;
    if (level() > 0) { step(); bk.classList.toggle("hide", level() === 0); }
    else if (pos() === 0) {
      const t = $("toast");
      t.textContent = "Exit karne ke liye dobara back dabao";
      t.classList.add("on");
      setTimeout(() => t.classList.remove("on"), 2000);
    }
  });
})();
