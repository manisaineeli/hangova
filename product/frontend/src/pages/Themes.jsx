import { useState } from 'react'
import { Link } from 'react-router-dom'
import NatureCanvas from '../three/NatureCanvas'
import BiomeArt from '../three/BiomeArt'
import { BIOMES } from '../three/biomes'
import { useTheme3D } from '../theme3d'
import { usePalette } from '../palette'
import { IconCheck, IconLayers, IconSparkles } from '../components/Icons'

export default function Themes() {
  const { selectedId, selectTheme, prefs, updatePrefs, themes, isAuto } = useTheme3D()
  const { paletteId, setPaletteId, palettes } = usePalette()
  const [previewId, setPreviewId] = useState(
    selectedId !== 'auto' ? selectedId : 'sanctuary',
  )

  const preview = BIOMES[previewId] || themes[0]
  const isApplied = selectedId === preview.id

  return (
    <>
      <div className="inner-hero">
        <div className="row between" style={{ position: 'relative', zIndex: 2, alignItems: 'flex-end' }}>
          <div>
            <span className="mmt-eyebrow" style={{ marginBottom: 8 }}>
              <IconLayers size={12} /> HANGOVA 3D Studio · Live WebGL Templates
            </span>
            <h1>3D Theme &amp; Scene Templates</h1>
            <p>
              Preview procedural Three.js &amp; GLSL themes inspired by luxury travel showcases —
              from golden-hour temple sanctuaries and Himalayan auroras to HANGOVA&apos;s signature
              imperial astrolabe.
            </p>
          </div>
          <button
            type="button"
            className="btn gold"
            onClick={() => selectTheme('auto')}
            disabled={isAuto}
          >
            {isAuto ? (
              <>
                <IconCheck size={14} /> Auto Mode Active
              </>
            ) : (
              'Reset to Auto by Destination'
            )}
          </button>
        </div>
      </div>

      {/* ---- Adaptive UI Color Themes (Live Site-Wide) ---- */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="row between" style={{ marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ fontSize: 22, margin: 0 }}>Adaptive Color Palettes</h2>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>
              Switch the entire app between Oceanic Teal, warm Temple Saffron, Alpine Emerald, or dark Midnight Slate.
            </p>
          </div>
          <span className="badge teal">Applies Instantly</span>
        </div>
        <div className="grid c4" style={{ gap: 14 }}>
          {palettes.map((p) => {
            const active = p.id === paletteId
            return (
              <button
                type="button"
                key={p.id}
                onClick={() => setPaletteId(p.id)}
                className={`theme-tile-btn ${active ? 'on' : ''}`}
              >
                <div className="palette-swatches-lg" aria-hidden="true">
                  {p.swatches.map((hex) => (
                    <span key={hex} style={{ background: hex }} />
                  ))}
                </div>
                <div className="row between" style={{ width: '100%', marginTop: 10 }}>
                  <b style={{ fontSize: 14.5, color: 'var(--text)' }}>{p.name}</b>
                  {active && <span className="badge teal">Active</span>}
                </div>
                <span style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'left', marginTop: 3 }}>
                  {p.desc}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* ---- Full Live Interactive 3D Preview Stage ---- */}
      <div className="card flush" style={{ marginBottom: 24, overflow: 'hidden' }}>
        <div style={{ position: 'relative', height: 390, background: '#101C27' }}>
          <NatureCanvas
            biome={preview}
            opacity={1}
            detail="hero"
            interactive={prefs.interactive}
          />

          <div
            style={{
              position: 'absolute',
              inset: 'auto 0 0 0',
              height: '55%',
              background: 'linear-gradient(180deg, transparent 0%, rgba(16,28,39,0.92) 100%)',
              pointerEvents: 'none',
            }}
          />

          <div className="biome-tag" style={{ top: 18, right: 18 }}>
            {preview.category} · <b>{preview.signature}</b>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 26,
              right: 26,
              bottom: 22,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 18,
              flexWrap: 'wrap',
              color: '#FAF8F3',
            }}
          >
            <div style={{ maxWidth: 560 }}>
              <span className="badge gold" style={{ marginBottom: 8 }}>
                Live WebGL Preview · Move Mouse for Parallax
              </span>
              <h2 style={{ color: '#FAF8F3', fontSize: 32, margin: '0 0 6px' }}>
                {preview.title}
              </h2>
              <p style={{ color: 'rgba(244,240,232,0.86)', margin: 0, fontSize: 14 }}>
                {preview.description}
              </p>
              <div className="row" style={{ gap: 8, marginTop: 12 }}>
                {[preview.sky[0], preview.sky[1], preview.accent, preview.accent2, preview.sun].map(
                  (hex, idx) => (
                    <span
                      key={`${hex}-${idx}`}
                      title={hex}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '3px 9px',
                        borderRadius: 999,
                        background: 'rgba(16,28,39,0.72)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        fontSize: 10.5,
                        fontFamily: 'var(--mono)',
                      }}
                    >
                      <i
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: hex,
                          display: 'inline-block',
                        }}
                      />
                      {hex}
                    </span>
                  ),
                )}
              </div>
            </div>

            <div className="row" style={{ gap: 10 }}>
              <button
                type="button"
                className={isApplied ? 'btn' : 'btn gold'}
                style={
                  isApplied
                    ? { background: '#E9F3EE', color: '#265947', borderColor: '#BEDACC' }
                    : undefined
                }
                onClick={() => selectTheme(preview.id)}
              >
                {isApplied ? (
                  <>
                    <IconCheck size={15} /> Applied Globally
                  </>
                ) : (
                  <>
                    <IconSparkles size={15} /> Apply Across HANGOVA
                  </>
                )}
              </button>
              <Link to="/" className="btn" style={{ background: 'rgba(244,240,232,0.12)', color: '#FAF8F3', borderColor: 'rgba(244,240,232,0.28)' }}>
                View on Discover
              </Link>
            </div>
          </div>
        </div>

        {/* Live Studio Controls */}
        <div
          style={{
            padding: '16px 24px',
            background: 'var(--ivory-soft)',
            borderTop: '1px solid var(--line)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          <div className="row" style={{ gap: 14, flex: 1, minWidth: 240 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--navy)', whiteSpace: 'nowrap' }}>
              Hero 3D Intensity ({Math.round(prefs.intensity * 100)}%)
            </span>
            <input
              type="range"
              min="0.25"
              max="0.95"
              step="0.05"
              value={prefs.intensity}
              onChange={(e) => updatePrefs({ intensity: Number(e.target.value) })}
              style={{
                maxWidth: 220,
                padding: 0,
                border: 'none',
                background: 'transparent',
                accentColor: 'var(--navy)',
              }}
            />
          </div>

          <label className="filter-check" style={{ margin: 0 }}>
            <input
              type="checkbox"
              checked={prefs.interactive}
              onChange={(e) => updatePrefs({ interactive: e.target.checked })}
            />
            Pointer parallax camera motion
          </label>

          <span className="badge teal">
            Active: {isAuto ? 'Auto (Destination-matched)' : BIOMES[selectedId]?.title}
          </span>
        </div>
      </div>

      {/* ---- 8-Template Design Gallery ---- */}
      <div className="section-head">
        <div>
          <h2>Choose a 3D Template</h2>
          <p>Lightweight vector previews keep the grid fast; click any template to load its real WebGL scene above.</p>
        </div>
      </div>

      <div className="grid c4">
        {themes.map((t) => {
          const isPreviewing = preview.id === t.id
          const applied = selectedId === t.id
          return (
            <article
              key={t.id}
              className="dest-tile"
              style={{
                borderColor: isPreviewing ? 'var(--gold-dark)' : undefined,
                boxShadow: isPreviewing ? '0 0 0 2px rgba(214,183,122,0.45), var(--shadow)' : undefined,
                cursor: 'pointer',
              }}
              onClick={() => setPreviewId(t.id)}
            >
              <div className="dest-tile-art" style={{ height: 132 }}>
                <BiomeArt biome={t} style={{ position: 'absolute', inset: 0 }} />
                <div className="dest-tile-scrim" />
                <div className="dest-tile-price-pill">
                  {applied ? 'ACTIVE' : t.category}
                </div>
                <div className="dest-tile-title">
                  <b style={{ fontSize: 18 }}>{t.title}</b>
                  <span>{t.signature} Scene</span>
                </div>
              </div>
              <div className="dest-tile-body">
                <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10, flex: 1 }}>
                  {t.description}
                </p>
                <div className="row" style={{ gap: 5, marginBottom: 11 }}>
                  {[t.sky[0], t.sky[1], t.accent, t.accent2].map((hex, i) => (
                    <i
                      key={`${t.id}-${i}`}
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        background: hex,
                        border: '1px solid rgba(16,28,39,0.16)',
                        display: 'inline-block',
                      }}
                    />
                  ))}
                </div>
                <div className="row" style={{ gap: 7 }}>
                  <button
                    type="button"
                    className={isPreviewing ? 'primary sm' : 'btn sm'}
                    style={{ flex: 1 }}
                    onClick={(e) => {
                      e.stopPropagation()
                      setPreviewId(t.id)
                    }}
                  >
                    {isPreviewing ? 'Previewing' : 'Preview 3D'}
                  </button>
                  <button
                    type="button"
                    className={applied ? 'btn sm' : 'gold sm'}
                    style={{ flex: 1 }}
                    onClick={(e) => {
                      e.stopPropagation()
                      setPreviewId(t.id)
                      selectTheme(t.id)
                    }}
                  >
                    {applied ? 'Applied' : 'Apply'}
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}
