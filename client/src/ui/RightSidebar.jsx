import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useChat } from '../context/ChatContext'
import NewChatModal from './NewChatModal'

export default function RightSidebar() {
  const { user } = useAuth()
  const { chats, users, usersSearch, setUsersSearch, openChat, startDM, isUserOnline } = useChat()
  const [openNew, setOpenNew] = useState(false)

  const dmChats = chats.filter((c) => !c.isGroup)
  const groupChats = chats.filter((c) => c.isGroup)

  return (
    <aside className="rightbar">
      <div className="rb-top">
        <input className="rb-search" placeholder="Search" value={usersSearch} onChange={(e) => setUsersSearch(e.target.value)} />
        <button className="rb-new" onClick={() => setOpenNew(true)}>New Chats</button>
      </div>

      <div className="rb-section">
        <div className="rb-section-head">
          <span>Chats</span>
          <button className="rb-seeall">See All</button>
        </div>
        <div className="rb-list">
          {dmChats.map((c) => (
            <div key={c._id} className={`rb-item ${c.isGroup ? 'group' : ''}`} onClick={() => openChat(c)}>
              <img className="rb-avatar" src={(c.participants.find(p => p._id !== user._id)?.avatar) || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.participants.find(p => p._id !== user._id)?.name || 'User')}&background=111827&color=fff`} />
              <div className="rb-meta">
                <div className="rb-name">{c.participants.find(p => p._id !== user._id)?.name}</div>
                {c.latestMessage && <div className="rb-last">{c.latestMessage.content}</div>}
              </div>
              <div className="rb-time">{c.latestMessage ? '' : ''}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="rb-section">
        <div className="rb-section-head"><span>Group</span></div>
        <div className="rb-list">
          {groupChats.map((c) => (
            <div key={c._id} className="rb-item group" onClick={() => openChat(c)}>
              <div className="rb-avatar rb-group">👥</div>
              <div className="rb-meta">
                <div className="rb-name">{c.name}</div>
                {c.latestMessage && <div className="rb-last">{c.latestMessage.content}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      <NewChatModal open={openNew} onClose={() => setOpenNew(false)} />
    </aside>
  )
}