import { useState } from 'react'
import Modal from './Modal.jsx'
import { PRIORITIES, STATUSES } from '../lib/api.js'
import { todayISO } from '../lib/format.js'

// Form tambah / edit kegiatan di dalam modal.
export default function ActivityForm({ activity, categories, onSubmit, onClose }) {
  const editing = !!activity
  const [form, setForm] = useState({
    title: activity?.title || '',
    description: activity?.description || '',
    categoryId: activity?.categoryId || categories[0]?.id || '',
    date: activity?.date || todayISO(),
    priority: activity?.priority || 'Sedang',
    status: activity?.status || 'belum',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((er) => ({ ...er, [key]: undefined, form: undefined }))
  }

  const validate = () => {
    const er = {}
    if (!form.title.trim()) er.title = 'Nama kegiatan wajib diisi.'
    else if (form.title.trim().length > 80) er.title = 'Nama kegiatan maksimal 80 karakter.'
    if (!form.date) er.date = 'Tanggal wajib diisi.'
    if (form.description.length > 200) er.description = 'Deskripsi maksimal 200 karakter.'
    return er
  }

  const submit = async (e) => {
    e.preventDefault()
    const er = validate()
    setErrors(er)
    if (Object.keys(er).length) return
    setSaving(true)
    try {
      await onSubmit(form)
    } catch (err) {
      setErrors({ [err.field || 'form']: err.message })
      setSaving(false)
    }
  }

  return (
    <Modal
      title={editing ? 'Edit Kegiatan' : 'Tambah Kegiatan'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Batal
          </button>
          <button type="submit" form="activity-form" className="btn btn-primary" disabled={saving}>
            {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Tambah'}
          </button>
        </>
      }
    >
      <form id="activity-form" onSubmit={submit} noValidate>
        {errors.form && <div className="alert">{errors.form}</div>}

        <div className="field">
          <label htmlFor="a-title">Nama Kegiatan</label>
          <div className={`input-wrap${errors.title ? ' invalid' : ''}`}>
            <input id="a-title" value={form.title} onChange={set('title')} placeholder="Contoh: Mengerjakan tugas" autoFocus />
          </div>
          {errors.title && <small className="error">{errors.title}</small>}
        </div>

        <div className="field">
          <label htmlFor="a-desc">Deskripsi</label>
          <div className={`input-wrap${errors.description ? ' invalid' : ''}`}>
            <textarea id="a-desc" rows={3} value={form.description} onChange={set('description')} placeholder="Tulis deskripsi singkat" />
          </div>
          {errors.description && <small className="error">{errors.description}</small>}
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="a-cat">Kategori</label>
            <div className="input-wrap select-wrap">
              <select id="a-cat" value={form.categoryId} onChange={set('categoryId')}>
                <option value="">Tanpa Kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="a-date">Tanggal</label>
            <div className={`input-wrap${errors.date ? ' invalid' : ''}`}>
              <input id="a-date" type="date" value={form.date} onChange={set('date')} />
            </div>
            {errors.date && <small className="error">{errors.date}</small>}
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="a-prio">Prioritas</label>
            <div className="input-wrap select-wrap">
              <select id="a-prio" value={form.priority} onChange={set('priority')}>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="a-status">Status</label>
            <div className="input-wrap select-wrap">
              <select id="a-status" value={form.status} onChange={set('status')}>
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  )
}
