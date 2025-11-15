import { MessageService } from "@/service";
import { useChatStore, useMessageStore, useAgent } from "@/store";
import { Smile } from "lucide-react";
import { useState } from "react";

export default function ReactionMessage({ messageId }: { messageId: string }) {
  const { fromPhone } = useChatStore();
  const { currentPhone } = useMessageStore();
  const { agentId } = useAgent();
  const [show, setShow] = useState(false);
  const emojies = ["❤️", "👍", "😂", "🙏"];

  const handleSendReaction = async (emoji: string) => {
    try {
      const { success } = await MessageService.sendReaction(
        fromPhone,
        currentPhone!,
        emoji,
        agentId!,
        messageId
      );
      if (success) {
        setShow(false);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <div
        className={
          "absolute top-1/2 -translate-y-1/2 -right-4 bg-card rounded-full border p-0.5 group-hover:flex hidden cursor-pointer"
        }
      >
        <button onClick={() => setShow(!show)}>
          <Smile className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
      {show && (
        <div className="absolute -top-4 -right-12 bg-card border p-1 rounded-full flex items-center gap-1">
          {emojies.map((emoji) => (
            <button key={emoji} onClick={() => handleSendReaction(emoji)}>
              <span className="text-sm cursor-pointer">{emoji}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
