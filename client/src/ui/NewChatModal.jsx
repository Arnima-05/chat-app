import { useEffect, useState } from 'react'
import { UsersAPI } from '../services/api'
import { useChat } from '../context/ChatContext'

export default function NewChatModal({ open, onClose }) {
  const { startDM } = useChat()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const search = async () => {
      setError('')
      if (!query || query.trim().length < 2) { setResults([]); return }
      try {
        setLoading(true)
        const { data } = await UsersAPI.list(query.trim())
        if (active) setResults(data)
      } catch (e) {
        if (active) setError('Search failed')
      } finally {
        if (active) setLoading(false)
      }
    }
    search()
    return () => { active = false }
  }, [query])

  useEffect(() => {
    if (!open) {
      setQuery('')
      setResults([])
      setSelected(null)
      setError('')
    }
  }, [open])

  const start = async () => {
    if (!selected) return
    try {
      await startDM(selected)
      onClose()
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not start chat')
    }
  }

  if (!open) return null

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h3>New Chat</h3>
        {error && <div className="error">{error}</div>}
        <input
          placeholder="Enter a name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="modal-list">
          {loading && <div className="modal-item">Searching…</div>}
          {!loading && results.length === 0 && query.trim().length >= 2 && (
            <div className="modal-item">No matches</div>
          )}
          {results.map((u) => (
            <div
              key={u._id}
              className="modal-item"
              onClick={() => setSelected(u._id)}
              style={{ background: selected === u._id ? '#eef2ff' : 'transparent', borderRadius: 8, cursor: 'pointer' }}
            >
              <img src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=111827&color=fff`} alt="avatar" style={{ width: 26, height: 26, borderRadius: '50%', marginRight: 8 }} />
              <span>{u.name}</span>
            </div>
          ))}
        </div>
        <div className="modal-actions">
          <button className="secondary" onClick={onClose}>Cancel</button>
          <button onClick={start} disabled={!selected}>Start Chat</button>
        </div>
      </div>
    </div>
  )
}