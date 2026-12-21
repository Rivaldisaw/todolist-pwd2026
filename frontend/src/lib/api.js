// API Mock — mensimulasikan komunikasi frontend <-> backend.
// Seluruh data disimpan di localStorage agar tidak hilang saat halaman di-refresh.

const KEYS = {
  users: 'mk_users',
  activities: 'mk_activities',
  categories: 'mk_categories',
  session: 'mk_session',
  seeded: 'mk_seeded_v1',
}

const LATENCY = 250

export const PRIORITIES = ['Tinggi', 'Sedang', 'Rendah']
export const STATUSES = [
  { value: 'belum', label: 'Belum' },
  { value: 'proses', label: 'Proses' },
  { value: 'selesai', label: 'Selesai' },
]
export const CATEGORY_COLORS = ['purple', 'blue', 'green', 'orange', 'pink', 'teal']

/* ---------- util ---------- */

const wait = (data) => new Promise((resolve) => setTimeout(() => resolve(data), LATENCY))

function fail(message, field) {
  const err = new Error(message)
  if (field) err.field = field
  return err
}

function read(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

const uid = (prefix) => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

const publicUser = ({ password, ...rest }) => rest

function defaultCategories(userId) {
  return [
    { id: uid('cat'), userId, name: 'Kuliah', color: 'purple' },
    { id: uid('cat'), userId, name: 'Belajar', color: 'blue' },
    { id: uid('cat'), userId, name: 'Pribadi', color: 'green' },
    { id: uid('cat'), userId, name: 'Pekerjaan', color: 'orange' },
  ]
}

/* ---------- seed data ---------- */

function seed() {
  if (localStorage.getItem(KEYS.seeded)) return
  const user = {
    id: 'user_budi',
    name: 'Budi Santoso',
    username: 'budi',
    email: 'budi@email.com',
    password: 'password123',
  }
  const cats = defaultCategories(user.id)
  const c = Object.fromEntries(cats.map((x) => [x.name, x.id]))
  const mk = (title, description, cat, date, priority, status) => ({
    id: uid('act'),
    userId: user.id,
    title,
    description,
    categoryId: c[cat],
    date,
    priority,
    status,
  })
  const acts = [
    mk('Tugas Pemrograman Web', 'Membuat website To Do List dengan fitur CRUD lengkap', 'Kuliah', '2026-12-05', 'Tinggi', 'proses'),
    mk('Belajar untuk UTS', 'Mempelajari materi Basis Data bab 1 sampai 5', 'Belajar', '2026-12-08', 'Tinggi', 'belum'),
    mk('Mengerjakan laporan praktikum', 'Menyusun laporan praktikum jaringan komputer', 'Kuliah', '2026-12-10', 'Sedang', 'belum'),
    mk('Presentasi kelompok', 'Menyiapkan slide presentasi proyek akhir', 'Kuliah', '2026-12-01', 'Sedang', 'selesai'),
    mk('Olahraga pagi', 'Jogging 30 menit di taman kampus', 'Pribadi', '2026-12-11', 'Rendah', 'belum'),
    mk('Review kode proyek', 'Memeriksa pull request dari anggota tim', 'Pekerjaan', '2026-12-12', 'Sedang', 'proses'),
    mk('Latihan soal algoritma', 'Mengerjakan 10 soal struktur data dan algoritma', 'Belajar', '2026-12-13', 'Sedang', 'belum'),
    mk('Bayar uang kos', 'Transfer pembayaran kos bulan Desember', 'Pribadi', '2026-12-15', 'Tinggi', 'belum'),
    mk('Rapat evaluasi mingguan', 'Menyiapkan bahan evaluasi progres mingguan', 'Pekerjaan', '2026-12-16', 'Rendah', 'selesai'),
    mk('Baca jurnal skripsi', 'Membaca dua jurnal referensi untuk bab 2', 'Belajar', '2026-12-18', 'Sedang', 'proses'),
    mk('Kerja kelompok UI/UX', 'Diskusi desain prototipe bersama kelompok', 'Kuliah', '2026-12-20', 'Rendah', 'belum'),
    mk('Beli buku referensi', 'Mencari buku React dan JavaScript di toko buku', 'Pribadi', '2026-12-22', 'Rendah', 'selesai'),
  ]
  write(KEYS.users, [user])
  write(KEYS.categories, cats)
  write(KEYS.activities, acts)
  localStorage.setItem(KEYS.seeded, '1')
}

seed()

/* ---------- session helpers ---------- */

function getSessionUserId() {
  return localStorage.getItem(KEYS.session) || sessionStorage.getItem(KEYS.session)
}

function requireUser() {
  const id = getSessionUserId()
  const user = read(KEYS.users).find((u) => u.id === id)
  if (!user) throw fail('Sesi berakhir, silakan masuk kembali.')
  return user
}

/* ---------- auth ---------- */

export const getCurrentUser = () => {
  const id = getSessionUserId()
  const user = read(KEYS.users).find((u) => u.id === id)
  return user ? publicUser(user) : null
}

export async function login({ identifier, password, remember }) {
  const id = (identifier || '').trim().toLowerCase()
  const user = read(KEYS.users).find(
    (u) => u.email.toLowerCase() === id || u.username.toLowerCase() === id,
  )
  if (!user) throw fail('Akun tidak ditemukan.', 'identifier')
  if (user.password !== password) throw fail('Password salah.', 'password')
  localStorage.removeItem(KEYS.session)
  sessionStorage.removeItem(KEYS.session)
  ;(remember ? localStorage : sessionStorage).setItem(KEYS.session, user.id)
  return wait(publicUser(user))
}

export async function register({ name, email, password }) {
  const users = read(KEYS.users)
  const mail = email.trim().toLowerCase()
  if (users.some((u) => u.email.toLowerCase() === mail)) {
    throw fail('Email sudah terdaftar.', 'email')
  }
  let username = mail.split('@')[0].replace(/[^a-z0-9._-]/g, '') || 'user'
  if (users.some((u) => u.username === username)) username += Math.floor(Math.random() * 900 + 100)
  const user = { id: uid('user'), name: name.trim(), username, email: mail, password }
  write(KEYS.users, [...users, user])
  write(KEYS.categories, [...read(KEYS.categories), ...defaultCategories(user.id)])
  return wait(publicUser(user))
}

export async function logout() {
  localStorage.removeItem(KEYS.session)
  sessionStorage.removeItem(KEYS.session)
  return wait(true)
}

/* ---------- kategori ---------- */

function userCategories(userId) {
  return read(KEYS.categories).filter((c) => c.userId === userId)
}

export async function listCategories() {
  const user = requireUser()
  const acts = read(KEYS.activities).filter((a) => a.userId === user.id)
  const result = userCategories(user.id).map((c) => ({
    ...c,
    count: acts.filter((a) => a.categoryId === c.id).length,
  }))
  return wait(result)
}

function validateCategory(user, { name, color }, ignoreId) {
  const clean = (name || '').trim()
  if (!clean) throw fail('Nama kategori wajib diisi.', 'name')
  if (clean.length > 30) throw fail('Nama kategori maksimal 30 karakter.', 'name')
  const dup = userCategories(user.id).some(
    (c) => c.id !== ignoreId && c.name.toLowerCase() === clean.toLowerCase(),
  )
  if (dup) throw fail('Nama kategori sudah ada.', 'name')
  return { name: clean, color: CATEGORY_COLORS.includes(color) ? color : 'blue' }
}

export async function createCategory(data) {
  const user = requireUser()
  const clean = validateCategory(user, data)
  const cat = { id: uid('cat'), userId: user.id, ...clean }
  write(KEYS.categories, [...read(KEYS.categories), cat])
  return wait(cat)
}

export async function updateCategory(id, data) {
  const user = requireUser()
  const clean = validateCategory(user, data, id)
  const all = read(KEYS.categories)
  const idx = all.findIndex((c) => c.id === id && c.userId === user.id)
  if (idx < 0) throw fail('Kategori tidak ditemukan.')
  all[idx] = { ...all[idx], ...clean }
  write(KEYS.categories, all)
  return wait(all[idx])
}

export async function deleteCategory(id) {
  const user = requireUser()
  write(KEYS.categories, read(KEYS.categories).filter((c) => !(c.id === id && c.userId === user.id)))
  // kegiatan pada kategori ini menjadi "tanpa kategori"
  write(
    KEYS.activities,
    read(KEYS.activities).map((a) => (a.userId === user.id && a.categoryId === id ? { ...a, categoryId: null } : a)),
  )
  return wait(true)
}

/* ---------- kegiatan ---------- */

function withCategory(act, cats) {
  const cat = cats.find((c) => c.id === act.categoryId)
  return { ...act, categoryName: cat?.name || 'Tanpa Kategori', categoryColor: cat?.color || 'gray' }
}

export async function listActivities({ search = '', categoryId = '', status = '', date = '', page = 1, perPage = 4 } = {}) {
  const user = requireUser()
  const cats = userCategories(user.id)
  const q = search.trim().toLowerCase()
  let items = read(KEYS.activities).filter((a) => a.userId === user.id)
  if (q) items = items.filter((a) => a.title.toLowerCase().includes(q) || (a.description || '').toLowerCase().includes(q))
  if (categoryId) items = items.filter((a) => a.categoryId === categoryId)
  if (status) items = items.filter((a) => a.status === status)
  if (date) items = items.filter((a) => a.date === date)
  // belum selesai dahulu (urut tanggal), yang selesai di bawah
  items.sort((a, b) => (a.status === 'selesai') - (b.status === 'selesai') || a.date.localeCompare(b.date))

  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / perPage))
  const current = Math.min(Math.max(1, page), totalPages)
  const slice = items.slice((current - 1) * perPage, current * perPage).map((a) => withCategory(a, cats))
  return wait({ items: slice, total, page: current, totalPages, perPage })
}

