import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Send, X } from 'lucide-react';
import { geminiChat, DEFAULT_GEMINI_KEY } from './lib.js';

const STARTERS = [
  'Which Ahmedabad wards have critical issues?',
  'Check status of AMC-2026-1039',
  'How do priority & SLA clocks work?',
  'Help me report a pothole in Satellite',
];

function CivicSathiIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 11.5C4 6.8 7.6 3.5 12 3.5s8 3.3 8 8-3.6 7.5-8 7.5c-1.1 0-2.2-.2-3.2-.6L4.8 20.5l1-3.3C4.7 15.7 4 13.7 4 11.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M9 14v-3.2a3 3 0 0 1 6 0V14" stroke="#E6A277" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="12" cy="11.2" r="1.1" fill="#E6A277" />
    </svg>
  );
}

function renderFormatted(text, onTrackTicket) {
  const lines = text.split('\n');
  return lines.map((line, li) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|AMC-2026-\d+)/g);
    return (
      <div key={li} style={{ marginBottom: li < lines.length - 1 ? 4 : 0 }}>
        {tokens.map((tok, ti) => {
          if (tok.startsWith('**') && tok.endsWith('**')) {
            const inner = tok.slice(2, -2);
            if (/^AMC-2026-\d+$/i.test(inner)) {
              return (
                <button key={ti} type="button" className="chat-ticket-link" onClick={() => onTrackTicket(inner.toUpperCase())}>
                  {inner} ↗
                </button>
              );
            }
            return <strong key={ti}>{inner}</strong>;
          }
          if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
            return <em key={ti}>{tok.slice(1, -1)}</em>;
          }
          if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
            const inner = tok.slice(1, -1);
            if (/^AMC-2026-\d+$/i.test(inner)) {
              return (
                <button key={ti} type="button" className="chat-ticket-link" onClick={() => onTrackTicket(inner.toUpperCase())}>
                  {inner} ↗
                </button>
              );
            }
            return <code key={ti} className="mono" style={{ fontSize: 11.5 }}>{inner}</code>;
          }
          if (/^AMC-2026-\d+$/i.test(tok)) {
            return (
              <button key={ti} type="button" className="chat-ticket-link" onClick={() => onTrackTicket(tok.toUpperCase())}>
                {tok.toUpperCase()} ↗
              </button>
            );
          }
          return <React.Fragment key={ti}>{tok}</React.Fragment>;
        })}
      </div>
    );
  });
}

export default function GeminiChatbot({ tickets, settings, go, goTrack }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [engineLabel, setEngineLabel] = useState(
    (settings?.apiKey || DEFAULT_GEMINI_KEY) ? 'Gemini AI Ready' : 'CivicSathi Assistant'
  );
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: 'Namaste! I am **CivicSathi**, your Gemini-powered Ahmedabad civic assistant. Ask about any ticket ID, ward status, SLA deadlines, or describe an issue to route it.',
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, loading]);

  async function send(textToSend) {
    const q = (textToSend ?? input).trim();
    if (!q || loading) return;
    if (textToSend === undefined) setInput('');

    const nextHistory = [...messages, { role: 'user', text: q }];
    setMessages(nextHistory);
    setLoading(true);

    const res = await geminiChat(messages, q, tickets, settings);
    setEngineLabel(res.engine || 'Gemini AI');
    setMessages(prev => [
      ...prev,
      {
        role: 'model',
        text: res.text,
        ticketId: res.ticketId || null,
        action: res.action || null,
      },
    ]);
    setLoading(false);
  }

  function handleTrack(id) {
    goTrack(id);
    setOpen(false);
  }

  return (
    <>
      {open && (
        <section className="chat-panel" aria-label="CivicSathi AI Assistant">
          <div className="chat-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="chat-avatar">
                <CivicSathiIcon size={20} />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#FFFEFA', lineHeight: 1.1 }}>
                  CivicSathi
                </div>
                <div className="mono" style={{ fontSize: 9.5, letterSpacing: '0.09em', color: '#D2A481', marginTop: 3 }}>
                  {engineLabel.toUpperCase()}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="chat-icon-btn" title="Reset conversation"
                onClick={() => setMessages([messages[0]])}>
                <RotateCcw size={14} strokeWidth={1.8} />
              </button>
              <button type="button" className="chat-icon-btn" aria-label="Close CivicSathi" onClick={() => setOpen(false)}>
                <X size={15} strokeWidth={1.8} />
              </button>
            </div>
          </div>

          <div className="chat-body">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.role === 'user' ? 'user' : 'bot'}`}>
                <div className="chat-bubble">
                  {m.role === 'user' ? m.text : renderFormatted(m.text, handleTrack)}
                  {(m.ticketId || m.action) && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                      {m.ticketId && (
                        <button type="button" className="chat-action-btn" onClick={() => handleTrack(m.ticketId)}>
                          Open {m.ticketId} →
                        </button>
                      )}
                      {m.action === 'report' && (
                        <button type="button" className="chat-action-btn" onClick={() => { go('report'); setOpen(false); }}>
                          Report an Issue →
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chat-msg bot">
                <div className="chat-bubble chat-typing" aria-label="CivicSathi is thinking">
                  <i /><i /><i />
                </div>
              </div>
            )}

            {messages.length <= 1 && !loading && (
              <div className="chat-starters">
                <div className="mono" style={{ fontSize: 9.5, letterSpacing: '0.1em', color: 'var(--text-secondary)', marginBottom: 4 }}>
                  SUGGESTED QUESTIONS
                </div>
                {STARTERS.map(s => (
                  <button key={s} type="button" className="chat-starter-chip" onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form className="chat-foot" onSubmit={e => { e.preventDefault(); send(); }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask CivicSathi about wards, tickets, SLAs…"
              aria-label="Message CivicSathi"
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading || !input.trim()} aria-label="Send message">
              <Send size={14} strokeWidth={1.8} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`chat-fab ${open ? 'is-open' : ''}`}
        onClick={() => setOpen(o => !o)}
        aria-label={open ? 'Close CivicSathi Assistant' : 'Open CivicSathi Assistant'}
      >
        {open ? <X size={19} strokeWidth={1.9} /> : (
          <>
            <CivicSathiIcon size={19} />
            <span>CivicSathi</span>
          </>
        )}
      </button>
    </>
  );
}
