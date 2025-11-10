import ChatWindow from '../ui/ChatWindow'
import LeftSidebar from '../ui/LeftSidebar'
import RightSidebar from '../ui/RightSidebar'
import { ChatProvider } from '../context/ChatContext'

export default function ChatPage() {
  return (
    <ChatProvider>
      <div className="chat-layout three">
        <LeftSidebar />
        <ChatWindow />
        <RightSidebar />
      </div>
    </ChatProvider>
  )
}