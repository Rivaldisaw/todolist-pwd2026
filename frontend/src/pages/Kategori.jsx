import { useCallback, useEffect, useState } from 'react'
import Modal from '../components/Modal.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Toast from '../components/Toast.jsx'
import { IconEdit, IconInbox, IconPlus, IconTag, IconTrash } from '../components/Icons.jsx'
import * as api from '../lib/api.js'

function CategoryForm({ category, onSubmit, onClose }) {
  const [name, setName] = useState(category?.name || '')
  const [color, setColor] = useState(category?.color || 'blue')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return setError('Nama kategori wajib diisi.')
    setSaving(true)
    try {
      await onSubmit({ name, color })
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Modal
      title={category ? 'Edit Kategori' : 'Tambah Kategori'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Batal
          </button>
          <button type="submit" form="category-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </>
      }
    >
      <form id="category-form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="c-name">Nama Kategori</label>
          <div className={`input-wrap${error ? ' invalid' : ''}`}>
            <input
              id="c-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
              placeholder="Contoh: Kuliah"
              autoFocus
            />
          </div>
          {error && <small className="error">{error}</small>}
        </div>
        <div className="field">
          <label>Warna</label>
          <div className="swatches">
            {api.CATEGORY_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`swatch cat-${c}${color === c ? ' selected' : ''}`}
                onClick={() => setColor(c)}
                aria-label={`Warna ${c}`}
                aria-pressed={color === c}
              />
            ))}
          </div>
        </div>
      </form>
    </Modal>
  )
}

export default function Kategori() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [formState, setFormState] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [toast, setToast] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const reload = () => setReloadKey((k) => k + 1)
  const showToast = useCallback((message, type = 'success') => setToast({ message, type }), [])

  useEffect(() => {
    api.listCategories().then((res) => {
      setItems(res)
      setLoading(false)
    })
  }, [reloadKey])

  const handleSave = async (data) => {
    if (formState.category) {
      await api.updateCategory(formState.category.id, data)
      showToast('Kategori berhasil diperbarui.')
    } else {
      await api.createCategory(data)
      showToast('Kategori berhasil ditambahkan.')
    }
    setFormState(null)
    reload()
  }

  const handleDelete = async () => {
    await api.deleteCategory(deleting.id)
    showToast('Kategori berhasil dihapus.')
    setDeleting(null)
    reload()
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="greet">Kategori</h1>
          <p className="muted tight">Kelompokkan kegiatanmu agar lebih rapi</p>
        </div>
      </div>

      <div className="title-row">
        <h2 className="page-title">Daftar Kategori</h2>
        <button type="button" className="btn btn-primary" onClick={() => setFormState({})}>
          <IconPlus size={16} /> Tambah Kategori
        </button>
      </div>

      <div className="activity-list">
        {!loading && items.length === 0 && (
          <div className="card empty-state">
            <IconInbox size={36} />
            <p>Belum ada kategori.</p>
          </div>
        )}
        {items.map((c) => (
          <article key={c.id} className="card activity">
            <span className={`cat-icon cat-${c.color}`}>
              <IconTag size={18} />
            </span>
            <div className="activity-body">
              <h3 className="activity-title">{c.name}</h3>
              <p className="activity-desc">{c.count} kegiatan</p>
            </div>
            <div className="activity-actions">
              <button type="button" className="icon-btn edit" onClick={() => setFormState({ category: c })} aria-label={`Edit ${c.name}`}>
                <IconEdit size={16} />
              </button>
              <button type="button" className="icon-btn del" onClick={() => setDeleting(c)} aria-label={`Hapus ${c.name}`}>
                <IconTrash size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>

      {formState && <CategoryForm category={formState.category} onSubmit={handleSave} onClose={() => setFormState(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Hapus Kategori"
          message={
            deleting.count > 0
              ? `Kategori "${deleting.name}" dipakai oleh ${deleting.count} kegiatan. Kegiatan tersebut akan menjadi "Tanpa Kategori". Lanjutkan?`
              : `Yakin ingin menghapus kategori "${deleting.name}"?`
          }
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        />
      )}
      <Toast toast={toast} onDone={() => setToast(null)} />
    </>
  )
}
