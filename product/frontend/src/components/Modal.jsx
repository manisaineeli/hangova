import { useEffect } from 'react'
import { IconX } from './Icons'

export default function Modal({ open, onClose, title, subtitle, width = 560, children, footer }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div
        className="modal-card"
        style={{ maxWidth: width }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <h2 style={{ fontSize: 23, margin: 0 }}>{title}</h2>
            {subtitle && (
              <p style={{ margin: '3px 0 0', fontSize: 13, color: 'var(--muted)' }}>{subtitle}</p>
            )}
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
            <IconX size={16} />
          </button>
        </div>

        <div className="modal-body">{children}</div>

        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}
