import axios from 'axios'

const baseURL = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api'

export const api = axios.create({ baseURL })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('chat_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Convenience API functions
export const AuthAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password) => api.post('/auth/register', { name, email, password }),
}

export const UsersAPI = {
  list: (search = '') => api.get('/users', { params: { search } }),
}

export const ChatsAPI = {
  list: () => api.get('/chats'),
  startDM: (userId) => api.post('/chats', { userId }),
  createGroup: (name, participants) => api.post('/chats', { isGroup: true, name, participants }),
  updateGroup: (id, payload) => api.patch(`/chats/${id}`, payload),
}

export const MessagesAPI = {
  list: (chatId) => api.get(`/messages/${chatId}`),
  send: (chatId, content) => api.post('/messages', { chatId, content }),
  status: (id, status) => api.patch(`/messages/${id}/status`, { status }),
}