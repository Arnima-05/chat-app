import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'
import { ChatsAPI, MessagesAPI, UsersAPI } from '../services/api'

const ChatCtx = createContext(null)

export function ChatProvider({ children }) {
  const { user } = useAuth()
  const [socket, setSocket] = useState(null)
  const [chats, setChats] = useState([])
  const [selectedChat, setSelectedChat] = useState(null)
  const [messages, setMessages] = useState([])
  const [typingChatId, setTypingChatId] = useState(null)
  const [onlineUsers, setOnlineUsers] = useState([])
  const [usersSearch, setUsersSearch] = useState('')
  const [users, setUsers] = useState([])

  const socketURL = useMemo(() => import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', [])

  useEffect(() => {
    if (!user) return
    const s = io(socketURL, { transports: ['websocket'] })
    s.emit('setup', user)
    s.on('connected', () => {})
    s.on('online users', (list) => setOnlineUsers(list))
    s.on('message received', (msg) => {
      const isCurrentChat = selectedChat && String(msg.chat) === String(selectedChat._id)
      if (isCurrentChat) {
        setMessages((prev) => [...prev, msg])
        // Mark delivered when recipient receives message in open chat
        if (String(msg.sender._id) !== String(user._id) && msg.status !== 'delivered') {
          MessagesAPI.status(msg._id, 'delivered').catch(() => {})
        }
      }
    })
    s.on('typing', (chatId) => setTypingChatId(chatId))
    s.on('stop typing', () => setTypingChatId(null))
    s.on('message status', ({ messageId, status }) => {
      setMessages((prev) => prev.map((m) => (String(m._id) === String(messageId) ? { ...m, status } : m)))
    })
    s.on('notification', ({ chatId, message }) => {
      // Update latest message previews
      setChats((prev) => prev.map((c) => (String(c._id) === String(chatId) ? { ...c, latestMessage: message } : c)))
    })
    setSocket(s)
    return () => s.disconnect()
  }, [user])

  useEffect(() => {
    const load = async () => {
      if (!user) return
      const { data } = await ChatsAPI.list()
      setChats(data)
    }
    load()
  }, [user])

  useEffect(() => {
    const loadUsers = async () => {
      if (!user) return
      const { data } = await UsersAPI.list(usersSearch)
      setUsers(data)
    }
    loadUsers()
  }, [usersSearch, user])

  const openChat = async (chat) => {
    setSelectedChat(chat)
    if (socket) socket.emit('join chat', chat._id)
    const { data } = await MessagesAPI.list(chat._id)
    setMessages(data)
    const last = data[data.length - 1]
    if (last && String(last.sender._id) !== String(user._id) && last.status !== 'seen') {
      MessagesAPI.status(last._id, 'seen').catch(() => {})
    }
  }

  const startDM = async (userId) => {
    const { data } = await ChatsAPI.startDM(userId)
    // Ensure chat list contains this chat and open it
    setChats((prev) => {
      const exists = prev.find((c) => String(c._id) === String(data._id))
      return exists ? prev : [data, ...prev]
    })
    await openChat(data)
  }

  const createGroup = async (name, participantIds) => {
    const { data } = await ChatsAPI.createGroup(name, participantIds)
    setChats((prev) => [data, ...prev])
  }

  const sendMessage = async (content) => {
    if (!selectedChat) return
    const { data } = await MessagesAPI.send(selectedChat._id, content)
    setMessages((prev) => [...prev, data])
  }

  const setTyping = (isTyping) => {
    if (!socket || !selectedChat) return
    socket.emit(isTyping ? 'typing' : 'stop typing', selectedChat._id)
  }

  const isUserOnline = (uid) => onlineUsers.includes(String(uid))

  return (
    <ChatCtx.Provider
      value={{
        socket,
        chats,
        selectedChat,
        messages,
        users,
        usersSearch,
        setUsersSearch,
        openChat,
        startDM,
        createGroup,
        sendMessage,
        typingChatId,
        setTyping,
        isUserOnline,
      }}
    >
      {children}
    </ChatCtx.Provider>
  )
}

export function useChat() {
  return useContext(ChatCtx)
}