const ids = ["spotify", "discord"];
let current = 0, timer;

function toggle() {
  document.getElementById(ids[current]).classList.remove("active");
  current = (current + 1) % ids.length;
  document.getElementById(ids[current]).classList.add("active");
  const t = document.getElementById("toast");
  t.textContent = ids[current][0].toUpperCase() + ids[current].slice(1);
  t.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => t.classList.remove("show"), 1000);
}

chrome.runtime.onMessage.addListener((msg) => { if (msg.type === "toggle") toggle(); });
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "i") { e.preventDefault(); toggle(); }
});
