import { useState, useRef, useEffect } from 'react'
import useAppStore from '../../store/useAppStore'
import { t } from '../../i18n/translations'

const SUGGESTED = [
  "What should I wear today?",
  "Is it safe to travel this week?",
  "Best time to exercise outdoors?",
  "Will it rain this weekend?",
  "What's the UV risk today?",
]

function buildSystemPrompt(weather, forecast, location, lang) {
  const w = weather
  const loc = location
  const daily = (forecast?.daily || []).slice(0,5).map(d =>
    `${new Date(d.timestamp*1000).toLocaleDateString('en',{weekday:'short',day:'numeric',month:'short'})}: ${d.condition?.description}, min ${Math.round(d.temp_min)}°C, max ${Math.round(d.temp_max)}°C, ${Math.round(d.pop*100)}% rain`
  ).join('\n')

  return `You are ZEPHYR, an expert AI weather assistant for the weather intelligence platform ZEPHYR.

Current location: ${loc?.city}, ${loc?.country} (${loc?.lat?.toFixed(2)}°, ${loc?.lon?.toFixed(2)}°)
${w ? `Current conditions:
- Temperature: ${Math.round(w.temp)}°C (feels ${Math.round(w.feels_like)}°C)
- Condition: ${w.condition?.description}
- Humidity: ${w.humidity}%
- Wind: ${w.wind_speed} m/s
- UV Index: ${w.uv_index}
- Pressure: ${w.pressure} hPa
- Visibility: ${(w.visibility/1000).toFixed(1)} km` : ''}

5-Day Forecast:
${daily || 'Not available'}

Respond in ${lang === 'en' ? 'English' : lang} language when the user writes in that language, otherwise match the user's language.
Be concise, helpful, and practical. Give specific weather advice based on the real data above.
Keep responses under 120 words. Format numbers clearly. Use ° for degrees.`
}

function Message({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div style={{
      display:'flex', justifyContent: isUser ? 'flex-end' : 'flex-start',
      marginBottom:'10px',
    }}>
      {!isUser && (
        <div style={{
          width:'26px', height:'26px', borderRadius:'50%',
          background:'var(--cyan-bg)',
          border:'1px solid var(--border-cyan)',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:'12px', flexShrink:0, marginRight:'8px', marginTop:'2px',
        }}>Z</div>
      )}
      <div style={{
        maxWidth:'80%',
        padding:'10px 14px',
        background: isUser ? 'var(--cyan)' : 'var(--bg-card)',
        border: isUser ? 'none' : '1px solid var(--border)',
        borderRadius: isUser ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
        color: isUser ? '#000' : 'var(--txt)',
        fontSize:'13px', lineHeight:1.6,
        fontFamily:'var(--font-sans)',
      }}>
        {msg.content}
        {msg.loading && (
          <span style={{ display:'inline-flex', gap:'3px', marginLeft:'4px', verticalAlign:'middle' }}>
            {[0,1,2].map(i => (
              <span key={i} style={{
                width:'4px', height:'4px', borderRadius:'50%',
                background:'var(--txt-3)',
                animation:`pulse 1.2s ${i*0.2}s ease-in-out infinite`,
              }}/>
            ))}
          </span>
        )}
      </div>
    </div>
  )
}

