import { useEffect, useRef, useState } from 'react'
import { useChat } from '../context/ChatContext'
import { useAuth } from '../context/AuthContext'

export default function ChatWindow() {
  const { selectedChat, messages, sendMessage, typingChatId, setTyping } = useChat()
  const { user } = useAuth()
  const [content, setContent] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const onChange = (e) => {
    setContent(e.target.value)
    setTyping(true)
    clearTimeout(window.__typingTimer)
    window.__typingTimer = setTimeout(() => setTyping(false), 1000)
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    await sendMessage(content.trim())
    setContent('')
    setTyping(false)
  }

  if (!selectedChat) return <div className="chat-window empty">Select a chat to start messaging</div>

  return (
    <div className="chat-window">
      <div className="cw-header">
        <div className="cw-target">
          <img className="cw-avatar" src={(selectedChat.isGroup ? null : (selectedChat.participants.find(p => p._id !== user._id)?.avatar)) || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedChat.isGroup ? selectedChat.name : selectedChat.participants.find(p => p._id !== user._id)?.name || 'Chat')}&background=0D8ABC&color=fff`} />
          <div className="cw-info">
            <div className="cw-name">{selectedChat.isGroup ? selectedChat.name : selectedChat.participants.find(p => p._id !== user._id)?.name}</div>
            <div className="cw-sub">MinutesAgo</div>
          </div>
        </div>
        <div className="cw-actions">
          <button title="Call">📞</button>
          <button title="Video">🎥</button>
          <button title="Voice">🎤</button>
          <button title="More">⋮</button>
        </div>
      </div>

      <div className="messages">
        {messages.map((m) => (
          <div key={m._id} className={`message ${m.sender._id === user._id ? 'own' : ''}`}>
            <div className="bubble">
              <span>{m.content}</span>
              <span className="meta">{m.status}</span>
            </div>
          </div>
        ))}
        {typingChatId === selectedChat._id && <div className="typing">typing…</div>}
        <div ref={endRef} />
      </div>

      <form className="input" onSubmit={onSubmit}>
        <input value={content} onChange={onChange} placeholder="Type a message" />
        <button type="submit" className="send">Send</button>
      </form>
    </div>
  )
}