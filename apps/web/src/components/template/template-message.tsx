"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import type { Template } from "@/schema/template/index.type";
import { MessageService } from "@/service";
import { LayoutTemplate, Search } from "lucide-react";
import { useAgent } from "@/store";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import TemplateCard from "./template-card";
import { useChatStore } from "@/store";

export default function TemplateMessage() {
  const { agentId } = useAgent();
  const searchParams = useSearchParams();
  const phoneNumber = searchParams.get("phone");
  const [open, setOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [templates, setTemplates] = useState<Template[]>([]);
  const [templateVariables, setTemplateVariables] = useState<string[]>([]);
  const [variableInputs, setVariableInputs] = useState<Record<string, string>>(
    {}
  );
  const { fromPhone } = useChatStore();

  const { isLoading } = useSWR(
    `templates`,
    () => MessageService.fetchTemplates(),
    {
      onSuccess: (data) => {
        if (data?.success) {
          setTemplates(data.data || []);
        }
      },
    }
  );

  const filteredTemplates = useMemo(() => {
    if (!searchQuery) return templates;
    return templates.filter(
      (template) =>
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.components
          .filter((component) => component.type === "BODY")
          .map((component) => component.text)
          .join(" ")
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
    );
  }, [templates, searchQuery]);

  const extractVariablesFromTemplate = (template: Template): string[] => {
    const allVariables = new Set<string>();

    template.components.forEach((component) => {
      let text = "";
      if (component.type === "BODY") {
        text = component.text;
      } else if (component.type === "HEADER" && component.text) {
        text = component.text;
      } else if (component.type === "FOOTER") {
        text = component.text;
      }

      if (text) {
        const matches = text.match(/\{\{(\d+)\}\}/g) || [];
        matches.forEach((match) => {
          allVariables.add(match.replace(/[{}]/g, ""));
        });
      }
    });

    return Array.from(allVariables).sort();
  };

  const handleTemplateSelect = (template: Template) => {
    setSelectedTemplate(template);
    const variables = extractVariablesFromTemplate(template);

    if (variables.length > 0) {
      setTemplateVariables(variables);
      const initialValues = Object.fromEntries(variables.map((v) => [v, ""]));
      setVariableInputs(initialValues);
    } else {
      setTemplateVariables([]);
      setVariableInputs({});
    }
  };

  const handleSend = async () => {
    if (!selectedTemplate) {
      toast.error("Please select a template first");
      return;
    }
    if (
      Object.values(variableInputs).filter((v) => v !== "").length !==
      templateVariables.length
    ) {
      toast.error("Please fill all variables");
      return;
    }

    const variablesArray = templateVariables.map(
      (v) => variableInputs[v] || ""
    );

    setLoading(true);
    try {
      const { success } = await MessageService.sendTemplateMessage({
        template_id: selectedTemplate.name,
        phoneNumber: phoneNumber || "",
        fromPhone: fromPhone || "",
        variables: variablesArray,
        agentId: agentId || "",
      });
      if (success) {
        toast.success("Template message sent successfully");
        setOpen(false);
        setSelectedTemplate(null);
        setSearchQuery("");
        setVariableInputs({});
        setTemplateVariables([]);
      }
    } catch (error) {
      console.error("Error sending template message:", error);
      toast.error("Failed to send template message");
    } finally {
      setLoading(false);
    }
  };

  const getBodyPreview = (template: Template): string => {
    const bodyComponent = template.components.find((c) => c.type === "BODY");
    return bodyComponent
      ? bodyComponent.text.substring(0, 100) + "..."
      : "No content";
  };

  const hasVariables = (template: Template): boolean => {
    return extractVariablesFromTemplate(template).length > 0;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon">
          <LayoutTemplate />
        </Button>
      </DialogTrigger>
      <DialogContent className="min-h-[70vh] sm:max-w-11/12">
        <DialogHeader>
          <DialogTitle>Select Template Message</DialogTitle>
          <DialogDescription className="sr-only">
            Choose a template message to send to your contacts.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col h-full w-full">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex flex-1 gap-4 min-h-0 max-h-[420px] border rounded-lg">
            <div className="w-1/3 border-r p-4">
              <h3 className="font-semibold mb-3 text-sm text-gray-600">
                Templates ({filteredTemplates.length})
              </h3>

              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Spinner />
                </div>
              ) : (
                <ScrollArea className="h-full overflow-y-auto max-h-[360px]">
                  <div className="space-y-2">
                    {filteredTemplates.map((template) => (
                      <div
                        key={template.id}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedTemplate?.id === template.id
                            ? "border-blue-500"
                            : "border-gray-200"
                        }`}
                        onClick={() => handleTemplateSelect(template)}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium text-sm line-clamp-2">
                            {template.name}
                          </h4>
                          <Badge
                            variant={
                              template.status === "APPROVED"
                                ? "default"
                                : "destructive"
                            }
                            className="text-xs"
                          >
                            {template.status}
                          </Badge>
                        </div>

                        <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                          {getBodyPreview(template)}
                        </p>

                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {template.category}
                          </Badge>
                          {hasVariables(template) && (
                            <Badge variant="secondary" className="text-xs">
                              Variables
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}

                    {filteredTemplates.length === 0 && !isLoading && (
                      <div className="text-center py-8 text-gray-500">
                        <p>No templates found</p>
                        {searchQuery && (
                          <p className="text-sm mt-1">
                            Try adjusting your search terms
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </ScrollArea>
              )}
            </div>

            <TemplateCard
              selectedTemplate={selectedTemplate!}
              variableInputs={variableInputs}
              setVariableInputs={setVariableInputs}
            />
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="w-20 bg-transparent">
              Cancel
            </Button>
          </DialogClose>
          <Button
            className="w-20"
            disabled={loading || !selectedTemplate}
            onClick={handleSend}
          >
            {loading ? <Spinner /> : "Send"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
