import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export default function CreateTemplate() {
  return (
    <Link href="/create-template">
      <Button
        size="icon"
        variant="outline"
        title="Create Template"
        className="rounded-sm"
      >
        <Plus />
      </Button>
    </Link>
  );
}
