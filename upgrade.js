// AVCOE Study Hub: back button system + UI polish
(() => {
  const $ = id => document.getElementById(id);
  const open = id => !$(id).classList.contains("hide");

  const css = document.createElement("style");
  css.textContent = `
  body:before,body:after{animation:none;opacity:.18}
  .sbar{position:sticky;top:calc(63px + env(safe-area-inset-top,0px));z-index:15;display:flex;gap:8px;align-items:center;padding:4px 0;background:var(--bg)}
  .sbar input{margin:0}
  #bk{flex:none;width:46px;height:46px;padding:0;font-size:24px;background:var(--c2);color:var(--t);border:1px solid var(--b)}
  .hero{background:linear-gradient(135deg,#3b4fc4,#7043c9);color:#fff;border:0}
  .grid{grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
  .item{display:grid;grid-template-columns:48px 1fr 28px;column-gap:12px;align-items:center;text-align:left;padding:14px 12px;border-radius:14px;background:var(--c);border-left:4px solid hsl(var(--h) 70% 60%);animation:none}
  .item:hover{transform:none;box-shadow:none;background:var(--c2)}
  .item:active{transform:scale(.98)}
  .item .i{grid-column:1;grid-row:1/3;margin:0;font-size:32px;text-align:center}
  .item .nm,.item small{grid-column:2;margin:0}
  .fv{position:static;grid-column:3;grid-row:1/3}
  .nw{top:-6px;left:auto;right:12px}
  button:focus-visible,input:focus-visible{outline:2px solid var(--p);outline-offset:2px}
  @media(max-width:640px){
    .grid{grid-template-columns:1fr}
    .item{padding:14px 12px}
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
