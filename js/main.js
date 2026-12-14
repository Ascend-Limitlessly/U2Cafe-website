/* U2 Cafe — scroll choreography (GSAP + ScrollTrigger + Lenis) */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const desktopMQ = window.matchMedia('(min-width: 901px)');
  const ss = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* storage blocked */ } },
  };

  /* =====================================================================
     DATA. REPLACE: menu items, prices, and reviews
     ===================================================================== */

  const MENU = [
    { id: 'espresso', alt: 'a double shot in a small glass on a walnut board, beans beside it', cat: 'espresso', name: 'Classic Espresso', price: 160, desc: 'Double shot with a dark-chocolate finish.', vessel: 'demi', layers: [['espresso', .66], ['crema', .2]], ratio: '36 ml · double', notes: 'Dark chocolate, molasses', milk: 'None', strength: 5 },
    { id: 'cappuccino', alt: 'a glass cup with layered espresso, milk and cocoa-dusted foam on a saucer', cat: 'espresso', name: 'Cappuccino', price: 210, desc: 'Equal parts espresso, steamed milk and silk.', vessel: 'cup', layers: [['espresso', .3], ['milk', .3], ['foam', .3]], ratio: '1 : 1 : 1', notes: 'Cocoa, toasted hazelnut', milk: 'Dairy · oat · almond', strength: 4 },
    { id: 'caramel', alt: 'a tall glass of layered latte topped with cream and caramel drizzle', cat: 'milk', name: 'Caramel Latte', price: 240, desc: 'House caramel and a slow-pulled shot.', vessel: 'glass', layers: [['caramel', .1], ['espresso', .18], ['milk', .5], ['foam', .1]], ratio: 'caramel · shot · milk', notes: 'Burnt sugar, butterscotch', milk: 'Dairy · oat', strength: 3 },
    { id: 'spanish', alt: 'a tall glass of milk, espresso and foam with cinnamon sticks', cat: 'milk', name: 'Spanish Latte', price: 250, desc: 'Condensed milk with a dusting of cinnamon.', vessel: 'glass', layers: [['condensed', .14], ['milk', .5], ['espresso', .2], ['foam', .06]], ratio: 'condensed · milk · shot', notes: 'Toffee, cinnamon', milk: 'Dairy', strength: 3 },
    { id: 'mocha', alt: 'a glass mug of chocolate coffee with whipped cream and chocolate drizzle', cat: 'milk', name: 'Mocha', price: 250, desc: 'Belgian cocoa folded into espresso.', vessel: 'cup', layers: [['chocolate', .22], ['espresso', .24], ['milk', .3], ['foam', .14]], ratio: 'cocoa · shot · milk', notes: 'Dark cocoa, cherry', milk: 'Dairy · oat · almond', strength: 3 },
    { id: 'coldbrew', alt: 'a tall glass of dark cold brew over ice', cat: 'cold', name: 'Cold Brew', price: 230, desc: 'Steeped for 18 hours, with bright citrus notes.', vessel: 'glass', ice: true, layers: [['coldbrew', .86]], ratio: '18 h steep · 1 : 8', notes: 'Orange peel, cacao nib', milk: 'Add milk on request', strength: 4 },
    { id: 'vanilla', alt: 'iced coffee swirling into milk, with a vanilla flower and pods', cat: 'cold', name: 'Vanilla Iced Coffee', price: 240, desc: 'Madagascar vanilla poured over ice.', vessel: 'glass', ice: true, layers: [['vanilla', .14], ['milk', .44], ['espresso', .26]], ratio: 'vanilla · milk · shot', notes: 'Vanilla bean, cream', milk: 'Dairy · oat', strength: 2 },
    { id: 'house', alt: 'a glass mug of layered coffee with cocoa-dusted foam on a walnut board', cat: 'house', name: 'U2 Signature Blend', price: 430, desc: 'Our house roast, served two ways for two.', vessel: 'cup', layers: [['espresso', .36], ['milk', .36], ['foam', .16]], ratio: 'for two · two ways', notes: 'Jaggery, cocoa, spice', milk: 'Your choice', strength: 4 },
  ];

  const REVIEWS = [
    { q: 'The Spanish latte is dangerously good. I come for one and stay for two.', n: 'Priya', a: 'Anna Nagar' },
    { q: 'Finally a café in Chennai where the espresso tastes like espresso. Lovely staff, too.', n: 'Karthik', a: 'Ambattur' },
    { q: 'Warm lighting, quiet corners, great Wi-Fi. It has become my Saturday office.', n: 'Divya', a: 'Mogappair' },
    { q: 'Ordered the U2 Duo with my dad. He’s a filter-kaapi loyalist and he approved.', n: 'Arjun', a: 'T. Nagar' },
    { q: 'The cold brew has real citrus notes. Not bitter at all. Already a regular.', n: 'Sneha', a: 'Velachery' },
    { q: 'Beautiful space for a quiet date. The latte art was almost too pretty to drink.', n: 'Rahul', a: 'Adyar' },
  ];

  /* =====================================================================
     BUILDERS
     ===================================================================== */
  const beanIcons = (n) => Array.from({ length: 5 }, (_, i) => `<svg viewBox="0 0 40 56" class="${i < n ? 'on' : ''}"><use href="#bean"/></svg>`).join('');

  function buildMenu() {
    const grid = $('#menuGrid');
    grid.innerHTML = MENU.map((m) => `
      <article class="card" data-cat="${m.cat}">
        <p class="card__label">${m.ratio}</p>
        <div class="card__art">
          <img src="assets/menu/${m.id}.webp" alt="${m.name}: ${m.alt}" loading="lazy" decoding="async" width="640" height="520">
          <div class="card__more">
            <dl>
              <div><dt>Notes</dt><dd>${m.notes}</dd></div>
              <div><dt>Milk</dt><dd>${m.milk}</dd></div>
              <div><dt>Intensity</dt><dd><span class="beans" aria-label="${m.strength} of 5">${beanIcons(m.strength)}</span></dd></div>
            </dl>
          </div>
        </div>
        <div class="card__body">
          <div class="card__top"><h3 class="card__name">${m.name}</h3><span class="card__price">₹${m.price}</span></div>
          <p class="card__desc">${m.desc}</p>
          <button class="btn btn--ghost-dark card__add" data-id="${m.id}" type="button">Add to order</button>
        </div>
      </article>`).join('');
  }

  function buildReviews() {
    const card = (r) => `<figure class="review"><div class="review__stars" aria-label="5 out of 5">${'<svg viewBox="0 0 20 20"><use href="#star"/></svg>'.repeat(5)}</div><blockquote>“${r.q}”</blockquote><figcaption><b>${r.n}</b> · ${r.a}</figcaption></figure>`;
    const once = REVIEWS.map(card).join('');
    $('#marqueeTrack').innerHTML = once + once.replace(/<figure class="review">/g, '<figure class="review" aria-hidden="true">');
  }

  function buildHarvest() {
    const g = $('#harvestBeans');
    if (!g) return;
    let s = '';
    for (let i = 0; i < 26; i++) {
      const x = 80 + (i % 9) * 30 + (Math.floor(i / 9) % 2) * 14;
      const y = 292 - Math.floor(i / 9) * 26 - (i % 3) * 3;
      const red = ['#A3271F', '#C23A26', '#8E1F18', '#B5341F'][i % 4];
      s += `<circle class="hb" cx="${x}" cy="${y}" r="14" fill="${red}"/>`;
    }
    g.innerHTML = s;
  }

  function buildGrounds() {
    const g = $('#grounds');
    if (!g) return;
    let s = '';
    for (let i = 0; i < 28; i++) s += `<circle cx="${130 + Math.random() * 40}" cy="210" r="${1.5 + Math.random() * 2}" fill="#6B4630"/>`;
    g.innerHTML = s;
  }

  function buildBeans() {
    const wrap = $('#beans');
    if (!wrap || reduce) return [];
    const n = desktopMQ.matches ? 11 : 5;
    const out = [];
    for (let i = 0; i < n; i++) {
      const size = 14 + Math.random() * 22;
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('viewBox', '0 0 40 56');
      el.setAttribute('width', size);
      el.setAttribute('height', size * 1.4);
      el.innerHTML = '<use href="#bean"/>';
      el.style.left = (38 + Math.random() * 60) + '%';
      el.style.top = '-8%';
      el.style.opacity = (0.35 + size / 60).toFixed(2);
      if (size < 20) el.style.filter = 'blur(1.5px)';
      wrap.appendChild(el);
      out.push(el);
    }
    return out;
  }

  /* =====================================================================
     UI helpers
     ===================================================================== */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2800);
  }

  const order = [];
  function initMenuUI() {
    $$('.menu__tabs button').forEach((b) => b.addEventListener('click', () => {
      $$('.menu__tabs button').forEach((x) => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
      const f = b.dataset.filter;
      $$('.card').forEach((c) => { c.hidden = !(f === 'all' || c.dataset.cat === f); });
      if (hasGSAP) {
        gsap.fromTo($$('.card:not([hidden])'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .05, ease: 'power3.out' });
        ScrollTrigger.refresh();
      }
    }));

    $('#menuGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('.card__add');
      if (!btn) return;
      const item = MENU.find((m) => m.id === btn.dataset.id);
      order.push(item);
      $('#orderCount').textContent = order.length;
      const ob = $('#orderBtn');
      ob.classList.remove('bump'); void ob.offsetWidth; ob.classList.add('bump');
      setTimeout(() => ob.classList.remove('bump'), 350);
      toast(`Added ${item.name} to your order`);
    });

    $('#orderBtn').addEventListener('click', () => {
      if (!order.length) return toast('Your order is empty. Add a drink from the menu.');
      const total = order.reduce((s, m) => s + m.price, 0);
      toast(`${order.length} item${order.length > 1 ? 's' : ''} · ₹${total}. Online ordering opens soon.`);
    });

    if (finePointer && !reduce && hasGSAP) {
      $$('.card').forEach((card) => {
        const rx = gsap.quickTo(card, 'rotationX', { duration: .5, ease: 'power3' });
        const ry = gsap.quickTo(card, 'rotationY', { duration: .5, ease: 'power3' });
        gsap.set(card, { transformPerspective: 900 });
        card.addEventListener('mousemove', (e) => {
          const r = card.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - .5) * 12);
          rx(-((e.clientY - r.top) / r.height - .5) * 12);
        });
        card.addEventListener('mouseleave', () => { rx(0); ry(0); });
      });
    }
  }

  function initForms() {
    const form = $('#reserveForm');
    const today = new Date();
    const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    $('#r-date').min = iso;

    const rules = {
      'r-name': (v) => v.trim().length >= 2 || 'Enter your name so we know who to expect.',
      'r-phone': (v) => /^[+\d][\d\s-]{8,}$/.test(v.trim()) || 'Enter a phone number with at least 10 digits.',
      'r-email': (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Enter an email like name@example.com.',
      'r-date': (v) => (v && v >= iso) || 'Choose today or a later date.',
      'r-time': (v) => !!v || 'Choose a time.',
    };
    const check = (id) => {
      const el = $('#' + id);
      const res = rules[id](el.value);
      const msg = res === true ? '' : res;
      el.closest('.field').classList.toggle('has-err', !!msg);
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      $(`.err[data-for="${id}"]`).textContent = msg;
      return !msg;
    };
    Object.keys(rules).forEach((id) => $('#' + id).addEventListener('blur', () => check(id)));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const valid = Object.keys(rules).map(check).every(Boolean);
      const status = $('#reserveStatus');
      status.classList.remove('is-err');
      if (!valid) {
        status.textContent = 'Please fix the highlighted fields.';
        status.classList.add('is-err');
        const first = $('.field.has-err input, .field.has-err select', form);
        if (first) first.focus();
        return;
      }
      const btn = $('#reserveSubmit');
      btn.setAttribute('aria-busy', 'true');
      btn.textContent = 'Sending…';
      status.textContent = '';
      const data = Object.fromEntries(new FormData(form).entries());
      data.guests = Number(data.guests);
      const res = await window.U2API.book(data);
      btn.removeAttribute('aria-busy');
      btn.textContent = 'Request reservation';
      if (!res.ok) {
        status.textContent = res.message;
        status.classList.add('is-err');
        return;
      }
      const first = data.name.trim().split(/\s+/)[0];
      $('#doneTitle').textContent = `See you soon, ${first}.`;
      const d = new Date(data.date + 'T' + data.time);
      const when = d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) + ' at ' + d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
      $('#doneText').textContent = `Table for ${data.guests} on ${when}. We’ll call ${data.phone} to confirm.` + (res.demo ? ' (Demo mode: nothing was sent.)' : '');
      $('#reserveDone').hidden = false;
      const fill = $('.done-fill');
      if (hasGSAP && !reduce) gsap.fromTo(fill, { attr: { y: 104, height: 0 } }, { attr: { y: 46, height: 58 }, duration: 1.6, ease: 'power2.inOut' });
      else { fill.setAttribute('y', 46); fill.setAttribute('height', 58); }
    });

    $('#reserveAgain').addEventListener('click', () => {
      form.reset();
      $('#reserveDone').hidden = true;
      $('#r-name').focus();
    });

    const news = $('#newsForm');
    news.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = $('#n-email');
      const st = $('#newsStatus');
      st.classList.remove('is-err');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
        st.textContent = 'Enter an email like name@example.com.';
        st.classList.add('is-err');
        input.focus();
        return;
      }
      st.textContent = 'Subscribing…';
      const res = await window.U2API.subscribe(input.value.trim());
      if (res.ok) {
        st.textContent = 'You’re on the list. The first Weekly Pour arrives Friday.' + (res.demo ? ' (Demo mode)' : '');
        news.reset();
      } else {
        st.textContent = res.message;
        st.classList.add('is-err');
      }
    });
  }

  /* lazy videos (gallery + brew stage) */
  function loadVideo(v) {
    if (!v || v.src || !v.dataset.src) return;
    v.src = v.dataset.src;
  }
  function initLazyVideos() {
    const vids = $$('video[data-src]');
    if (!('IntersectionObserver' in window)) { vids.forEach(loadVideo); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting) { loadVideo(v); if (!reduce && v.closest('.gallery')) v.play().catch(() => {}); }
      else if (!v.paused) v.pause();
    }), { rootMargin: '200px' });
    vids.forEach((v) => io.observe(v));
  }

  /* =====================================================================
     NAV, CURSOR, MAGNETIC
     ===================================================================== */
  function initNav(lenis) {
    const nav = $('#nav');
    let last = 0;
    const onScroll = (y) => {
      nav.classList.toggle('is-solid', y > 80);
      const menuOpen = !$('#mobileMenu').hidden;
      nav.classList.toggle('is-hidden', !menuOpen && y > 400 && y > last + 2);
      if (y < last - 2) nav.classList.remove('is-hidden');
      last = y;
    };
    if (lenis) lenis.on('scroll', (e) => onScroll(e.scroll));
    else window.addEventListener('scroll', () => onScroll(window.scrollY), { passive: true });

    const burger = $('#burger');
    const menu = $('#mobileMenu');
    const setMenu = (open) => {
      menu.hidden = !open;
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (lenis) open ? lenis.stop() : lenis.start();
      if (open && hasGSAP && !reduce) gsap.from($$('a', menu), { y: 40, opacity: 0, stagger: .06, duration: .7, ease: 'power3.out' });
    };
    burger.addEventListener('click', () => setMenu(menu.hidden));

    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      const target = id === '#top' ? document.body : $(id);
      if (!target) return;
      e.preventDefault();
      if (!menu.hidden) setMenu(false);
      if (lenis) lenis.scrollTo(id === '#top' ? 0 : target, { duration: 1.6 });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
  }

  function initCursor() {
    if (!finePointer || reduce || !hasGSAP) return;
    document.documentElement.classList.add('has-cursor');
    const cur = $('.cursor');
    const dot = $('.cursor__dot');
    const ring = $('.cursor__ring');
    const label = $('.cursor__label');
    const dx = gsap.quickTo(dot, 'x', { duration: .08 }), dy = gsap.quickTo(dot, 'y', { duration: .08 });
    const rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    window.addEventListener('mousemove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    $$('.g, .special__img, .chapter__art').forEach((el) => el.setAttribute('data-cursor', 'View'));
    document.addEventListener('mouseover', (e) => {
      const big = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button, input, select, textarea');
      cur.classList.toggle('is-big', !!big && !link);
      cur.classList.toggle('is-link', !!link);
      label.textContent = big ? big.dataset.cursor : '';
    });
  }

  function initMagnetic() {
    if (!finePointer || reduce || !hasGSAP) return;
    $$('.magnetic').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1, .4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1, .4)' });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * .35);
        yTo((e.clientY - (r.top + r.height / 2)) * .35);
      });
      el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
  }

  /* =====================================================================
     SCROLL STORY
     ===================================================================== */
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  function heroVideo(desktop) {
    const v = $('#heroVideo');
    if (desktop && !reduce) {
      v.loop = false;
      v.src = 'assets/hero-espresso-scrub.mp4';
      v.load();
      return v;
    }
    v.src = 'assets/hero-espresso-loop.mp4';
    v.loop = true;
    if (!reduce) { v.autoplay = true; v.play().catch(() => {}); }
    $('#xTime').textContent = '28.0';
    $('#xYield').textContent = '36';
    return null;
  }

  function initStory() {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    const beans = buildBeans();

    /* generic headline reveals */
    $$('.h2 .line > span').forEach((el) => {
      gsap.from(el, { yPercent: 110, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: el.closest('h2'), start: 'top 88%', once: true } });
    });

    mm.add({ desktop: '(min-width: 901px)', mobile: '(max-width: 900px)' }, (ctx) => {
      const { desktop } = ctx.conditions;

      /* 1 · HERO: scroll pours the espresso */
      const v = heroVideo(desktop);
      if (v) {
        let dur = 8.04, target = 0, pending = false;
        v.addEventListener('loadedmetadata', () => { dur = v.duration || dur; });
        const seek = () => { pending = false; if (Math.abs(v.currentTime - target) > 1 / 60) { try { v.currentTime = target; } catch (e) { /* not seekable yet */ } } };
        const xt = $('#xTime'), xy = $('#xYield');
        ScrollTrigger.create({
          trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: true,
          onUpdate: (self) => {
            const p = self.progress;
            target = Math.min(dur - .05, p * dur);
            if (!pending) { pending = true; requestAnimationFrame(seek); }
            xt.textContent = (p * 28).toFixed(1).padStart(4, '0');
            xy.textContent = String(Math.round(p * 36)).padStart(2, '0');
          },
        });
        gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: true } })
          .fromTo('.hero__video', { scale: 1.12 }, { scale: 1, ease: 'none', duration: 1 }, 0)
          .to('.hero__content', { y: -80, opacity: .12, ease: 'none', duration: .4 }, .6)
          .to('.hero__cue', { opacity: 0, duration: .1 }, 0);
      }
      beans.forEach((b, i) => {
        gsap.fromTo(b, { y: '-10vh', rotation: Math.random() * 180 }, { y: '120vh', rotation: '+=' + (180 + Math.random() * 360), duration: 9 + Math.random() * 9, ease: 'none', repeat: -1, delay: -Math.random() * 14 + i * .01 });
      });

      /* 2 · JOURNEY: horizontal chapters */
      if (desktop) {
        const track = $('#journeyTrack');
        const dist = () => track.scrollWidth - window.innerWidth;
        const bean = $('.roast-bean');
        const heat = $('.roast-heat');
        const lis = $$('#roastScale li');
        const pour = $('.pour-img');
        const bar = $('#journeyBar');
        const colorAt = gsap.utils.interpolate(['#7A8B4F', '#B8925A', '#A0612E', '#5A3420', '#2E1A10']);
        gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: {
            trigger: '#journey', pin: '.journey__pin', start: 'top top', end: () => '+=' + dist(), scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
            onUpdate: (self) => {
              const p = self.progress;
              bar.style.transform = `scaleX(${p})`;
              const r = clamp01((p - .4) / .3);
              bean.style.color = colorAt(r);
              heat.style.opacity = String(.3 + r * .7);
              const lvl = Math.min(4, Math.floor(r * 5));
              lis.forEach((li, i) => li.classList.toggle('is-on', i === lvl));
              const q = clamp01((p - .76) / .22);
              pour.style.clipPath = `circle(${12 + q * 110}% at 74% 22%)`;
            },
          },
        });
        gsap.from('.hb', { y: -60, opacity: 0, stagger: .02, ease: 'bounce.out', scrollTrigger: { trigger: '#journey', start: 'top top', end: () => '+=' + dist() * .45, scrub: 1 } });
      } else {
        $('.roast-bean').style.color = '#5A3420';
        $$('#roastScale li').forEach((li, i) => li.classList.toggle('is-on', i === 3));
        $$('.chapter').forEach((c) => gsap.from(c.querySelector('.chapter__copy'), { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 80%', once: true } }));
      }

      /* 5 · SPACE: interior grows to full screen */
      if (desktop) {
        gsap.timeline({ scrollTrigger: { trigger: '.space__pin', start: 'top top', end: 'bottom bottom', scrub: true } })
          .fromTo('#spaceReveal', { clipPath: 'inset(22% 26% 22% 26% round 12px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: .7 }, 0)
          .fromTo('#spaceReveal img', { scale: 1.25 }, { scale: 1, ease: 'power2.out', duration: 1 }, 0)
          .fromTo('.space__caption', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .3 }, .55);
        $$('.g').forEach((g) => {
          const media = g.querySelector('img, video');
          if (media) gsap.fromTo(media, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: g, start: 'top bottom', end: 'bottom top', scrub: true } });
          gsap.fromTo(g, { y: Number(g.dataset.speed) || 0 }, { y: -(Number(g.dataset.speed) || 0), ease: 'none', scrollTrigger: { trigger: '.gallery', start: 'top bottom', end: 'bottom top', scrub: true } });
        });
      }

      return () => { /* matchMedia reverts automatically */ };
    });

    /* 3 · BREW: sticky stages */
    const steps = $$('.step');
    const stages = $$('.stage');
    const stats = [{ t: 4, d: 18, c: 0 }, { t: 4, d: 18, c: 0 }, { t: 28, d: 18, c: 93 }, { t: 28, d: 18, c: 60 }, { t: 36, d: 18, c: 60 }];
    const sv = { t: 0, d: 0, c: 0 };
    const sEls = { t: $('#sTime'), d: $('#sDose'), c: $('#sTemp') };
    const setStage = (i) => {
      steps.forEach((s, j) => s.classList.toggle('is-on', j === i));
      stages.forEach((s, j) => s.classList.toggle('is-on', j === i));
      const vid = stages[2].querySelector('video');
      if (i === 2) { loadVideo(vid); if (!reduce) vid.play().catch(() => {}); } else vid.pause();
      gsap.to(sv, { ...stats[i], duration: .8, ease: 'power2.out', onUpdate: () => { sEls.t.textContent = Math.round(sv.t); sEls.d.textContent = Math.round(sv.d); sEls.c.textContent = Math.round(sv.c); } });
    };
    steps.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 60%', end: 'bottom 60%', onToggle: (self) => self.isActive && setStage(i) }));
    setStage(0);
    gsap.fromTo('#grounds circle', { y: 0, opacity: 1 }, { y: 52, opacity: 0, duration: 1.2, ease: 'power1.in', stagger: { each: .05, repeat: -1 } });

    /* 4 · MENU */
    gsap.fromTo('.menu__bandimg', { yPercent: -18 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.menu__band', start: 'top bottom', end: 'bottom top', scrub: true } });
    ScrollTrigger.batch('.card', { start: 'top 90%', once: true, onEnter: (els) => gsap.from(els, { y: 50, opacity: 0, duration: .9, stagger: .07, ease: 'power3.out' }) });

    /* 6 · SPECIALS */
    $$('.special').forEach((s) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top 75%', once: true } });
      tl.from(s.querySelector('.special__img'), { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, ease: 'expo.out' })
        .from(s.querySelector('.special__img img'), { scale: 1.3, duration: 1.6, ease: 'expo.out' }, 0)
        .from(s.querySelectorAll('.special__copy > *'), { y: 30, opacity: 0, stagger: .08, duration: .9, ease: 'power3.out' }, .2);
    });

    /* 9 · FINAL */
    gsap.fromTo('.final__bg', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.from('.final__title .line > span', { yPercent: 110, stagger: .15, duration: 1.3, ease: 'power4.out', scrollTrigger: { trigger: '.final', start: 'top 60%', once: true } });

    /* 8 · VISIT */
    gsap.from('.visit__info > *, .reserve', { y: 40, opacity: 0, stagger: .08, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.visit__grid', start: 'top 80%', once: true } });

    window.addEventListener('load', () => ScrollTrigger.refresh());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  /* =====================================================================
     PRELOADER + HERO INTRO
     ===================================================================== */
  function heroIntro() {
    if (!hasGSAP || reduce) return;
    gsap.timeline()
      .from('.hero__title .line > span', { yPercent: 115, duration: 1.4, stagger: .14, ease: 'power4.out' })
      .from('.hero .eyebrow, .hero__sub, .hero__ctas > *', { y: 24, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out' }, .35)
      .from('.hero__readout > div, .hero__cue', { opacity: 0, y: 12, duration: .8, stagger: .06 }, .7)
      .from('.nav__inner > *', { y: -20, opacity: 0, duration: .8, stagger: .06, ease: 'power3.out' }, .3);
  }

  function preloader(done) {
    const pre = $('#preloader');
    if (reduce || !hasGSAP || ss.get('u2-seen')) { pre.remove(); done(); return; }
    ss.set('u2-seen', '1');
    const num = $('#preloaderNum');
    const o = { v: 0 };
    gsap.timeline({ onComplete: () => pre.remove() })
      .from('.preloader__mark', { y: 20, opacity: 0, duration: .6, ease: 'power3.out' })
      .to(o, { v: 100, duration: 1.1, ease: 'power2.inOut', onUpdate: () => { num.textContent = Math.round(o.v); } }, .1)
      .to('#preloaderFill', { width: '100%', duration: 1.1, ease: 'power2.inOut' }, .1)
      .add(() => { pre.classList.add('is-done'); done(); })
      .to(pre, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '+=.05');
  }

  /* =====================================================================
     BOOT
     ===================================================================== */
  buildMenu();
  buildReviews();
  buildHarvest();
  buildGrounds();
  initMenuUI();
  initForms();
  initLazyVideos();

  if (!hasGSAP) {
    // Libraries failed to load: the page still reads top to bottom with no motion.
    $('#preloader').remove();
    heroVideo(false);
    $$('.step').forEach((s) => s.classList.add('is-on'));
    initNav(null);
    return;
  }

  let lenis = null;
  if (!reduce && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: .085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  initNav(lenis);
  initCursor();
  initMagnetic();
  initStory();
  preloader(heroIntro);
})();
