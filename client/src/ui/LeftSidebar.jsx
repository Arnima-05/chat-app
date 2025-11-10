import { useAuth } from '../context/AuthContext'

export default function LeftSidebar() {
  const { user } = useAuth()
  return (
    <aside className="leftbar">
      <div className="lb-profile">
        <img className="lb-avatar" src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=0D8ABC&color=fff`} alt="avatar" />
        <div className="lb-name">{user?.name}</div>
        <div className="lb-role">Product Designer</div>
      </div>

      <div className="lb-contact">
        <div className="lb-line">📞 +62 845 2341283</div>
        <div className="lb-line">@ {user?.name?.split(' ')[0]?.toLowerCase() || 'username'}</div>
        <div className="lb-line">🔒 Status</div>
      </div>

      <nav className="lb-menu">
        <button className="lb-item">General Settings</button>
        <button className="lb-item">Notifications</button>
        <button className="lb-item">Privacy and Security</button>
        <button className="lb-item">Language</button>
        <div className="lb-toggle">
          <span>Dark Mode</span>
          <label className="switch">
            <input type="checkbox" defaultChecked />
            <span className="slider" />
          </label>
        </div>
      </nav>

      <div className="lb-premium">
        <div className="lb-premium-title">Mychats Premium</div>
        <div className="lb-premium-desc">Experience enhanced features and improved accessibility.</div>
        <button className="lb-buy">Buy Now</button>
      </div>
    </aside>
  )
}