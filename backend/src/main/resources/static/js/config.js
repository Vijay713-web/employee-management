/* ============================================================
   config.js ΓÇö API base URL configuration
   In development: points to local Spring Boot (localhost:8080)
   In production (Vercel): points to Render.com backend
   ============================================================ */

const CONFIG = (() => {
  // When running on Vercel (or any non-localhost domain), use the Render.com backend.
  // IMPORTANT: Replace the RENDER_URL below with your actual Render.com backend URL
  // after you deploy the backend. It will look like: https://employee-management-xxxx.onrender.com
  const RENDER_URL = 'https://employee-management-backend.onrender.com';

  const isLocalhost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  return {
    API_BASE: isLocalhost ? '' : RENDER_URL,
  };
})();
