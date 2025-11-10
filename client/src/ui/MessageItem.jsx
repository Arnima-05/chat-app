export default function MessageItem({ message, isOwn }) {
  return (
    <div className={`message ${isOwn ? 'own' : ''}`}>
      <div className="bubble">
        <span>{message.content}</span>
        <span className="meta">{message.status}</span>
      </div>
    </div>
  )
}