"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import WhatsAppPreview from "./preview";
import { ScrollArea } from "../ui/scroll-area";
import { X } from "lucide-react";

const nanoid = () => {
  return Math.random().toString(36).substring(2, 8);
};

type ButtonType = "QUICK_REPLY" | "URL" | "PHONE_NUMBER" | "FLOW";

export type TemplateButton = {
  id: string;
  type: ButtonType;
  text: string;
  url?: string;
  phone_number?: string;
  flow_id?: string;
  flow_action?: string;
  navigate_screen?: string;
};

export type TemplateDraft = {
  name: string;
  language: string;
  category: "MARKETING" | "UTILITY";
  headerText?: string;
  bodyText: string;
  footerText?: string;
  buttons: TemplateButton[];
  variables: Record<string, string>;
};

function extractVars(body: string): string[] {
  const re = /{{\s*(\d+)\s*}}/g;
  const found = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = re.exec(body)) !== null) {
    found.add(m[1]);
  }
  return Array.from(found).sort((a, b) => Number(a) - Number(b));
}

function applyVariables(text: string, variables: Record<string, string>) {
  return text.replace(/{{\s*(\d+)\s*}}/g, (_m, idx) => {
    const v = variables?.[idx];
    return v ?? `{{${idx}}}`;
  });
}

