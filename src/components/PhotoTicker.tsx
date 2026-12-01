import React, { useEffect, useRef, useState } from 'react';
import { openFeedback } from './FeedbackModal';

/** SantalStock 'सूचना NEW' ticker — photo requests (new / correction / removal). */
const TKV = 'tk1';
const HIDE_KEY = 'sst_tk_hide_' + TKV;
const OPTS = [
  { kind: 'New photo', em: '🆕', t: 'नई फ़ोटो जुड़वाएँ', s: 'अपनी खींची संताली संस्कृति की फ़ोटो भेजिए' },
  { kind: 'Photo correction', em: '✏️', t: 'फ़ोटो की जानकारी / कैप्शन में सुधार', s: 'गलत नाम, जगह, कैप्शन या टैग' },
  { kind: 'Photo removal', em: '🗑️', t: 'फ़ोटो हटवाने का अनुरोध', s: 'दोहराई गई, गलत या आपत्तिजनक फ़ोटो, कारण के साथ' },
] as const;

export function PhotoTicker({ email, toast }: { email: string; toast: (m: string) => void }) {
  const [hidden, setHidden] = useState(() => {
    try { return Date.now() - (+(localStorage.getItem(HIDE_KEY) || 0)) < 7 * 864e5; } catch { return false; }
  });
  const [stop, setStop] = useState(false);
  const [pop, setPop] = useState<{ top: number; left: number } | null>(null);
  const vp = useRef<HTMLSpanElement>(null);
  const tt = useRef<HTMLSpanElement>(null);
  const lab = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const hold = useRef(false);
  const stopRef = useRef(false);
  stopRef.current = stop;

  const mail = `mailto:${email}?subject=${encodeURIComponent('SantalStock: नई फ़ोटो / सुधार / हटाने का अनुरोध')}&body=${encodeURIComponent('फ़ोटो का लिंक या ID:\nअनुरोध (नई / सुधार / हटाएँ):\nसही जानकारी:\nआपका नाम (वैकल्पिक):\n')}`;

  useEffect(() => {
    if (hidden) return;
    // Smooth: widths are measured once and on resize (not every frame), the loop sleeps while the bar is off-screen.
    let x = 0, started = false, last = 0, raf = 0, W = 0, T = 0, onScreen = true;
    const measure = () => { if (vp.current) W = vp.current.clientWidth; if (tt.current) T = tt.current.offsetWidth; };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) { if (vp.current) ro.observe(vp.current); if (tt.current) ro.observe(tt.current); }
    const step = (t: number) => {
      raf = 0;
      const dt = last ? Math.min(t - last, 50) : 16;
      last = t;
      const el = tt.current;
      if (el && !hold.current && !stopRef.current) {
        if (!started) { x = W; started = true; }
        x -= dt * 0.06;
        if (x < -T) x = W;
        el.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      }
      if (onScreen) raf = requestAnimationFrame(step);
    };
    const io = typeof IntersectionObserver !== 'undefined' && vp.current
      ? new IntersectionObserver(([en]) => {
          onScreen = en.isIntersecting;
          if (onScreen && !raf) { last = 0; raf = requestAnimationFrame(step); }
        })
      : null;
    if (io && vp.current) io.observe(vp.current);
    raf = requestAnimationFrame(step);
    return () => { if (raf) cancelAnimationFrame(raf); ro?.disconnect(); io?.disconnect(); };
  }, [hidden]);

  useEffect(() => {
    if (!pop) return;
    const close = () => setPop(null);
    const onDoc = (e: MouseEvent) => {
      if (popRef.current?.contains(e.target as Node) || lab.current?.contains(e.target as Node)) return;
      close();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('click', onDoc);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, { passive: true });
    window.addEventListener('hashchange', close);
    return () => {
      document.removeEventListener('click', onDoc);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close);
      window.removeEventListener('hashchange', close);
    };
  }, [pop]);

  if (hidden) return null;

  const togglePop = () => {
    if (pop) return setPop(null);
    const r = lab.current!.getBoundingClientRect();
    setPop({ top: r.bottom + 8, left: Math.max(12, Math.min(r.left, window.innerWidth - 352)) });
  };
  const fb = (kind?: string) => { setPop(null); openFeedback(kind); };
  const hide = () => {
    try { localStorage.setItem(HIDE_KEY, String(Date.now())); } catch { /* ignore */ }
    setPop(null);
    setHidden(true);
    toast('सूचना 7 दिन के लिए छिपा दी गई');
  };

  return (
    <div className="wrap noprint">
      <div
        className="sst-ticker"
        role="note"
        onMouseEnter={() => (hold.current = true)}
        onMouseLeave={() => (hold.current = false)}
        onFocus={() => (hold.current = true)}
        onBlur={() => (hold.current = false)}
      >
        <button ref={lab} type="button" className="tklab" title="सूचना: अनुरोध कैसे भेजें" aria-haspopup="dialog" aria-expanded={!!pop} onClick={togglePop}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="14" rx="3.2" fill="#1f5fae" /><path d="M7.5 17.5v3.3l4-3.3" fill="#1f5fae" /><path d="M7 8.2h10M7 12h6.5" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" /><circle cx="19.6" cy="4.6" r="3" fill="#d6262f" stroke="#fff" strokeWidth="1.2" /></svg>
          <span>सूचना</span><i>NEW</i>
        </button>
        <span className="tkvp" ref={vp}>
          <span className="tt" ref={tt}>
            📸 <b>SantalStock संताली संस्कृति, लोगों और प्रकृति की तस्वीरों का आपका अपना संग्रह है।</b> 🆕 अपनी कोई फ़ोटो जुड़वानी है? ✏️ किसी फ़ोटो के नाम, जगह या कैप्शन में गलती दिखी? 🗑️ कोई फ़ोटो हटवानी है? हमें बताइए:{' '}
            <a href="#/feedback" onClick={(e) => { e.preventDefault(); fb(); }}>✍ सुझाव / फ़ीडबैक भेजें</a> या <a href={mail}>✉ ईमेल करें</a> ॥ आपकी एक तस्वीर आने वाली पीढ़ियों के लिए संताली संस्कृति सहेजती है। 🙏
          </span>
        </span>
        <button type="button" className="tkb" title={stop ? 'चलाएँ' : 'रोकें'} aria-label={stop ? 'ticker चलाएँ' : 'ticker रोकें'} onClick={() => setStop((s) => !s)}>
          {stop ? (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5l12 7-12 7z" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
          )}
        </button>
        <button type="button" className="tkb" title="7 दिन के लिए छिपाएँ" aria-label="सूचना छिपाएँ" onClick={hide}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      </div>
      {pop && (
        <div ref={popRef} className="sst-tkpop" role="dialog" aria-label="सूचना" style={{ top: pop.top, left: pop.left }}>
          <h4>📢 फ़ोटो संग्रह में योगदान दीजिए</h4>
          <p>SantalStock को समुदाय मिलकर बेहतर बनाता है। अपना अनुरोध चुनिए, फ़ॉर्म अपने-आप उसी श्रेणी के साथ खुलेगा।</p>
          {OPTS.map((o) => (
            <button key={o.kind} type="button" className="tko" onClick={() => fb(o.kind)}>
              <em>{o.em}</em>
              <span>{o.t}<small>{o.s}</small></span>
            </button>
          ))}
          <div className="tkm">
            ईमेल से भेजना हो तो: <a href={mail}>{email}</a>
            <br />हर अनुरोध BOSC टीम जाँचने के बाद ही बदलाव करती है।
          </div>
        </div>
      )}
    </div>
  );
}
