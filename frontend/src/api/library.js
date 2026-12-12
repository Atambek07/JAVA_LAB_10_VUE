import { http, query } from './http'

// Все обращения к бэкенду в одном месте: по этому файлу видно, какие эндпоинты использует интерфейс.
export const api = {
  login: (username, password) => http.post('/api/auth/login', { username, password }, { noRefresh: true }),
  register: (form) => http.post('/api/auth/register', form, { noRefresh: true }),
  refresh: (refreshToken) => http.post('/api/auth/refresh', { refreshToken }, { noRefresh: true }),
  logout: () => http.post('/api/auth/logout', undefined, { noRefresh: true }),

  searchBooks: ({ title, author, page = 0, size = 10 }) =>
    http.get(`/api/books/catalog${query({ title, author, page, size, sort: 'title' })}`),
  book: (isbn) => http.get(`/api/books/${encodeURIComponent(isbn)}`),
  bookDetails: (isbn) => http.get(`/api/books/${encodeURIComponent(isbn)}/details`),
  coverUrl: (isbn, small = false) => `/api/books/${encodeURIComponent(isbn)}/cover${small ? '?size=small' : ''}`,
  // ЛР 7: обложка — multipart, поле file; PNG/JPEG до 2 МБ, иначе 415/413
  uploadCover: (isbn, file) => {
    const form = new FormData()
    form.append('file', file)
    return http.put(`/api/books/${encodeURIComponent(isbn)}/cover`, form)
  },
  createBook: (book) => http.post('/api/books', book),
  updateBook: (isbn, book) => http.put(`/api/books/${encodeURIComponent(isbn)}`, book),
  deleteBook: (isbn) => http.del(`/api/books/${encodeURIComponent(isbn)}`),

  activeLoans: () => http.get(`/api/loans${query({ status: 'ACTIVE', size: 100, sort: 'dueOn,asc' })}`),
  issue: (cardNumber, isbn) => http.post('/api/loans', { cardNumber, isbn }),
  returnLoan: (id) => http.post(`/api/loans/${id}/return`),
  readers: () => http.get('/api/readers'),

  me: () => http.get('/api/me'),
  myLoans: () => http.get('/api/me/loans'),
  // ЛР 10: брони и штрафы читателя (номер билета сервер берёт из JWT)
  myReservations: () => http.get('/api/me/reservations'),
  reserve: (isbn) => http.post('/api/me/reservations', { isbn }),
  cancelReservation: (id) => http.del(`/api/me/reservations/${id}`),
  myFines: () => http.get('/api/me/fines'),

  // ЛР 10: персонал — очередь броней на книгу, штрафы и их оплата
  reservationQueue: (isbn) => http.get(`/api/reservations${query({ isbn })}`),
  unpaidFines: () => http.get('/api/fines?unpaid=true'),
  payFine: (id) => http.post(`/api/fines/${id}/pay`),

  topBooks: (n = 5) => http.get(`/api/reports/top?n=${n}`),
  loansByCategory: () => http.get('/api/reports/by-category'),
  views: () => http.get('/api/reports/views'),
  reportFiles: () => http.get('/api/reports/files'),
  finesReport: (year) => http.get(`/api/reports/fines?year=${year}`),
  // ЛР 10: журнал действий (только ADMIN); пустые фильтры query() отбрасывает
  audit: ({ username, action, from, to, page = 0, size = 20 }) =>
    http.get(`/api/admin/audit${query({ username, action, from, to, page, size })}`),
  reportFile: (name) => http.get(`/api/reports/files/${encodeURIComponent(name)}`, { raw: true }),
}
