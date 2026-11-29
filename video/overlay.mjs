// video/overlay.mjs — Runs inside every captured page (via addInitScript).
// Draws a visible cursor (headless Chrome renders none) and a taped-label caption.
// React hydration removes foreign nodes, so everything re-attaches itself if it goes missing.
export function overlayInit() {
  if (window.__fnOverlay) return;
  window.__fnOverlay = true;

  const css = `
    html { scrollbar-width: none !important; scroll-behavior: auto !important; }
    ::-webkit-scrollbar { display: none !important; }
    #__fn-cursor { position: fixed; z-index: 2147483647; left: 0; top: 0; width: 24px; height: 24px; pointer-events: none;
      transform: translate(-100px, -100px); }
    #__fn-cursor svg { width: 100%; height: 100%; filter: drop-shadow(0 3px 6px rgba(0,0,0,.35)); transition: transform .12s; transform-origin: 3px 2px; }
    #__fn-cursor.down svg { transform: scale(.82); }
    #__fn-cursor::after { content: ""; position: absolute; left: -16px; top: -16px; width: 36px; height: 36px; border-radius: 50%;
      border: 3px solid rgba(31,75,153,.55); opacity: 0; transform: scale(.4); }
    #__fn-cursor.down::after { animation: fn-ripple .45s ease-out; }
    @keyframes fn-ripple { 0% { opacity: 1; transform: scale(.4); } 100% { opacity: 0; transform: scale(1.4); } }
    #__fn-caption { position: fixed; z-index: 2147483646; left: 96px; bottom: 48px; pointer-events: none;
      font: 600 24px/1.2 "Spline Sans Mono Variable", ui-monospace, monospace; letter-spacing: .01em;
      color: #FBF8EF; background: #1F4B99; padding: 12px 22px 12px 18px; border-radius: 3px;
      box-shadow: 0 18px 40px -16px rgba(31,75,153,.8); transform: rotate(-1.2deg) translateY(30px); opacity: 0;
      transition: transform .55s cubic-bezier(.3,1.3,.5,1), opacity .3s ease; }
    #__fn-caption::before { content: "✎ "; color: #FFE27A; }
    #__fn-caption.show { opacity: 1; transform: rotate(-1.2deg); }
    #__fn-caption::after { content: ""; position: absolute; left: 22px; top: -10px; width: 70px; height: 18px;
      background: rgba(235,224,195,.9); transform: rotate(-4deg); }
  `;

  const style = document.createElement('style');
  style.textContent = css;
  const cursor = document.createElement('div');
  cursor.id = '__fn-cursor';
  cursor.innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M4 2l15 11-7 1.2L8.4 21 4 2z" fill="#1C1B18" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const cap = document.createElement('div');
  cap.id = '__fn-caption';

  const ensure = () => {
    const head = document.head || document.documentElement;
    if (head && !style.isConnected) head.appendChild(style);
    if (document.body) {
      if (!cursor.isConnected) document.body.appendChild(cursor);
      if (!cap.isConnected) document.body.appendChild(cap);
    }
  };
  setInterval(ensure, 120);
  document.addEventListener('DOMContentLoaded', ensure);

  addEventListener(
    'mousemove',
    (e) => {
      ensure();
      cursor.style.transform = `translate(${e.clientX - 3}px, ${e.clientY - 2}px)`;
    },
    true
  );
  addEventListener('mousedown', () => cursor.classList.add('down'), true);
  addEventListener('mouseup', () => setTimeout(() => cursor.classList.remove('down'), 260), true);

  window.__fnCaption = (text) => {
    ensure();
    cap.classList.remove('show');
    cap.textContent = text;
    if (text) requestAnimationFrame(() => requestAnimationFrame(() => cap.classList.add('show')));
  };
}
