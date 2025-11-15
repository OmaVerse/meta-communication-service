"use client";

import { Badge } from "../ui/badge";
import type { TemplateButton } from "./studio";
import { cn } from "@/lib/utils";

export default function WhatsAppPreview({
  header,
  body,
  footer,
  buttons,
  category,
  language,
}: {
  header?: string;
  body: string;
  footer?: string;
  buttons: TemplateButton[];
  category: string;
  language: string;
}) {
  return (
    <div
      className="relative mx-auto rounded-xl w-[320px] md:w-[360px] h-[660px] overflow-hidden bg-black border-2 border-stone-800"
      role="img"
      aria-label="Mobile device frame with WhatsApp open"
    >
      <div className="flex h-8 items-center justify-between bg-black px-3 text-xs text-white/80">
        <span>9:41</span>
        <span className="font-mono">84%</span>
      </div>
      <div className="flex items-center gap-3 border-b border-black/20 bg-green-700 px-3 py-2 text-white">
        <div className="h-7 w-7 rounded-full bg-gray-200" aria-hidden />
        <div className="flex flex-col">
          <span className="text-sm font-medium">ScrapUncle</span>
          <span className="text-[10px] text-white/80">online</span>
        </div>
      </div>
      <div className="bg-slate-400 h-full py-4 px-2" aria-label="Chat area">
        <div className="mb-2 flex w-full justify-center">
          <Badge>
            Template preview • {category} • {language}
          </Badge>
        </div>

        <div className="mb-2 flex justify-end">
          <div className="max-w-[85%] rounded-lg rounded-tr-none bg-white shadow-sm">
            <div className="p-2">
              {header ? (
                <div className="mb-1 text-xs font-semibold leading-tight text-gray-900">
                  {header}
                </div>
              ) : null}

              <div className="whitespace-pre-line text-sm leading-relaxed text-gray-900">
                {body}
              </div>

              {footer ? (
                <div className="mt-2 text-[11px] leading-tight text-gray-600">
                  {footer}
                </div>
              ) : null}
            </div>

            {buttons?.length ? (
              <div className="flex flex-col gap-2 border-t border-gray-400 p-2">
                {buttons.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    className={cn(
                      "px-3 py-1 text-xs",
                      "border-green-600 text-green-700 hover:bg-green-50"
                    )}
                    aria-label={`${b.type} button: ${b.text}`}
                    title={b.type}
                  >
                    {b.text}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
