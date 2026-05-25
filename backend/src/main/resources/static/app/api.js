// ==================== API Service Layer ====================
const API_BASE = '/api';

const api = {
  getToken: () => localStorage.getItem('bmm_token'),

  headers(extra = {}) {
    const h = { 'Content-Type': 'application/json', ...extra };
    const token = this.getToken();
    if (token) h['Authorization'] = `Bearer ${token}`;
    return h;
  },

  async request(method, path, body = null) {
    const opts = { method, headers: this.headers() };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(`${API_BASE}${path}`, opts);
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`);
    return data;
  },

  get: (path) => api.request('GET', path),
  post: (path, body) => api.request('POST', path, body),
  put: (path, body) => api.request('PUT', path, body),
  del: (path) => api.request('DELETE', path),
};

// Auth
const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

// Movies
const movieAPI = {
  getAll: () => api.get('/movies'),
  getById: (id) => api.get(`/movies/${id}`),
  search: (q) => api.get(`/movies/search?keyword=${encodeURIComponent(q)}`),
  getGenres: () => api.get('/movies/genres'),
  getLanguages: () => api.get('/movies/languages'),
  create: (data) => api.post('/movies', data),
  update: (id, data) => api.put(`/movies/${id}`, data),
  del: (id) => api.del(`/movies/${id}`),
};

// Theaters
const theaterAPI = {
  getAll: () => api.get('/theaters'),
  getByCity: (city) => api.get(`/theaters/city/${city}`),
  getCities: () => api.get('/theaters/cities'),
};

// Shows
const showAPI = {
  getByMovie: (movieId) => api.get(`/shows/movie/${movieId}`),
  getSeats: (showId) => api.get(`/shows/${showId}/seats`),
};

// Bookings
const bookingAPI = {
  create: (data) => api.post('/bookings', data),
  getById: (id) => api.get(`/bookings/${id}`),
  getMy: () => api.get('/bookings/my'),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
};

// Payments
const paymentAPI = {
  create: (data) => api.post('/payments/create-order', data),
  verify: (data) => api.post('/payments/verify', data),
};

// Reviews
const reviewAPI = {
  getForMovie: (movieId) => api.get(`/reviews/movie/${movieId}`),
  create: (data) => api.post('/reviews', data),
};

// Admin
const adminAPI = {
  dashboard: () => api.get('/admin/dashboard'),
};

window.api = api;
window.authAPI = authAPI;
window.movieAPI = movieAPI;
window.theaterAPI = theaterAPI;
window.showAPI = showAPI;
window.bookingAPI = bookingAPI;
window.paymentAPI = paymentAPI;
window.reviewAPI = reviewAPI;
window.adminAPI = adminAPI;
