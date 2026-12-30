/* Counts visits for the BRANTSY admin, only after the visitor says yes. No names, no emails, no Meta Pixel.
   Rows look like the ones from brantsy.com and studio.brantsy.com, under the page name /brantsy-interiors/. */
(() => {
  const API = 'https://burlkeilfcabyxidouom.supabase.co/rest/v1/events', K = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ1cmxrZWlsZmNhYnl4aWRvdW9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4MDQwODksImV4cCI6MjExMzM4MDA4OX0.EFKbxqsPzZgkn7s4eu8NrjQyxm-PToanS7dDccg26cw';
  const st = (s, k, v) => { try { if (v === undefined) return s().getItem(k); if (v === null) s().removeItem(k); else s().setItem(k, v); } catch { return null; } };
  const L = (k, v) => st(() => localStorage, k, v), S = (k, v) => st(() => sessionStorage, k, v);
  const cut = (v, n) => String(v ?? '').slice(0, n), q = new URLSearchParams(location.search), ua = navigator.userAgent;
  // One choice for all BRANTSY sites: Yes, together or No, thanks tapped on brantsy.com or the studio site holds here too.
  // An Accept from before Dec 30, 2026 (no br_all mark) did not name this site, so then this page asks for itself.
  const ck = n => (document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')) || [])[1] || '';
  const shared = ck('br_consent') === 'no' ? 'no' : ck('br_consent') === 'yes' && ck('br_all') === '1' ? 'yes' : '';
  let choice = L('bi_count') || shared;
  const rnd = n => { let s = ''; while (s.length < n) s += Math.random().toString(36).slice(2); return s.slice(0, n); };

  // Where the visitor came from, kept for this tab
  let utm = {}; try { utm = JSON.parse(S('bi_utm') || '{}') || {}; } catch {}
  if (q.get('utm_source') || q.get('utm_campaign') || q.get('fbclid')) utm = {
    s: cut(q.get('utm_source') || (q.get('fbclid') ? (/instagram/i.test(document.referrer + ' ' + ua) ? 'instagram' : 'facebook') : ''), 100),
    c: cut(q.get('utm_campaign'), 100), m: cut(q.get('utm_medium'), 100), t: cut(q.get('utm_content'), 100) };

  const m = re => (ua.match(re) || [])[1] || '', touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const tablet = /iPad/.test(ua) || touchMac || /Android/.test(ua) && !/Mobile/.test(ua), phone = !tablet && /Mobi|iPhone|iPod|Android/.test(ua);
  const browser = () => { for (const [re, n] of [[/FBAN|FBAV|FB_IAB/, 'Facebook app'], [/Instagram/, 'Instagram app'], [/BytedanceWebview|musical_ly|TikTok/, 'TikTok app'], [/Messenger/, 'Messenger app'], [/Telegram/, 'Telegram app'], [/WhatsApp/, 'WhatsApp app'],
    [/Edg(?:A|iOS)?\/(\d+)/, 'Edge'], [/OPR\/(\d+)/, 'Opera'], [/SamsungBrowser\/(\d+)/, 'Samsung Internet'], [/YaBrowser\/(\d+)/, 'Yandex'], [/CriOS\/(\d+)/, 'Chrome'], [/(?:FxiOS|Firefox)\/(\d+)/, 'Firefox'], [/Chrome\/(\d+)/, 'Chrome'], [/Version\/(\d+).*Safari/, 'Safari']]) {
    const x = ua.match(re); if (x) return n + (x[1] ? ' ' + x[1] : ''); } return 'Other'; };
  const ios = () => m(/OS (\d+[_\d]*)/).replace(/_/g, '.');
  const os = () => /iPhone|iPod/.test(ua) ? 'iOS ' + ios() : touchMac ? 'iPadOS' : /iPad/.test(ua) ? 'iPadOS ' + ios() : /Android/.test(ua) ? 'Android ' + m(/Android ([\d.]+)/) : /Windows/.test(ua) ? 'Windows 10/11' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const model = () => { if (/iPhone/.test(ua)) return 'iPhone'; if (tablet && !/Android/.test(ua)) return 'iPad'; if (/Android/.test(ua)) { const n = m(/Android [\d.]+; ([^;)]+?)(?: Build\/|\))/); return n && n !== 'K' ? n : tablet ? 'Android tablet' : 'Android phone'; } return /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows PC' : 'Computer'; };
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
  const D = { browser: cut(browser(), 60), os: cut(os().trim(), 60), model: cut(model(), 80), device: tablet ? 'tablet' : phone ? 'mobile' : 'desktop',
    screen: `${screen.width}x${screen.height}@${Math.round((devicePixelRatio || 1) * 100) / 100}`, viewport: `${innerWidth}x${innerHeight}`, lang: cut(navigator.language, 40), tz: cut(tz, 60) };

  // Chrome on Android hides the phone model; ask the browser for it (no network)
  const ready = (async () => { try { const h = await Promise.race([navigator.userAgentData?.getHighEntropyValues(['model', 'platformVersion']), new Promise(r => setTimeout(r, 400))]);
    if (h?.model) D.model = cut(h.model, 80); if (/Windows/.test(D.os) && h?.platformVersion) D.os = parseInt(h.platformVersion, 10) >= 13 ? 'Windows 11' : 'Windows 10'; } catch {} })();

  let id = '', wait = [];
  const VID = /^[a-z0-9]{10}$/;
  // The same visitor number as on the other two sites when the choice was made there, so one person counts once
  const ids = () => { if (id) return id; let v = shared === 'yes' && VID.test(ck('br_vid')) ? ck('br_vid') : L('bi_vid'), s = S('bi_sid');
    if (!VID.test(v || '')) L('bi_vid', v = rnd(10)); if (!s) S('bi_sid', s = rnd(14)); S('bi_utm', JSON.stringify(utm)); return id = v + '-' + s; };
  const send = (type, label, extra) => fetch(API, { method: 'POST', keepalive: true, headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ session: ids(), type, page: '/brantsy-interiors/', label: cut(label, 120), referrer: cut(document.referrer, 300), utm_source: utm.s || '', utm_campaign: utm.c || '', utm_medium: utm.m || '', utm_content: utm.t || '', ...D, ...extra }) }).catch(() => {});
  // Before the answer, events only wait in this open tab. "No" throws them away.
  let seen = false; // was this page open saved? After a No changed to Yes it still has to be
  const track = (type, label, extra) => { if (choice === 'yes') { if (type === 'view') seen = true; ready.then(() => send(type, label, extra)); } else if (!choice && wait.length < 50) wait.push([type, label, extra]); };
  window.biTrack = track;

  // Time on the page and how far down
  let deep = 0, shown = 0, since = document.visibilityState === 'visible' ? Date.now() : 0, last = '';
  const look = () => { const h = document.documentElement.scrollHeight - innerHeight; deep = Math.max(deep, h > 0 ? Math.round(Math.min(1, scrollY / h) * 100) : 100); };
  addEventListener('scroll', look, { passive: true });
  const leave = () => { if (choice !== 'yes') return; look(); const secs = Math.min(86400, Math.round((shown + (since ? Date.now() - since : 0)) / 1000)), k = secs + ':' + deep; if (!secs || k === last) return; last = k; send('leave', document.title, { scroll: deep, secs }); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { if (since) { shown += Date.now() - since; since = 0; } leave(); } else since = Date.now(); });
  addEventListener('pagehide', leave);

  document.addEventListener('click', e => { const a = e.target.closest?.('a[href],button'); if (!a || a.closest('#cnt')) return;
    let to = ''; if (a.href) try { const u = new URL(a.href); to = /^https?:$/.test(u.protocol) ? ' → ' + u.host + u.pathname : ''; } catch {}
    track('click', cut(a.textContent.replace(/\s+/g, ' ').trim(), 50) + to); }, true);

  // The question, in the footer
  const open1 = () => track('view', q.has('trk') ? 'debug check' : document.title);
  const box = document.createElement('div'); box.id = 'cnt'; document.querySelector('footer').append(box);
  const css = document.createElement('style'); css.textContent = '#cnt{margin-top:8px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}#cnt .q{flex:1 1 100%;max-width:60em}#cnt .q b{display:block;font-size:17px}#cnt .q a{padding:0;font-weight:700}#cnt button{border:2px solid var(--ink);border-radius:12px;background:var(--cream);color:var(--ink);box-shadow:3px 3px 0 var(--ink);font:800 15px/1.15 var(--tx);min-height:44px;min-width:150px;padding:4px 14px;cursor:pointer}#cnt .n{background:var(--blue)}#cnt button:not(.l):active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}#cnt .l{border:0;background:none;color:inherit;box-shadow:none;min-width:0;padding:0 6px;font-weight:700;text-decoration:underline}'; document.head.append(css);
  let open = false;
  const draw = () => { const ka = document.documentElement.lang !== 'en', T = (k, e) => ka ? k : e, b = (t, f) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.onclick = f; return x; }, s = document.createElement('span'), h = document.createElement('b'), a = document.createElement('a');
    h.textContent = T('გავუმჯობესდეთ ერთად?', 'Shall we get better together?'); a.textContent = T('პირადი მონაცემები', 'Privacy'); a.href = 'https://brantsy.com/privacy.html';
    if (choice && !open) { s.textContent = choice === 'yes' ? T('შენი ვიზიტი ითვლება, მადლობა! ⚡', 'Your visit is counted, thank you! ⚡') : T('შენი ვიზიტი არ ითვლება.', 'Your visit is not counted.'); return box.replaceChildren(s, b(T('შეცვლა', 'Change'), () => { open = true; draw(); box.querySelector('button').focus(); })), box.lastChild.classList.add('l'); }
    s.className = 'q'; s.append(h, T('ერთი შეხებით დაეხმარები პატარა თბილისურ სტუდიას, გაიგოს, რა მუშაობს. აქ ვიზიტებს სახელების გარეშე და მხოლოდ ჩვენთვის ვითვლით. შენი თანხმობის გარეშე არაფერი ითვლება. ', 'One tap helps a small Tbilisi studio see what works. We count visits here with no names, only for us. Nothing is counted without your yes. '), a);
    box.replaceChildren(s, b(T('არა, მადლობა', 'No, thanks'), () => pick('no')), b('⚡ ' + T('კი, ერთად', 'Yes, together'), () => pick('yes'))); box.children[1].classList.add('n'); };
  const pick = v => { choice = v; open = false; L('bi_count', v); if (v === 'yes') { for (const a of wait) track(...a); if (!seen) open1(); } else { id = ''; seen = false; L('bi_vid', null); S('bi_sid', null); S('bi_utm', null); } wait = []; draw(); };
  draw(); new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  open1();
})();
