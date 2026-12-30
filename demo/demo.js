// The shareable demo. Each visitor gets a private copy of the invented clients, kept only in this open page.
// Dates move with the calendar, so there is always somebody to call today.
(() => {
  // the phone section: on the public page the code leads to this demo, inside a preview there is no address to give
  window.phoneInfo = async () => (/(\.github\.io|^localhost|^127\.0\.0\.1)$/.test(location.hostname) ? { demo: true, urls: [location.href.split(/[?#]/)[0]] } : null);
  const MADE = '2026-12-26', META = { fromCache: false, hasPendingWrites: false }, colls = new Map(), subs = new Map();
  const copy = x => JSON.parse(JSON.stringify(x)), map = c => colls.get(c) || colls.set(c, new Map()).get(c), hear = p => subs.get(p) || subs.set(p, new Set()).get(p);
  const n = new Date(), days = Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.parse(MADE)) / 864e5);
  const move = s => new Date(Date.parse(s) + days * 864e5).toISOString().slice(0, 10);
  const ready = fetch('samples.json').then(r => r.json()).then(list => { for (const { path, ...d } of JSON.parse(JSON.stringify(list).replace(/\d{4}-\d\d-\d\d/g, move))) { const [c, id] = path.split('/'); map(c).set(id, d); } });
  const snap = (c, id) => { const d = map(c).get(id); return { id, exists: !!d, data: () => d && copy(d), metadata: META }; };
  const all = c => { const docs = [...map(c).keys()].map(id => snap(c, id)); return { docs, size: docs.length, empty: !docs.length, metadata: META }; };
  const wait = new Set();
  const changed = (c, id) => { for (const f of hear(c + '/' + id)) f(snap(c, id)); if (wait.has(c)) return; wait.add(c); setTimeout(() => { wait.delete(c); for (const f of hear(c)) f(all(c)); }, 30); };
  const merge = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? merge(a[k], v) : v; return a; };
  const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(16).padStart(2, '0')).join('');
  const doc = p => {
    const [c, id] = p.split('/');
    return {
      id, path: p, get: async () => { await ready; return snap(c, id); },
      set: async d => { await ready; map(c).set(id, copy(d)); changed(c, id); },
      update: async d => { await ready; const old = map(c).get(id); if (!old) throw { code: 'not_found' }; map(c).set(id, merge(copy(old), copy(d))); changed(c, id); },
      delete: async () => { await ready; map(c).delete(id); changed(c, id); },
      onSnapshot(f, err) { hear(p).add(f); ready.then(() => f(snap(c, id)), e => err?.(e)); return () => hear(p).delete(f); }
    };
  };
  const db = { doc, collection: c => ({ doc: id => doc(c + '/' + (id || uid())), add: async d => { const r = doc(c + '/' + uid()); await r.set(d); return r; }, onSnapshot(f, err) { hear(c).add(f); ready.then(() => f(all(c)), e => err?.(e)); return () => hear(c).delete(f); } }) };
  window.demo = { use: async k => ({ db, user: { id: async () => 'visitor' } })[k] || null };
  // the phone numbers and addresses are invented, so nothing is called or sent from here
  const NAME = { viber: 'Viber', whatsapp: 'WhatsApp', sms: 'SMS', email: 'имейлът' };
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]'); if (a?.dataset.pick) { e.preventDefault(); say('В програмата сега писмото се отваря там, където избрахте. В демото не се праща нищо.'); return; }
    if (a?.dataset.to !== undefined && !document.documentElement.dataset.mail) return; // the page asks which mail first
    if (!a || !(a.dataset.go || a.dataset.to || /^(tel|sms|viber|mailto|whatsapp):|wa\.me\//.test(a.getAttribute('href')))) return;
    e.preventDefault(); e.stopPropagation(); const k = a.dataset.go;
    if (!k) return say('В демото не се звъни и не се праща нищо. В програмата тук се отваря разговорът с клиента.');
    const rest = `В програмата сега се отваря ${NAME[k]} с този клиент. В демото не се праща нищо.`; navigator.clipboard.writeText(a.dataset.msg).then(() => say('Текстът е копиран. ' + rest), () => say(rest));
  }, true);
  // whose profile it is; the rows of the office version are only named here
  const who = () => { window.profile('Демо', 'Пробвате като управител'); const p = document.createElement('p'); p.textContent = 'В програмата тук са и „Управление“, „Смяна на парола“ и „Изход“.'; document.getElementById('pf-x').append(p); };
  document.addEventListener('DOMContentLoaded', who);
  let t; function say(x) { const b = document.getElementById('demo-say'); b.textContent = x; b.hidden = false; clearTimeout(t); t = setTimeout(() => b.hidden = true, 5000); }
})();
