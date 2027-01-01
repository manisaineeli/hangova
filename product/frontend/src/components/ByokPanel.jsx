import { useState } from 'react'
import { LLM_PROVIDERS, callByokPrompt, clearByok, loadByok, saveByok } from '../aiKeys'
import { useToast } from './Toast'
import { IconCheck, IconShield, IconSparkles } from './Icons'

export default function ByokPanel({ compact = false, destination = '' }) {
  const toast = useToast()
  const [open, setOpen] = useState(!compact)
  const [cfg, setCfg] = useState(() => loadByok())
  const [showKey, setShowKey] = useState(false)
  const [busy, setBusy] = useState(false)
  const [reply, setReply] = useState('')
  const [err, setErr] = useState('')

  const provider = LLM_PROVIDERS.find((p) => p.id === cfg.provider) || LLM_PROVIDERS[0]

  function switchProvider(id) {
    const nextP = LLM_PROVIDERS.find((p) => p.id === id) || LLM_PROVIDERS[0]
    const next = {
      ...cfg,
      provider: id,
      model: nextP.defaultModel,
    }
    setCfg(next)
    setReply('')
    setErr('')
  }

  function handleSave() {
    saveByok(cfg)
    toast.push(`Saved ${provider.name} settings locally in your browser`, 'ok')
  }

  function handleClear() {
    clearByok()
    setCfg(loadByok())
    setReply('')
    setErr('')
    toast.push('Removed saved API key from browser', 'info')
  }

  async function runTest(mode = 'ping') {
    setBusy(true)
    setErr('')
    setReply('')
    try {
      const target = destination.trim() || 'Tiruttani'
      const prompt =
        mode === 'guide'
          ? `Create a concise 5-point DIY travel cheat sheet for visiting ${target}, India: (1) nearest railway/bus hub, (2) best base town to stay, (3) local food & commute tips, (4) safety & official-timing reminder, (5) 2 useful local phrases.`
          : 'Reply in one short line confirming you are connected to HANGOVA.'
      const text = await callByokPrompt(cfg, prompt)
      setReply(text)
      toast.push(`${provider.name} responded`, 'ok')
    } catch (e) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card" style={{ marginBottom: 18 }}>
      <div className="row between" style={{ gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div className="row" style={{ gap: 8, marginBottom: 3 }}>
            <IconSparkles size={16} style={{ color: 'var(--gold-dark)' }} />
            <h3 style={{ margin: 0, textTransform: 'none', letterSpacing: 0, fontSize: 16 }}>
              Bring Your Own AI Key (BYOK · Free LLMs)
            </h3>
            <span className="badge teal">
              {cfg.provider === 'builtin' ? 'Built-in Active' : provider.name}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)' }}>
            Power users can connect their own free Gemini, Groq, OpenRouter, Mistral, or local Ollama API.
          </p>
        </div>

        {compact && (
          <button type="button" className="btn sm" onClick={() => setOpen((v) => !v)}>
            {open ? 'Hide AI Key Settings' : 'Use My Own AI Key'}
          </button>
        )}
      </div>

      {open && (
        <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--line)' }}>
          <div className="chips" style={{ marginBottom: 14 }}>
            {LLM_PROVIDERS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`chip ${cfg.provider === p.id ? 'on' : ''}`}
                onClick={() => switchProvider(p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="alert info" style={{ marginBottom: 14, fontSize: 12.5 }}>
            <IconShield size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
            <b>Private by design:</b> Your API key is stored <b>only inside your browser</b> (`localStorage`)
            and calls {provider.id === 'builtin' ? 'the default engine' : provider.name} directly — it is
            never saved on HANGOVA servers.
          </div>

          {provider.id !== 'builtin' && (
            <>
              <div className="grid c2" style={{ gap: 12 }}>
                <label className="field">
                  <span>
                    API Key{' '}
                    {provider.keyUrl && (
                      <a href={provider.keyUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--gold-dark)', fontWeight: 700, marginLeft: 6 }}>
                        Get free key ↗
                      </a>
                    )}
                  </span>
                  <div className="row" style={{ gap: 6 }}>
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={cfg.apiKey}
                      onChange={(e) => setCfg({ ...cfg, apiKey: e.target.value })}
                      placeholder={provider.placeholder}
                      autoComplete="off"
                    />
                    <button type="button" className="btn sm" onClick={() => setShowKey((v) => !v)}>
                      {showKey ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </label>
                <label className="field">
                  <span>Model ({provider.freeNote})</span>
                  <input
                    value={cfg.model}
                    onChange={(e) => setCfg({ ...cfg, model: e.target.value })}
                    placeholder={provider.defaultModel}
                  />
                </label>
              </div>

              {provider.id === 'custom' && (
                <label className="field">
                  <span>OpenAI-Compatible Endpoint URL</span>
                  <input
                    value={cfg.customEndpoint}
                    onChange={(e) => setCfg({ ...cfg, customEndpoint: e.target.value })}
                    placeholder="http://localhost:11434/v1/chat/completions"
                  />
                </label>
              )}

              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="primary sm" onClick={handleSave}>
                  <IconCheck size={14} /> Save Key Locally
                </button>
                <button type="button" className="btn sm" disabled={busy} onClick={() => runTest('ping')}>
                  {busy ? 'Testing…' : 'Test Connection'}
                </button>
                <button type="button" className="btn sm" disabled={busy} onClick={() => runTest('guide')}>
                  Generate {destination.trim() || 'Tiruttani'} DIY Guide
                </button>
                <button type="button" className="danger sm" onClick={handleClear}>
                  Remove Key
                </button>
              </div>
            </>
          )}

          {err && (
            <div className="alert error" style={{ marginTop: 12, marginBottom: 0 }}>
              {err}
            </div>
          )}

          {reply && (
            <div
              style={{
                marginTop: 12,
                padding: '12px 14px',
                borderRadius: 11,
                background: 'var(--bg-soft)',
                border: '1px solid var(--line)',
                fontSize: 13,
                lineHeight: 1.58,
                whiteSpace: 'pre-wrap',
                color: 'var(--text-2)',
              }}
            >
              {reply}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
