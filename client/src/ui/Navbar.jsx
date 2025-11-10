import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  return (
    <div className="navbar">
      <div className="brand">Chat App</div>
      <div className="spacer" />
      <div className="profile">
        <span className="name">{user?.name}</span>
        <button className="logout" onClick={logout}>Logout</button>
      </div>
    </div>
  )
}