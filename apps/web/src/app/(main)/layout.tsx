import Nav from "@/components/nav";
import { SocketManager } from "@/provider/socket-manager";
import IncomingCallDialog from "@/components/call/dialog";
import ChatAssignedDialog from "@/components/chat/chat-assigned-dialog";
import Announcement from "@/components/announcement";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SocketManager>
      <div className="flex min-h-dvh">
        <Nav />
        <div className="flex-1">{children}</div>
        <IncomingCallDialog />
        <ChatAssignedDialog />
        <Announcement />
      </div>
    </SocketManager>
  );
}
