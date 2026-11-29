/* Harbor website chat. Members paste this on their own site:
   <script src="https://YOUR-HARBOR-SITE/js/widget.js" data-business="BUSINESS_ID" defer></script> */
(() => {
  const me = document.currentScript || document.querySelector('script[data-business][src*="widget.js"]');
  if (!me || window.__harborWidget) return;
  window.__harborWidget = true;
  const id = me.dataset.business, api = new URL('../api/widget', me.src).href;
  const KEY = 'harbor_widget_' + id;
  let history = [];
  try { history = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch {}

  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:2147483000';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    *{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
    .fab{display:flex;align-items:center;gap:10px;border:0;border-radius:999px;padding:14px 20px;background:var(--c);color:#fff;font:600 15px system-ui;cursor:pointer;box-shadow:0 14px 34px -12px rgba(0,0,0,.45)}
    .fab:focus-visible,.send:focus-visible,input:focus-visible{outline:3px solid #FFB547;outline-offset:2px}
    .panel{position:absolute;right:0;bottom:64px;width:min(370px,calc(100vw - 36px));height:min(540px,calc(100vh - 110px));background:#fff;border-radius:20px;box-shadow:0 30px 70px -20px rgba(0,0,0,.4);display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(0,0,0,.08)}
    .panel[hidden]{display:none}
    header{padding:16px 18px;background:var(--c);color:#fff}
    header b{display:block;font-size:16px}header small{opacity:.85;font-size:12.5px}
    .log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:8px;background:#F5F9FC}
    .m{max-width:84%;padding:10px 13px;border-radius:16px;font-size:14.5px;line-height:1.45;white-space:pre-wrap;color:#0F1E33}
    .a{background:#fff;border:1px solid rgba(0,0,0,.07);border-bottom-left-radius:5px}
    .u{align-self:flex-end;background:var(--c);color:#fff;border-bottom-right-radius:5px}
    .typing{opacity:.6;font-style:italic}
    form{display:flex;gap:8px;padding:12px;border-top:1px solid rgba(0,0,0,.07)}
    input{flex:1;border:1px solid rgba(0,0,0,.15);border-radius:999px;padding:11px 15px;font-size:15px;color:#0F1E33}
    .send{border:0;border-radius:999px;padding:0 16px;background:var(--c);color:#fff;font-weight:600;cursor:pointer}
    .note{margin:0;padding:0 14px 10px;font-size:11.5px;color:#55647A;text-align:center}
  </style>
  <div class="panel" hidden role="dialog" aria-label="Chat">
    <header><b class="co">Chat with us</b><small>Answered by Harbor, an AI assistant</small></header>
    <div class="log" aria-live="polite"></div>
    <form><input aria-label="Your message" placeholder="Type your message\u2026" maxlength="1000" autocomplete="off"><button class="send" type="submit">Send</button></form>
    <p class="note">AI assistant. Don't share sensitive details. Powered by Harbor.</p>
  </div>
  <button class="fab" type="button" aria-expanded="false"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg> Chat with us</button>`;
  const $ = s => root.querySelector(s);
  const panel = $('.panel'), log = $('.log'), fab = $('.fab'), form = $('form'), input = $('input');
  host.style.setProperty('--c', '#0B6E99');
  root.host.style.setProperty('--c', '#0B6E99');

  const add = (role, text, cls = '') => { const d = document.createElement('div'); d.className = `m ${role === 'user' ? 'u' : 'a'} ${cls}`; d.textContent = text; log.append(d); log.scrollTop = log.scrollHeight; return d; };
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(history.slice(-20))); } catch {} };

  let greeting = 'Hi! How can I help?';
  fetch(api + '?id=' + encodeURIComponent(id)).then(r => r.ok ? r.json() : null).then(c => {
    if (!c) { host.remove(); return; }
    greeting = c.greeting; $('.co').textContent = c.company;
    root.host.style.setProperty('--c', c.color);
  }).catch(() => host.remove());

  fab.addEventListener('click', () => {
    const open = panel.hidden; panel.hidden = !open; fab.setAttribute('aria-expanded', open);
    if (open && !log.children.length) { add('assistant', greeting); history.forEach(m => add(m.role, m.content)); }
    if (open) input.focus();
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const text = input.value.trim(); if (!text) return;
    input.value = ''; add('user', text); history.push({ role: 'user', content: text });
    const t = add('assistant', 'Typing\u2026', 'typing');
    try {
      const r = await fetch(api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ business_id: id, messages: history }) });
      const j = await r.json();
      t.remove();
      const reply = j.reply || j.error || 'Sorry, something went wrong.';
      add('assistant', reply); if (j.reply) history.push({ role: 'assistant', content: reply }); save();
    } catch { t.textContent = 'Sorry, I couldn\'t connect. Please try again.'; t.classList.remove('typing'); }
  });
  (document.body ? Promise.resolve() : new Promise(r => addEventListener('DOMContentLoaded', r))).then(() => document.body.append(host));
})();