function validateActivity(user, data) {
  const title = (data.title || '').trim()
  if (!title) throw fail('Nama kegiatan wajib diisi.', 'title')
  if (title.length > 80) throw fail('Nama kegiatan maksimal 80 karakter.', 'title')
  if (!data.date || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) throw fail('Tanggal wajib diisi.', 'date')
  if (!PRIORITIES.includes(data.priority)) throw fail('Prioritas tidak valid.', 'priority')
  if (!STATUSES.some((s) => s.value === data.status)) throw fail('Status tidak valid.', 'status')
  const categoryId = data.categoryId || null
  if (categoryId && !userCategories(user.id).some((c) => c.id === categoryId)) {
    throw fail('Kategori tidak valid.', 'categoryId')
  }
  return {
    title,
    description: (data.description || '').trim(),
    categoryId,
    date: data.date,
    priority: data.priority,
    status: data.status,
  }
}

export async function createActivity(data) {
  const user = requireUser()
  const clean = validateActivity(user, data)
  const act = { id: uid('act'), userId: user.id, ...clean }
  write(KEYS.activities, [...read(KEYS.activities), act])
  return wait(act)
}

export async function updateActivity(id, data) {
  const user = requireUser()
  const clean = validateActivity(user, data)
  const all = read(KEYS.activities)
  const idx = all.findIndex((a) => a.id === id && a.userId === user.id)
  if (idx < 0) throw fail('Kegiatan tidak ditemukan.')
  all[idx] = { ...all[idx], ...clean }
  write(KEYS.activities, all)
  return wait(all[idx])
}

