import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePalette } from '../palette'
import { IconCheck, IconSparkles } from './Icons'

export default function PaletteSwitcher() {
  const { paletteId, setPaletteId, current, palettes } = usePalette()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={wrapRef} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        type="button"
        className="palette-trigger"
        onClick={() => setOpen((v) => !v)}
        title={`Theme: ${current.name} — click to switch`}
        aria-label="Switch color theme"
        aria-expanded={open}
      >
        <span
          className="palette-dot"
          style={{
            background: `linear-gradient(135deg, ${current.swatches[1]} 0%, ${current.swatches[2]} 100%)`,
          }}
        />
        <span className="palette-label">Theme</span>
      </button>

      {open && (
        <div className="palette-popover" role="menu" aria-label="Color themes">
          <div className="palette-pop-head">
            <b>Appearance &amp; Theme</b>
            <span>{current.mode === 'dark' ? 'Dark' : 'Light'}</span>
          </div>

          <div className="stack" style={{ gap: 6 }}>
            {palettes.map((p) => {
              const active = p.id === paletteId
              return (
                <button
                  type="button"
                  key={p.id}
                  role="menuitemradio"
                  aria-checked={active}
                  className={`palette-option ${active ? 'on' : ''}`}
                  onClick={() => {
                    setPaletteId(p.id)
                    setOpen(false)
                  }}
                >
                  <div className="palette-swatches" aria-hidden="true">
                    {p.swatches.map((hex) => (
                      <i key={hex} style={{ background: hex }} />
                    ))}
                  </div>
                  <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                    <b>{p.name}</b>
                    <span>{p.desc}</span>
                  </div>
                  {active && <IconCheck size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />}
                </button>
              )
            })}
          </div>

          <Link
            to="/themes"
            className="palette-pop-link"
            onClick={() => setOpen(false)}
          >
            <IconSparkles size={13} /> Open 3D Scene Studio →
          </Link>
        </div>
      )}
    </div>
  )
}
