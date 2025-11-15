import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { ScrollArea } from "../ui/scroll-area";
import GroupList from "./group-list";

export default function Group() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Groups</CardTitle>
        <CardDescription>Groups list and information</CardDescription>
      </CardHeader>
      <CardContent className="border-t">
        <ScrollArea className="h-60 overflow-auto">
          <div className="flex flex-col gap-4 py-4">
            <GroupList />
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
