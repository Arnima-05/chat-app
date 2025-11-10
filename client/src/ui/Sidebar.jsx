import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useChat } from '../context/ChatContext'
import GroupModal from './GroupModal'

export default function Sidebar() {
  const { user } = useAuth()
  const { chats, users, usersSearch, setUsersSearch, openChat, startDM, isUserOnline } = useChat()
  const [openGroup, setOpenGroup] = useState(false)

  useEffect(() => {
    // placeholder for future effects
  }, [user])

  return (
    <div className="sidebar">
      <div className="actions">
        <button onClick={() => setOpenGroup(true)}>New Group</button>
      </div>
      <div className="search">
        <input
          placeholder="Search users"
          value={usersSearch}
          onChange={(e) => setUsersSearch(e.target.value)}
        />
      </div>
      <div className="user-list">
        <h4>Users</h4>
        {users.map((u) => (
          <div key={u._id} className="user-item" onClick={() => startDM(u._id)}>
            <span className={`status ${isUserOnline(u._id) ? 'online' : 'offline'}`}></span>
            <span>{u.name}</span>
          </div>
        ))}
      </div>
      <div className="chat-list">
        <h4>Chats</h4>
        {chats.map((c) => (
          <div key={c._id} className="chat-item" onClick={() => openChat(c)}>
            <span className="chat-name">{c.isGroup ? c.name : c.participants.find(p => p._id !== user._id)?.name}</span>
            {c.latestMessage && (
              <span className="last-msg">{c.latestMessage.content}</span>
            )}
          </div>
        ))}
      </div>
      <GroupModal open={openGroup} onClose={() => setOpenGroup(false)} />
    </div>
  )
}