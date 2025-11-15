import { Button } from "@/components/ui/button";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { formatTimestamp, getRowColor } from "@/lib/helper";
import { CallRequest } from "@/schema/call-requests/index.type";
import { CallService } from "@/service";
import { Phone } from "lucide-react";
import { toast } from "sonner";
import { Spinner } from "../ui/spinner";
import TableActions from "./table-actions";
import MyOperatorCallButton from "./myoperator-call-button";
import { useAgent, useCallRequest } from "@/store";
import { useRouter } from "next/navigation";

export default function TableRows({
  calls,
  loading,
}: {
  calls: CallRequest[];
  loading: boolean;
}) {
  const {
    phoneNumber: agentPhoneNumber,
    agentId,
    agents,
    isLoading,
  } = useAgent();
  const { replace } = useRouter();
  const { selectedPhoneNumbers, setSelectedPhoneNumbers } = useCallRequest();

  const handleCall = async (phoneNumber: string, callId: number) => {
    if (!agentPhoneNumber || !phoneNumber) return;
    try {
      const response = await Promise.all([
        CallService.startCall({
          agent_id: agentId!,
          from: agentPhoneNumber,
          to: phoneNumber,
        }),
        CallService.updateCallRequest({
          id: callId,
          agent_id: agentId,
        }),
      ]);
      if (response[0].success) {
        const params = new URLSearchParams();
        params.set("calling", phoneNumber);
        replace(`/call-requests?${params.toString()}`);
        toast.info("Call will be connected soon!");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleCheckboxChange = (checked: boolean, phoneNumber: string) => {
    if (checked) {
      setSelectedPhoneNumbers([...selectedPhoneNumbers, phoneNumber]);
    } else {
      setSelectedPhoneNumbers(
        selectedPhoneNumbers.filter((num) => num !== phoneNumber)
      );
    }
  };

  return (
    <TableBody>
      {loading || isLoading ? (
        <TableRow>
          <TableCell
            colSpan={14}
            className="h-[calc(100vh-10.2rem)] text-muted-foreground text-center"
          >
            <Spinner />
          </TableCell>
        </TableRow>
      ) : calls.length > 0 ? (
        calls.map((call) => (
          <TableRow key={call.id} className={getRowColor(call.status)}>
            <TableCell>
              <TableActions call={call} />
              <Checkbox
                checked={selectedPhoneNumbers.includes(call.phone_number)}
                onCheckedChange={(checked) =>
                  handleCheckboxChange(checked as boolean, call.phone_number)
                }
              />
            </TableCell>
            <TableCell className="flex items-center gap-2">
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleCall(call.phone_number, call.id)}
                  title="Call customer via Exotel"
                  className="hover:bg-blue-50 hover:text-blue-600 text-blue-500"
                >
                  <Phone size={14} />
                </Button>
                <MyOperatorCallButton
                  phoneNumber={call.phone_number}
                  callId={call.id}
                />
              </div>
              <p>{call.phone_number || "-"}</p>
            </TableCell>
            <TableCell>{call.reason || "-"}</TableCell>
            <TableCell>{call.type || "-"}</TableCell>
            <TableCell>{call.name || "-"}</TableCell>
            <TableCell>{call.area || "-"}</TableCell>
            <TableCell>{call.pincode || "-"}</TableCell>
            <TableCell>{call.status || "-"}</TableCell>
            <TableCell>{call.status2 || "-"}</TableCell>
            <TableCell>{call.status3 || "-"}</TableCell>
            <TableCell>{formatTimestamp(call.date!) || "-"}</TableCell>
            <TableCell>{call.time.slice(0, 5) || "-"}</TableCell>
            <TableCell
              className="max-w-[100px] truncate"
              title={call.remarks as string}
            >
              {call.remarks || "-"}
            </TableCell>
            <TableCell>
              {agents.find((agent) => agent.id === call.agent_id)?.name ||
                call.agent_id}
            </TableCell>
          </TableRow>
        ))
      ) : (
        <TableRow>
          <TableCell
            colSpan={14}
            className="h-[calc(100vh-10.2rem)] text-muted-foreground text-center"
          >
            No calls requests found
          </TableCell>
        </TableRow>
      )}
    </TableBody>
  );
}
