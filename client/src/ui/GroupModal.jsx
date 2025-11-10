import { useEffect, useState } from 'react'
import { useChat } from '../context/ChatContext'

export default function GroupModal({ open, onClose }) {
  const { users, createGroup } = useChat()
  const [name, setName] = useState('')
  const [selected, setSelected] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) {
      setName('')
      setSelected([])
      setError('')
    }
  }, [open])

  const toggle = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const create = async () => {
    setError('')
    if (!name.trim()) return setError('Enter a group name')
    if (selected.length < 2) return setError('Pick at least 2 members')
    try {
      setLoading(true)
      await createGroup(name.trim(), selected)
      onClose()
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to create group')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h3>Create Group</h3>
        {error && <div className="error">{error}</div>}
        <input placeholder="Group name" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="modal-list">
          {users.map((u) => (
            <label key={u._id} className="modal-item">
              <input type="checkbox" checked={selected.includes(u._id)} onChange={() => toggle(u._id)} />
              <span>{u.name}</span>
            </label>
          ))}
        </div>
        <div className="modal-actions">
          <button onClick={onClose} className="secondary">Cancel</button>
          <button onClick={create} disabled={loading}>{loading ? 'Creating…' : 'Create'}</button>
        </div>
      </div>
    </div>
  )
}