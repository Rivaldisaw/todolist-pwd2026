import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../components/AuthContext.jsx'
import ActivityForm from '../components/ActivityForm.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Pagination from '../components/Pagination.jsx'
import Toast from '../components/Toast.jsx'
import {
  IconCalendar,
  IconChevronDown,
  IconEdit,
  IconInbox,
  IconPlus,
  IconSearch,
  IconTrash,
  IconX,
} from '../components/Icons.jsx'
import * as api from '../lib/api.js'
import { formatDate, statusLabel } from '../lib/format.js'

const PER_PAGE = 4

export default function Dashboard() {
  const { user } = useAuth()
  const [categories, setCategories] = useState([])
  const [data, setData] = useState({ items: [], total: 0, page: 1, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [status, setStatus] = useState('')
  const [date, setDate] = useState('')
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [formState, setFormState] = useState(null) // null | { activity?: obj }
  const [deleting, setDeleting] = useState(null)
  const [toast, setToast] = useState(null)

  const firstName = (user?.name || '').split(' ')[0]
  const reload = () => setReloadKey((k) => k + 1)

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 250)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    api.listCategories().then(setCategories).catch(() => setCategories([]))
  }, [reloadKey])

  useEffect(() => {
    let cancelled = false
    api
      .listActivities({ search: debounced, categoryId, status, date, page, perPage: PER_PAGE })
      .then((res) => {
        if (cancelled) return
        setData(res)
        if (res.page !== page) setPage(res.page)
        setLoading(false)
      })
      .catch(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [debounced, categoryId, status, date, page, reloadKey])

  const onFilter = (setter) => (e) => {
    setter(e.target.value)
    setPage(1)
  }

  const handleSearch = (e) => {
    setSearch(e.target.value)
    setPage(1)
  }

  const showToast = useCallback((message, type = 'success') => setToast({ message, type, id: Date.now() }), [])

  const handleSave = async (form) => {
    if (formState.activity) {
      await api.updateActivity(formState.activity.id, form)
      showToast('Kegiatan berhasil diperbarui.')
    } else {
      await api.createActivity(form)
      showToast('Kegiatan berhasil ditambahkan.')
    }
    setFormState(null)
    reload()
  }

  const handleToggle = async (id) => {
    try {
      await api.toggleActivityStatus(id)
      reload()
    } catch (err) {
      showToast(err.message, 'error')
    }
  }

  const handleDelete = async () => {
    try {
      await api.deleteActivity(deleting.id)
      showToast('Kegiatan berhasil dihapus.')
    } catch (err) {
      showToast(err.message, 'error')
    }
    setDeleting(null)
    reload()
  }

  const hasFilter = debounced || categoryId || status || date
  const resetFilters = () => {
    setSearch('')
    setCategoryId('')
    setStatus('')
    setDate('')
    setPage(1)
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="greet">Halo, {firstName}!</h1>
          <p className="muted tight">Semangat mengatur kegiatan hari ini</p>
        </div>
      </div>

      <div className="title-row">
        <h2 className="page-title">Daftar Kegiatan</h2>
        <button type="button" className="btn btn-primary" onClick={() => setFormState({})}>
          <IconPlus size={16} /> Tambah Kegiatan
        </button>
      </div>

      <div className="filters">
        <div className="input-wrap search">
          <span className="input-icon">
            <IconSearch />
          </span>
          <input type="search" value={search} onChange={handleSearch} placeholder="Cari kegiatan..." aria-label="Cari kegiatan" />
        </div>

        <div className="input-wrap select-wrap filter">
          <select value={categoryId} onChange={onFilter(setCategoryId)} aria-label="Filter kategori">
            <option value="">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <IconChevronDown size={16} className="select-caret" />
        </div>

        <div className="input-wrap select-wrap filter">
          <select value={status} onChange={onFilter(setStatus)} aria-label="Filter status">
            <option value="">Semua Status</option>
            {api.STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <IconChevronDown size={16} className="select-caret" />
        </div>

        <div className="input-wrap filter date-filter">
          <input type="date" value={date} onChange={onFilter(setDate)} aria-label="Filter tanggal" className={date ? '' : 'empty'} />
          {!date && <span className="date-placeholder">Pilih Tanggal</span>}
          {date && (
            <button type="button" className="input-toggle" onClick={() => { setDate(''); setPage(1) }} aria-label="Hapus filter tanggal">
              <IconX size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="activity-list" aria-busy={loading}>
        {!loading && data.items.length === 0 && (
          <div className="card empty-state">
            <IconInbox size={36} />
            <p>{hasFilter ? 'Tidak ada kegiatan yang cocok dengan filter.' : 'Belum ada kegiatan. Yuk tambah yang pertama!'}</p>
            {hasFilter && (
              <button type="button" className="btn btn-ghost" onClick={resetFilters}>
                Reset filter
              </button>
            )}
          </div>
        )}

        {data.items.map((a) => (
          <article key={a.id} className={`card activity${a.status === 'selesai' ? ' done' : ''}`}>
            <label className="check check-lg" title="Tandai selesai / belum selesai">
              <input type="checkbox" checked={a.status === 'selesai'} onChange={() => handleToggle(a.id)} aria-label={`Tandai ${a.title}`} />
              <span className="check-box" />
            </label>

            <div className="activity-body">
              <h3 className="activity-title">{a.title}</h3>
              {a.description && <p className="activity-desc">{a.description}</p>}
              <div className="meta">
                <span className={`badge cat-${a.categoryColor}`}>{a.categoryName}</span>
                <span className="meta-date">
                  <IconCalendar size={13} /> {formatDate(a.date)}
                </span>
                <span className={`badge prio-${a.priority.toLowerCase()}`}>{a.priority}</span>
                <span className={`badge status-${a.status}`}>{statusLabel(a.status)}</span>
              </div>
            </div>

            <div className="activity-actions">
              <button type="button" className="icon-btn edit" onClick={() => setFormState({ activity: a })} aria-label={`Edit ${a.title}`}>
                <IconEdit size={16} />
              </button>
              <button type="button" className="icon-btn del" onClick={() => setDeleting(a)} aria-label={`Hapus ${a.title}`}>
                <IconTrash size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="list-foot">
        <span className="muted">
          Menampilkan {data.items.length} dari {data.total} kegiatan
        </span>
        <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
      </div>

      {formState && (
        <ActivityForm activity={formState.activity} categories={categories} onSubmit={handleSave} onClose={() => setFormState(null)} />
      )}
      {deleting && (
        <ConfirmDialog
          title="Hapus Kegiatan"
          message={`Yakin ingin menghapus kegiatan "${deleting.title}"? Tindakan ini tidak dapat dibatalkan.`}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
      )}
      <Toast toast={toast} onDone={() => setToast(null)} />
    </>
  )
}
