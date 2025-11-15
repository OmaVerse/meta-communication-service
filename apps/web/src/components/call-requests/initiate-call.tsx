import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Spinner } from "../ui/spinner";
import { CallService } from "@/service";
import { toast } from "sonner";
import { Input } from "../ui/input";
import { useAgent } from "@/store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { MyOperatorService } from "@/service";

export default function InitiateCall() {
  const { agentId, phoneNumber: fromPhone } = useAgent();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [operator, setOperator] = useState("exotel");

  const handleStartCall = async () => {
    if (!fromPhone) {
      toast.error("Phone number not found");
      return;
    }
    setLoading(true);
    try {
      let res;
      if (operator === "exotel") {
        res = await CallService.startCall({
          agent_id: agentId!,
          from: fromPhone!,
          to: phoneNumber,
        });
      } else {
        res = await MyOperatorService.connectCall({
          agent_id: agentId!,
          from: fromPhone!,
          to: phoneNumber,
        });
      }
      if (res.success) {
        toast.success("Call will be connecting soon");
        setOpen(false);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to start call");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" title="Start new call">
          <PlusIcon />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Call</DialogTitle>
          <DialogDescription>
            Enter user phone number to start a call
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1">
          <label htmlFor="operator">Through</label>
          <Select value={operator} onValueChange={setOperator}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select operator" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="exotel">Exotel</SelectItem>
              <SelectItem value="myoperator">MyOperator</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="phone-number">Phone number</label>
          <Input
            type="text"
            placeholder="Phone number"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
          />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="w-20">
              Cancel
            </Button>
          </DialogClose>
          <Button className="w-20" onClick={handleStartCall} disabled={loading}>
            {loading ? <Spinner /> : "Call"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