export default function WeatherChatbot() {
  const { chatOpen, setChatOpen, location, lang } = useAppStore()
  const [messages, setMessages]   = useState([
    { role:'assistant', content:`Hello! I'm ZEPHYR AI. I have real-time weather data for ${location?.city || 'your location'}. Ask me anything about the weather!` }
  ])
  const [input,    setInput]      = useState('')
  const [loading,  setLoading]    = useState(false)
  const bottomRef = useRef()
  const inputRef  = useRef()

  // Get weather data from React Query cache via window (simplest approach)
  const weather  = window.__ZEPHYR_WEATHER__
  const forecast = window.__ZEPHYR_FORECAST__

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:'smooth' })
  }, [messages])

  useEffect(() => {
    if (chatOpen) setTimeout(() => inputRef.current?.focus(), 100)
  }, [chatOpen])

  // Reset greeting when location changes
  useEffect(() => {
    if (location) {
      setMessages([{ role:'assistant', content:`Hello! I'm ZEPHYR AI. I have real-time weather data for ${location.city}. What would you like to know?` }])
    }
  }, [location?.city])

  const sendMessage = async (text) => {
    const userText = (text || input).trim()
    if (!userText || loading) return
    setInput('')
    setLoading(true)

    const newMessages = [...messages, { role:'user', content:userText }]
    setMessages([...newMessages, { role:'assistant', content:'', loading:true }])

    try {
      const systemPrompt = buildSystemPrompt(weather, forecast, location, lang)
      const apiMessages  = newMessages.map(m => ({ role:m.role, content:m.content }))

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 300,
          system: systemPrompt,
          messages: apiMessages,
        }),
      })

      const data = await response.json()
      const reply = data.content?.[0]?.text || "I'm sorry, I couldn't process that. Please try again."

      setMessages([...newMessages, { role:'assistant', content:reply }])
    } catch (err) {
      setMessages([...newMessages, {
        role:'assistant',
        content:"Connection issue. Please check your network and try again.",
      }])
    } finally {
      setLoading(false)
    }
  }

  if (!chatOpen) {
    return (
      <button
        onClick={() => setChatOpen(true)}
        title="ZEPHYR AI Assistant"
        style={{
          position:'fixed', bottom:'24px', right:'24px', zIndex:500,
          width:'52px', height:'52px', borderRadius:'50%',
          background:'var(--cyan)', border:'none',
          cursor:'pointer', boxShadow:'0 4px 20px rgba(6,182,212,.4)',
          display:'flex', alignItems:'center', justifyContent:'center',
          transition:'transform .2s var(--ease), box-shadow .2s',
          color:'#000',
        }}
        onMouseEnter={e => { e.currentTarget.style.transform='scale(1.08)'; e.currentTarget.style.boxShadow='0 6px 28px rgba(6,182,212,.55)' }}
        onMouseLeave={e => { e.currentTarget.style.transform='scale(1)'; e.currentTarget.style.boxShadow='0 4px 20px rgba(6,182,212,.4)' }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          <line x1="9" y1="10" x2="9" y2="10" strokeWidth="3"/>
          <line x1="12" y1="10" x2="12" y2="10" strokeWidth="3"/>
          <line x1="15" y1="10" x2="15" y2="10" strokeWidth="3"/>
        </svg>
      </button>
    )
  }

  return (
    <div style={{
      position:'fixed', bottom:'24px', right:'24px', zIndex:500,
      width:'360px',
      background:'var(--bg-surface)',
      border:'1px solid var(--border-md)',
      borderRadius:'var(--r-lg)',
      boxShadow:'var(--shadow), 0 0 0 1px rgba(6,182,212,.08)',
      display:'flex', flexDirection:'column',
      overflow:'hidden',
      animation:'fadeUp .3s var(--ease)',
    }}>

      {/* Header */}
      <div style={{
        padding:'14px 16px',
        borderBottom:'1px solid var(--border)',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        background:'var(--cyan-bg)',
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
          <div style={{
            width:'28px', height:'28px', borderRadius:'50%',
            background:'var(--cyan)', color:'#000',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontFamily:'var(--font-display)', fontSize:'14px', fontWeight:600,
          }}>Z</div>
          <div>
            <div style={{ fontSize:'13px', fontWeight:600, color:'var(--txt)', fontFamily:'var(--font-sans)' }}>
              ZEPHYR AI
            </div>
            <div className="mono" style={{ fontSize:'10px', color:'var(--cyan)' }}>
              {location?.city || 'Weather'} · Live data
            </div>
          </div>
        </div>
        <button onClick={() => setChatOpen(false)} style={{
          background:'none', border:'none', cursor:'pointer',
          color:'var(--txt-3)', padding:'2px',
          transition:'color .1s',
        }}
          onMouseEnter={e => e.currentTarget.style.color='var(--txt)'}
          onMouseLeave={e => e.currentTarget.style.color='var(--txt-3)'}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      {/* Messages */}
      <div style={{
        flex:1, overflowY:'auto', padding:'14px',
        minHeight:'280px', maxHeight:'360px',
      }}>
        {messages.map((msg, i) => <Message key={i} msg={msg} />)}
        <div ref={bottomRef} />
      </div>

      {/* Suggested questions */}
      {messages.length <= 2 && (
        <div style={{ padding:'0 12px 10px', display:'flex', gap:'5px', flexWrap:'wrap' }}>
          {SUGGESTED.slice(0,3).map(q => (
            <button key={q} onClick={() => sendMessage(q)} style={{
              padding:'4px 10px', borderRadius:'50px',
              background:'var(--bg-card)', border:'1px solid var(--border)',
              fontSize:'11px', color:'var(--txt-2)',
              cursor:'pointer', fontFamily:'var(--font-sans)',
              transition:'all .12s',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='var(--border-cyan)'; e.currentTarget.style.color='var(--cyan)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--txt-2)' }}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ padding:'10px 12px', borderTop:'1px solid var(--border)', display:'flex', gap:'8px' }}>
        <input
          ref={inputRef}
          type="text" value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key==='Enter' && !e.shiftKey && sendMessage()}
          placeholder={t(lang,'typeMessage')}
          disabled={loading}
          style={{
            flex:1, padding:'8px 12px',
            background:'var(--bg-input)',
            border:'1px solid var(--border)',
            borderRadius:'var(--r-sm)',
            color:'var(--txt)',
            fontFamily:'var(--font-sans)', fontSize:'13px',
            outline:'none',
          }}
        />
        <button onClick={() => sendMessage()} disabled={loading || !input.trim()} style={{
          padding:'8px 14px',
          background: input.trim() && !loading ? 'var(--cyan)' : 'var(--border)',
          border:'none', borderRadius:'var(--r-sm)',
          color: input.trim() && !loading ? '#000' : 'var(--txt-3)',
          cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
          fontFamily:'var(--font-sans)', fontSize:'12px', fontWeight:500,
          transition:'all .15s', display:'flex', alignItems:'center', gap:'5px',
        }}>
          {loading ? (
            <div style={{ width:'12px', height:'12px', border:'1.5px solid rgba(0,0,0,.3)', borderTopColor:'#000', borderRadius:'50%', animation:'spin .7s linear infinite' }}/>
          ) : (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          )}
          {t(lang,'send')}
        </button>
      </div>
    </div>
  )
}