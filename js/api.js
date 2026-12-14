/* =========================================================================
   U2 Cafe — API client for the Django REST Framework backend
   -------------------------------------------------------------------------
   API_BASE_URL
     ''                         → DEMO MODE: forms show success without sending anything
     'http://127.0.0.1:8000'    → local Django dev server
     'https://api.u2cafe.in'    → production (REPLACE with your real domain)

   Endpoints expected:
     POST /api/bookings/     { name, phone, email, date, time, guests, note }
     POST /api/newsletter/   { email }

   Backend notes:
   - Install django-cors-headers and add the site's origin to CORS_ALLOWED_ORIGINS.
   - These are public, unauthenticated endpoints. Either mark the views
     @csrf_exempt / use authentication_classes = [] in DRF, or serve the page
     from Django and send the csrftoken cookie as the X-CSRFToken header.
   - Return 201 on success, 400 with {"field": ["message"]} on validation errors.
   ========================================================================= */
window.U2_CONFIG = {
  API_BASE_URL: '', // REPLACE: set to your backend URL to go live
  TIMEOUT_MS: 12000,
};

window.U2API = (function () {
  const cfg = window.U2_CONFIG;
  const demo = () => !cfg.API_BASE_URL;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  async function post(path, body) {
    if (demo()) {
      await wait(900);
      return { ok: true, demo: true, data: body };
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), cfg.TIMEOUT_MS);
    try {
      const res = await fetch(cfg.API_BASE_URL.replace(/\/$/, '') + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      });
      let data = null;
      try { data = await res.json(); } catch (e) { /* empty body */ }
      if (res.ok) return { ok: true, data };
      return { ok: false, status: res.status, errors: data || {}, message: firstError(data) || 'The server could not accept this request. Please check the details and try again.' };
    } catch (err) {
      const message = err.name === 'AbortError'
        ? 'The server took too long to respond. Please try again in a moment.'
        : 'We could not reach U2 Cafe right now. Check your connection, or message us on WhatsApp.';
      return { ok: false, network: true, message };
    } finally {
      clearTimeout(timer);
    }
  }

  function firstError(data) {
    if (!data || typeof data !== 'object') return '';
    if (data.detail) return String(data.detail);
    const k = Object.keys(data)[0];
    if (!k) return '';
    const v = data[k];
    return (k === 'non_field_errors' ? '' : k.replace(/_/g, ' ') + ': ') + (Array.isArray(v) ? v[0] : v);
  }

  return {
    book: (b) => post('/api/bookings/', b),
    subscribe: (email) => post('/api/newsletter/', { email }),
    isDemo: demo,
  };
})();
