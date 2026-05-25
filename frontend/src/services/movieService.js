import api from './api';

export const movieService = {
  getAll: (params) => api.get('/movies', { params }),
  getById: (id) => api.get(`/movies/${id}`),
  getGenres: () => api.get('/movies/genres'),
  getLanguages: () => api.get('/movies/languages'),
  create: (data) => api.post('/admin/movies', data),
  update: (id, data) => api.put(`/admin/movies/${id}`, data),
  delete: (id) => api.delete(`/admin/movies/${id}`),
};

export const theaterService = {
  getAll: (params) => api.get('/theaters', { params }),
  getById: (id) => api.get(`/theaters/${id}`),
  getCities: () => api.get('/theaters/cities'),
  create: (data) => api.post('/admin/theaters', data),
  update: (id, data) => api.put(`/admin/theaters/${id}`, data),
  delete: (id) => api.delete(`/admin/theaters/${id}`),
};

export const showService = {
  getByMovie: (movieId, params) => api.get(`/shows/movie/${movieId}`, { params }),
  getById: (id) => api.get(`/shows/${id}`),
  getSeatLayout: (id) => api.get(`/shows/${id}/seats`),
  create: (data) => api.post('/admin/shows', data),
  delete: (id) => api.delete(`/admin/shows/${id}`),
};

export const screenService = {
  getByTheater: (theaterId) => api.get(`/screens/theater/${theaterId}`),
  create: (data) => api.post('/admin/screens', data),
};

export const bookingService = {
  create: (data) => api.post('/bookings', data),
  getMyBookings: () => api.get('/bookings/my'),
  getById: (id) => api.get(`/bookings/${id}`),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
  getAll: () => api.get('/admin/bookings'),
};

export const paymentService = {
  createOrder: (bookingId) => api.post(`/payments/create-order/${bookingId}`),
  verify: (data) => api.post('/payments/verify', data),
  getByBooking: (bookingId) => api.get(`/payments/booking/${bookingId}`),
  getRazorpayKey: () => api.get('/payments/razorpay-key'),
};

export const reviewService = {
  getByMovie: (movieId) => api.get(`/reviews/movie/${movieId}`),
  add: (data) => api.post('/reviews', data),
};

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
};