export default function TemplateStudio() {
  const [draft, setDraft] = useState<TemplateDraft>({
    name: "",
    language: "en",
    category: "UTILITY",
    headerText: "",
    bodyText: "Hello {{1}}, your order {{2}} is confirmed.",
    footerText: "Thank you!",
    buttons: [
      { id: nanoid(), type: "QUICK_REPLY", text: "Reply" },
      {
        id: nanoid(),
        type: "PHONE_NUMBER",
        text: "Call Support",
        phone_number: "+1800123456",
      },
    ],
    variables: { "1": "Customer", "2": "#1234" },
  });

  const varKeys = useMemo(() => extractVars(draft.bodyText), [draft.bodyText]);
  const renderedHeader = useMemo(
    () => applyVariables(draft.headerText || "", draft.variables),
    [draft.headerText, draft.variables]
  );
  const renderedBody = useMemo(
    () => applyVariables(draft.bodyText, draft.variables),
    [draft.bodyText, draft.variables]
  );
  const renderedFooter = useMemo(
    () => applyVariables(draft.footerText || "", draft.variables),
    [draft.footerText, draft.variables]
  );

  function onChange<K extends keyof TemplateDraft>(
    key: K,
    value: TemplateDraft[K]
  ) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function addButton() {
    setDraft((d) => ({
      ...d,
      buttons: [
        ...d.buttons,
        { id: nanoid(), type: "QUICK_REPLY", text: "New Button" },
      ],
    }));
  }

  function updateButton(id: string, patch: Partial<TemplateButton>) {
    setDraft((d) => ({
      ...d,
      buttons: d.buttons.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  }

  function removeButton(id: string) {
    setDraft((d) => ({ ...d, buttons: d.buttons.filter((b) => b.id !== id) }));
  }

  return (
    <div className="p-4 w-full flex justify-center gap-4 max-h-screen overflow-auto">
      <Card className="w-full">
        <CardHeader className="flex flex-row justify-between w-full">
          <CardTitle className="text-lg">Template Editor</CardTitle>
          <Button onClick={() => {}}>Save</Button>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 w-full">
            <div className="w-full flex gap-4 items-center">
              <div className="space-y-2 w-full">
                <label htmlFor="name">Template Name</label>
                <Input
                  id="name"
                  value={draft.name}
                  onChange={(e) => onChange("name", e.target.value)}
                  placeholder="welcome_message"
                />
              </div>

              <div className="space-y-2 w-full">
                <label htmlFor="category">Category</label>
                <Select
                  value={draft.category}
                  onValueChange={(v: "MARKETING" | "UTILITY") =>
                    onChange("category", v)
                  }
                >
                  <SelectTrigger id="category" className="w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MARKETING">MARKETING</SelectItem>
                    <SelectItem value="UTILITY">UTILITY</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            <Tabs defaultValue="body">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="header">Header</TabsTrigger>
                <TabsTrigger value="body">Body</TabsTrigger>
                <TabsTrigger value="footer">Footer</TabsTrigger>
                <TabsTrigger value="buttons">Buttons</TabsTrigger>
              </TabsList>

              <ScrollArea className="h-[25rem]">
                <TabsContent value="header" className="mt-4">
                  <div className="space-y-2">
                    <label htmlFor="header">Header (text)</label>
                    <Input
                      id="header"
                      value={draft.headerText || ""}
                      onChange={(e) => onChange("headerText", e.target.value)}
                      placeholder="Hello World"
                    />
                    <p className="text-xs text-muted-foreground">
                      Headers support plain text only in this builder.
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="body" className="mt-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label htmlFor="body">Body</label>
                      <Textarea
                        id="body"
                        value={draft.bodyText}
                        onChange={(e) => onChange("bodyText", e.target.value)}
                        rows={8}
                        placeholder={
                          "Hi {{1}}, your pickup {{2}} is scheduled on {{3}}."
                        }
                      />
                      <p className="text-xs text-muted-foreground">
                        Use positional variables like {"{{1}}"}, {"{{2}}"} for
                        personalization.
                      </p>
                    </div>

                    {varKeys.length > 0 && (
                      <div className="space-y-2">
                        <label>Variable Values (for preview)</label>
                        <div className="grid gap-3 md:grid-cols-2">
                          {varKeys.map((k) => (
                            <div key={k} className="space-y-1">
                              <label htmlFor={`var-${k}`}>
                                {"{{" + k + "}}"}
                              </label>
                              <Input
                                id={`var-${k}`}
                                value={draft.variables[k] || ""}
                                onChange={(e) =>
                                  onChange("variables", {
                                    ...draft.variables,
                                    [k]: e.target.value,
                                  })
                                }
                                placeholder={`Value for {{${k}}}`}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="footer" className="mt-4">
                  <div className="space-y-2">
                    <label htmlFor="footer">Footer (optional)</label>
                    <Input
                      id="footer"
                      value={draft.footerText || ""}
                      onChange={(e) => onChange("footerText", e.target.value)}
                      placeholder="Powered by ScrapUncle"
                    />
                  </div>
                </TabsContent>

                <TabsContent value="buttons" className="mt-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label>Buttons</label>
                      <Button variant="secondary" onClick={addButton}>
                        Add Button
                      </Button>
                    </div>
                    <div className="space-y-4">
                      {draft.buttons.map((b) => (
                        <Card
                          key={b.id}
                          className="border-dashed py-3 relative"
                        >
                          <CardContent>
                            <div className="grid gap-4 md:grid-cols-4">
                              <div className="space-y-2 md:col-span-1">
                                <label>Type</label>
                                <Select
                                  value={b.type}
                                  onValueChange={(v: ButtonType) =>
                                    updateButton(b.id, { type: v })
                                  }
                                >
                                  <SelectTrigger className="w-full">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="QUICK_REPLY">
                                      QUICK_REPLY
                                    </SelectItem>
                                    <SelectItem value="PHONE_NUMBER">
                                      PHONE_NUMBER
                                    </SelectItem>
                                    <SelectItem value="URL">URL</SelectItem>
                                    <SelectItem value="FLOW">FLOW</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="space-y-2 md:col-span-1">
                                <label>Text</label>
                                <Input
                                  value={b.text}
                                  onChange={(e) =>
                                    updateButton(b.id, { text: e.target.value })
                                  }
                                  placeholder="Chat with us"
                                />
                              </div>

                              {b.type === "PHONE_NUMBER" && (
                                <div className="space-y-2 md:col-span-2">
                                  <label>Phone Number</label>
                                  <Input
                                    value={b.phone_number || ""}
                                    onChange={(e) =>
                                      updateButton(b.id, {
                                        phone_number: e.target.value,
                                      })
                                    }
                                    placeholder="+9185xxxxxxx"
                                  />
                                </div>
                              )}

                              {b.type === "URL" && (
                                <div className="space-y-2 md:col-span-2">
                                  <label>URL</label>
                                  <Input
                                    value={b.url || ""}
                                    onChange={(e) =>
                                      updateButton(b.id, {
                                        url: e.target.value,
                                      })
                                    }
                                    placeholder="https://example.com"
                                  />
                                </div>
                              )}

                              {b.type === "FLOW" && (
                                <>
                                  <div className="space-y-2">
                                    <label>Flow ID</label>
                                    <Input
                                      value={b.flow_id || ""}
                                      onChange={(e) =>
                                        updateButton(b.id, {
                                          flow_id: e.target.value,
                                        })
                                      }
                                      placeholder="2402718630..."
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <label>Flow Action</label>
                                    <Input
                                      value={b.flow_action || ""}
                                      onChange={(e) =>
                                        updateButton(b.id, {
                                          flow_action: e.target.value,
                                        })
                                      }
                                      placeholder="NAVIGATE"
                                    />
                                  </div>
                                  <div className="space-y-2 md:col-span-2">
                                    <label>Navigate Screen</label>
                                    <Input
                                      value={b.navigate_screen || ""}
                                      onChange={(e) =>
                                        updateButton(b.id, {
                                          navigate_screen: e.target.value,
                                        })
                                      }
                                      placeholder="QUESTION_ONE"
                                    />
                                  </div>
                                </>
                              )}
                            </div>
                          </CardContent>
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => removeButton(b.id)}
                            className="absolute -top-4 right-3 rounded-full opacity-80"
                          >
                            <X />
                          </Button>
                        </Card>
                      ))}

                      {draft.buttons.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                          No buttons added yet.
                        </p>
                      )}
                    </div>
                  </div>
                </TabsContent>
              </ScrollArea>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-start justify-center">
        <WhatsAppPreview
          header={renderedHeader}
          body={renderedBody}
          footer={renderedFooter}
          buttons={draft.buttons}
          category={draft.category}
          language={draft.language}
        />
      </div>
    </div>
  );
}
