import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Image from "next/image";
import React from "react";
import { User } from "@/schema/users/index.type";
import EditUserDialog from "./user-edit-dialog";
import DeleteConfirmation from "../common/delete-confirmation";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserService } from "@/service";

const UserCard = ({ user }: { user: User }) => {
  const getRoleStyle = (role: string) => {
    switch (role) {
      case "SUPER_ADMIN":
        return {
          backgroundColor: "#ff6969/10",
          color: "#ff6969",
        };
      case "ADMIN":
        return {
          backgroundColor: "#2c92ff/10",
          color: "#2c92ff",
        };
      case "AGENT":
        return {
          backgroundColor: "#00bc54/10",
          color: "#00bc54",
        };
      default:
        return {
          color: "white",
        };
    }
  };

  return (
    <Card className="max-w-96 cursor-pointer py-3 px-0 shrink-0 rounded-lg">
      <CardHeader className="sr-only">
        <CardTitle>User Card</CardTitle>
        <CardDescription>User Profile Overview</CardDescription>
      </CardHeader>
      <CardContent className="px-4">
        <div className="flex items-center gap-2">
          <figure className="w-10 h-10">
            <Image
              src={user.image_url}
              alt={user.name + " profile image"}
              width={40}
              height={40}
              className="object-cover rounded-full"
            />
          </figure>
          <div className="w-full flex items-center justify-between gap-2">
            <div className="flex flex-col w-full">
              <div className="w-full flex justify-between items-center">
                <h1>{user.name}</h1>
                <Badge
                  variant="secondary"
                  className="text-xs font-caveat"
                  style={getRoleStyle(user.role)}
                >
                  {user.role}
                </Badge>
              </div>
              <div className="w-full flex items-center justify-between">
                <p className="text-xs text-zinc-400 line-clamp-1 break-all">
                  {user.email}
                </p>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" title="More actions">
                  <MoreVertical />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                  <EditUserDialog user={user} />
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={(e) => e.preventDefault()}
                  variant="destructive"
                >
                  <DeleteConfirmation
                    onDelete={() => UserService.deleteUser(user.id)}
                    mutateKey="users"
                    entityName="user"
                  />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
export default UserCard;
