import { Metadata } from "next";
import { ScrollArea } from "@/components/ui/scroll-area";
import TemplateStudio from "@/components/template/studio";

export const metadata: Metadata = {
  title: "Create Template",
  description: "Create a new template",
};

export default function CreateTemplate() {
  return (
    <div className="flex h-screen overflow-hidden">
      <ScrollArea className="flex-1">
        <TemplateStudio />
      </ScrollArea>
    </div>
  );
}
