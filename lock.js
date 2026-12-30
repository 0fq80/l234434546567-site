// A simple code screen shown before any page of the site.
// It keeps casual visitors out. It is not real security: the site's files are public.
(() => {
  const OPEN = 3812897567;
  const KEY = "site-open";
  const mix = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  try { if (localStorage.getItem(KEY) === String(OPEN)) return; } catch {}

  const root = document.documentElement;
  const style = document.createElement("style");
  style.textContent = `
    html.locked body { visibility: hidden; }
    #lock, #lock * { box-sizing: border-box; }
    #lock { position: fixed; inset: 0; z-index: 99999; display: grid; place-items: center; padding: 24px; color: #fff; text-align: center;
      font: 16px/1.5 'Poppins', sans-serif; background: linear-gradient(135deg, #090a1a, #1a1233, #050509); }
    #lock form { display: block; width: 100%; max-width: 320px; margin: 0; padding: 0; }
    #lock h1 { font-size: 1.7rem; line-height: 1.2; margin: 0 0 20px; color: #fff; }
    #lock input { box-sizing: border-box; width: 100%; padding: 14px; font: inherit; font-size: 1.6rem; letter-spacing: .4em; text-align: center; color: #fff;
      background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.3); border-radius: 20px; }
    #lock button { width: 100%; margin-top: 12px; padding: 14px; font: inherit; font-weight: 800; border: 0; border-radius: 999px; cursor: pointer;
      color: #170718; background: linear-gradient(135deg, #ff8fab, #ffc2d1); }
    #lock :focus-visible { outline: 3px solid #ffc2d1; outline-offset: 2px; }
    #lock p { min-height: 1.5em; margin: 14px 0 0; color: #ffc2d1; }`;
  root.append(style);
  root.classList.add("locked");

  const show = () => {
    const lock = document.createElement("div");
    lock.id = "lock";
    lock.innerHTML = `<form><h1>Enter our code ❤️</h1>
      <input type="password" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Code">
      <button>Open</button><p role="alert"></p></form>`;
    const input = lock.querySelector("input");
    // Keep typing here from reaching the page underneath.
    for (const type of ["keydown", "keyup", "keypress"]) lock.addEventListener(type, (e) => e.stopPropagation());
    lock.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (mix(input.value.trim()) !== OPEN) {
        lock.querySelector("p").textContent = "That's not it. Try again?";
        input.value = "";
        input.focus();
        return;
      }
      try { localStorage.setItem(KEY, String(OPEN)); } catch {}
      root.classList.remove("locked");
      lock.remove();
    });
    root.append(lock);
    input.focus();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", show);
  else show();
})();

