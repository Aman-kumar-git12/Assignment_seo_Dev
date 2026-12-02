/**
 * Frontend API configuration.
 * When frontend is served by Express on the same origin (e.g., http://localhost:5001
 * or production on Render/Railway), keep API_BASE_URL as an empty string ''.
 * When running the frontend dev server separately (e.g., npm run dev on port 3000),
 * route API requests to the local Express backend on port 5001.
 */
const isLocalSeparatePort =
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
  window.location.port !== '5001' &&
  window.location.port !== '';

window.APP_CONFIG = {
  API_BASE_URL: isLocalSeparatePort ? 'http://localhost:5001' : ''
};
