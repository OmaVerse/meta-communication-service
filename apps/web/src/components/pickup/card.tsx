import {
  Card,
  CardContent,
  CardHeader,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { PackageSearch, Package, PackageCheck, PackageX } from "lucide-react";
import { Badge } from "../ui/badge";
import { Pickup } from "@/schema/pickup/index.type";
import PickupButton from "./button";

export default function PickupCard({ pickup }: { pickup: Pickup }) {
  const pickupIcon = (status: string) => {
    switch (status) {
      case "Pending":
        return {
          icon: <Package className="text-blue-500" size={18} />,
          color: "bg-blue-500/20",
        };
      case "Completed":
        return {
          icon: <PackageCheck className="text-green-500" size={18} />,
          color: "bg-green-500/20",
        };
      case "Cancelled":
        return {
          icon: <PackageX className="text-red-500" size={18} />,
          color: "bg-red-500/20",
        };
      default:
        return {
          icon: <PackageSearch className="text-yellow-500" size={18} />,
          color: "bg-yellow-500/20",
        };
    }
  };
  return (
    <Card className="max-w-96 cursor-pointer py-3 px-0 shrink-0 rounded-lg">
      <CardHeader className="sr-only">
        <CardTitle>Pickup Card</CardTitle>
        <CardDescription>Pickup Card</CardDescription>
      </CardHeader>
      <CardContent className="px-2 w-full">
        <div className="flex items-center gap-2 w-full shrink-0">
          <div className="flex flex-col gap-2 items-center w-1/2">
            <div
              className={`flex items-center w-12 h-12 justify-center p-3 rounded-full ${
                pickupIcon(pickup.status).color
              }`}
            >
              {pickupIcon(pickup.status).icon}
            </div>
            <Badge variant="secondary">{pickup.status}</Badge>
          </div>
          <div className="flex flex-col gap-2 items-start w-full">
            <div className="flex items-start justify-between shrink-0 w-full gap-4">
              <PickupButton
                link={`https://admin2.jobairoin.com/u/pickup?pickupId=${pickup.pickupId}`}
                text={pickup.pickupId}
                title="View pickup details"
                className="text-sm font-semibold text-muted-foreground shrink-0"
              />
              <Badge variant="secondary">{pickup.date || "N/A"}</Badge>
            </div>
            <p className="line-clamp-1 text-sm text-muted-foreground text-left">
              {pickup.address || "N/A"}
            </p>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{pickup.slot || "N/A"}</Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
