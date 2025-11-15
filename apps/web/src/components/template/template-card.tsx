"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ButtonType, Template } from "@/schema/template/index.type";
import {
  ExternalLink,
  LayoutTemplate,
  MessageCircle,
  Phone,
} from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export default function TemplateCard({
  selectedTemplate,
  variableInputs,
  setVariableInputs,
}: {
  selectedTemplate: Template;
  variableInputs: Record<string, string>;
  setVariableInputs: Dispatch<SetStateAction<Record<string, string>>>;
}) {
  const formatTemplateText = (text: string) => {
    return text
      .replace(/\{\{(\d+)\}\}/g, (_, index) => {
        const value = variableInputs[index] || `{{${index}}}`;
        return `<span class="bg-green-500/60 px-1 rounded">${value}</span>`;
      })
      .replace(/\*(.*?)\*/g, "<strong>$1</strong>");
  };

  const getButtonIcon = (type: string) => {
    switch (type) {
      case "PHONE_NUMBER":
        return <Phone className="h-4 w-4" />;
      case "QUICK_REPLY":
        return <MessageCircle className="h-4 w-4" />;
      case "URL":
        return <ExternalLink className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getButtonVariant = (type: string) => {
    switch (type) {
      case "PHONE_NUMBER":
        return "default";
      case "QUICK_REPLY":
        return "secondary";
      case "URL":
        return "outline";
      default:
        return "outline";
    }
  };

  const extractVariablesFromText = (text: string): string[] => {
    const matches = text.match(/\{\{(\d+)\}\}/g);
    return matches ? matches.map((match) => match.replace(/[{}]/g, "")) : [];
  };

  const getAllVariables = () => {
    if (!selectedTemplate) return [];
    const variables = new Set<string>();

    selectedTemplate.components.forEach((component) => {
      if (component.type === "BODY") {
        const bodyVars = extractVariablesFromText(component.text);
        bodyVars.forEach((v) => variables.add(v));
      } else if (component.type === "HEADER" && component.text) {
        const headerVars = extractVariablesFromText(component.text);
        headerVars.forEach((v) => variables.add(v));
      } else if (component.type === "FOOTER") {
        const footerVars = extractVariablesFromText(component.text);
        footerVars.forEach((v) => variables.add(v));
      }
    });

    return Array.from(variables).sort();
  };

  const allVariables = getAllVariables();

  return (
    <div className="flex-1 p-4 pl-1">
      {selectedTemplate ? (
        <div className="h-full flex flex-col">
          <ScrollArea className="flex-1 overflow-y-auto max-h-[440px]">
            {allVariables.length > 0 && (
              <form className="mb-4 space-y-2">
                <h4 className="font-medium text-sm">Fill in Variables</h4>
                {allVariables.map((varIndex) => (
                  <Input
                    key={varIndex}
                    placeholder={`Value for {{${varIndex}}}`}
                    value={variableInputs[varIndex] || ""}
                    onChange={(e) =>
                      setVariableInputs((prev) => ({
                        ...prev,
                        [varIndex]: e.target.value,
                      }))
                    }
                    required
                  />
                ))}
              </form>
            )}

            <div className="flex flex-col gap-3">
              {selectedTemplate.components.map((component, index) => {
                switch (component.type) {
                  case "HEADER":
                    if (!component.text) return null;
                    return (
                      <div key={index}>
                        <div
                          className="text-sm font-medium"
                          dangerouslySetInnerHTML={{
                            __html: formatTemplateText(component.text),
                          }}
                        />
                      </div>
                    );

                  case "BODY":
                    return (
                      <div key={index}>
                        <div
                          className="text-sm whitespace-pre-wrap"
                          dangerouslySetInnerHTML={{
                            __html: formatTemplateText(component.text),
                          }}
                        />
                      </div>
                    );

                  case "FOOTER":
                    return (
                      <div key={index}>
                        <div
                          className="text-xs text-gray-600"
                          dangerouslySetInnerHTML={{
                            __html: formatTemplateText(component.text),
                          }}
                        />
                      </div>
                    );

                  case "BUTTONS":
                    return (
                      <div key={index} className="flex flex-col gap-2">
                        {component.buttons.map(
                          (button: ButtonType, buttonIndex: number) => (
                            <Button
                              key={buttonIndex}
                              className="w-full justify-start gap-2"
                              variant={getButtonVariant(button.type)}
                              title={`${button.type}${button.phone_number ? `: ${button.phone_number}` : ""}${button.url ? `: ${button.url}` : ""}`}
                            >
                              {getButtonIcon(button.type)}
                              {button.text}
                            </Button>
                          )
                        )}
                      </div>
                    );

                  default:
                    return null;
                }
              })}
            </div>
          </ScrollArea>
        </div>
      ) : (
        <div className="flex items-center justify-center h-full text-gray-500">
          <div className="text-center">
            <LayoutTemplate className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>Select a template to preview</p>
          </div>
        </div>
      )}
    </div>
  );
}
