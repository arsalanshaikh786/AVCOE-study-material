// AVCOE Study Hub: back button system
(() => {
  const $ = id => document.getElementById(id);
  const open = id => !$(id).classList.contains("hide");

  const q = $("q");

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

  addEventListener("popstate", () => {
    if (skip) { skip = false; return; }
    if (!inApp()) return;
    if (level() > 0) { step(); }
    else if (pos() === 0) {
      const t = $("toast");
      t.textContent = "Exit karne ke liye dobara back dabao";
      t.classList.add("on");
      setTimeout(() => t.classList.remove("on"), 2000);
    }
  });
})();
