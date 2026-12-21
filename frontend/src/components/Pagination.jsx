import { IconChevronLeft, IconChevronRight } from './Icons.jsx'

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="page-btn" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Halaman sebelumnya">
        <IconChevronLeft size={16} />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          className={`page-btn${p === page ? ' active' : ''}`}
          onClick={() => onChange(p)}
          aria-current={p === page ? 'page' : undefined}
        >
          {p}
        </button>
      ))}
      <button type="button" className="page-btn" onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Halaman berikutnya">
        <IconChevronRight size={16} />
      </button>
    </nav>
  )
}
