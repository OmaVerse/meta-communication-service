import Image from "next/image";
import { MessageService } from "@/service";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImagePlus, X } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Spinner } from "../ui/spinner";
import { toast } from "sonner";
import { useAgent, useChatStore } from "@/store";
import { MessageType } from "@/schema/messges/index.type";

export default function ImageMessage({
  scrollTo,
  replyTo,
}: {
  scrollTo: () => void;
  replyTo: MessageType | null;
}) {
  const { agentId } = useAgent();
  const searchParams = useSearchParams();
  const phone = searchParams.get("phone");
  const [open, setOpen] = useState<boolean>(false);
  const [localUrl, setLocalUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const { fromPhone } = useChatStore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setLocalUrl(imageUrl);
      setFile(file);
    }
  };

  const sendMessage = async () => {
    if (!file || !phone) return;
    try {
      setLoading(true);
      const { success, data } = await MessageService.sendImage(
        fromPhone,
        phone,
        file,
        caption,
        agentId!,
        replyTo?.message_id
      );
      if (success && data) {
        scrollTo();
        setFile(null);
        setLocalUrl(null);
        setCaption("");
        setOpen(false);
      }
    } catch (error) {
      console.error("Error sending image:", error);
      toast.error("Failed to send image");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          onClick={() => {
            setLocalUrl(null);
            setFile(null);
            setCaption("");
          }}
          title="Send image"
        >
          <ImagePlus />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Select Image</DialogTitle>
          <DialogDescription>
            Please don&apos;t share your personal information.
          </DialogDescription>
        </DialogHeader>

        <Input
          type="file"
          accept=".png, .jpg, .jpeg"
          onChange={handleFileChange}
        />

        {localUrl && (
          <figure className="relative w-fit">
            <Image
              src={localUrl}
              alt="Selected Image"
              className="max-w-40 max-h-40 object-cover aspect-square rounded-lg"
              width={200}
              height={200}
            />
            <Button
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-stone-900 hover:bg-stone-800 border text-white"
              onClick={() => setLocalUrl(null)}
              title="Remove image"
            >
              <X className="w-2 h-2" />
            </Button>
          </figure>
        )}

        <Input
          type="text"
          placeholder="Caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" title="Cancel image send">
              Cancel
            </Button>
          </DialogClose>
          <Button
            className="w-20"
            onClick={sendMessage}
            disabled={!file || !phone || loading}
            title="Send image"
          >
            {loading ? <Spinner /> : "Send"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