export async function deleteActivity(id) {
  const user = requireUser()
  write(KEYS.activities, read(KEYS.activities).filter((a) => !(a.id === id && a.userId === user.id)))
  return wait(true)
}

// Mengubah status: selesai <-> belum
export async function toggleActivityStatus(id) {
  const user = requireUser()
  const all = read(KEYS.activities)
  const idx = all.findIndex((a) => a.id === id && a.userId === user.id)
  if (idx < 0) throw fail('Kegiatan tidak ditemukan.')
  all[idx] = { ...all[idx], status: all[idx].status === 'selesai' ? 'belum' : 'selesai' }
  write(KEYS.activities, all)
  return wait(all[idx])
}

/* ---------- profil ---------- */

export async function getProfile() {
  return wait(publicUser(requireUser()))
}

export async function updateProfile({ name, email, username }) {
  const user = requireUser()
  const n = (name || '').trim()
  const e = (email || '').trim().toLowerCase()
  const u = (username || '').trim()
  if (!n) throw fail('Nama lengkap wajib diisi.', 'name')
  if (!/^\S+@\S+\.\S+$/.test(e)) throw fail('Format email tidak valid.', 'email')
  if (u.length < 3) throw fail('Username minimal 3 karakter.', 'username')
  const users = read(KEYS.users)
  if (users.some((x) => x.id !== user.id && x.email.toLowerCase() === e)) throw fail('Email sudah digunakan.', 'email')
  if (users.some((x) => x.id !== user.id && x.username.toLowerCase() === u.toLowerCase())) {
    throw fail('Username sudah digunakan.', 'username')
  }
  const idx = users.findIndex((x) => x.id === user.id)
  users[idx] = { ...users[idx], name: n, email: e, username: u }
  write(KEYS.users, users)
  return wait(publicUser(users[idx]))
}

export async function changePassword({ currentPassword, newPassword }) {
  const user = requireUser()
  if (user.password !== currentPassword) throw fail('Password saat ini salah.', 'currentPassword')
  if ((newPassword || '').length < 8) throw fail('Password baru minimal 8 karakter.', 'newPassword')
  const users = read(KEYS.users)
  const idx = users.findIndex((x) => x.id === user.id)
  users[idx] = { ...users[idx], password: newPassword }
  write(KEYS.users, users)
  return wait(true)
}
