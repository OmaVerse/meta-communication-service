import { CallRequest } from "@/schema/call-requests/index.type";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Edit2, MoreHorizontal } from "lucide-react";
import { Button } from "../ui/button";
import EditDialog from "./edit-dialog";
import PickupHistoryList from "./user-pickup-and-call-history";
import { generatePickupToken } from "@/lib/utils";
import { Package } from "lucide-react";
import InitiateChat from "../common/initiate-chat";
import PickupButton from "../pickup/button";

export default function TableActions({ call }: { call: CallRequest }) {
  const handleCreatePickup = async (call: CallRequest) => {
    const token = await generatePickupToken({
      name: call.name,
      mobileNo: call.phone_number,
      area: call.area || "",
      pincode: call.pincode || "",
      origin:
        call.type === "Signup"
          ? "ATC"
          : call.type === "inactive_180"
            ? "inactive_180"
            : call.type === "inactive_360"
              ? "inactive_360"
              : "admin",
    });
    window.open(
      `https://admin2.jobairoin.com/u/pickup?token=${token}`,
      "_blank"
    );
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" title="More actions">
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <InitiateChat asText phone={call.phone_number} />
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <EditDialog
              callId={call.id}
              defaultRemark={call.remarks || ""}
              defaultStatus={call.status || ""}
              defaultStatus2={call.status2 || ""}
              defaultStatus3={call.status3 || ""}
              defaultPincode={call.pincode || ""}
            />
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <PickupHistoryList phone={call.phone_number} />
          </DropdownMenuItem>
          {call.pickup_id && (
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
              <div className="flex items-center gap-2">
                <Edit2 />
                <PickupButton
                  link={`https://admin2.jobairoin.com/u/pickup?pickupId=${call.pickup_id}`}
                  title="Edit pickup"
                  text="Edit Pickup"
                />
              </div>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => handleCreatePickup(call)}>
            <Package size={14} /> Create Pickup
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
