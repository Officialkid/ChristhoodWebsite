"use client";

import { MessageCircle, Phone } from "lucide-react";
import { reachDigits, type ReachLine } from "@/lib/reach";

type Kind = "call" | "whatsapp";
type Look = "button" | "button-light" | "link" | "link-light";

/** Opens the phone dialler or WhatsApp. The number is only worked out here, when a button is pressed. */
export function reachOut(kind: Kind, token: string, text?: string) {
  const n = reachDigits(token);
  if (kind === "call") window.location.href = `tel:+${n}`;
  else window.open(`https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`, "_blank", "noopener,noreferrer");
}

const looks: Record<Look, string> = {
  button: "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-sm border border-ink/35 px-5 text-[0.95rem] font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper",
  "button-light": "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-sm border border-on-purple/50 px-5 text-[0.95rem] font-semibold text-on-purple transition-colors hover:border-on-purple hover:bg-on-purple hover:text-purple-deep",
  link: "cursor-pointer font-semibold text-purple underline underline-offset-4",
  "link-light": "cursor-pointer font-semibold text-on-purple underline underline-offset-4",
};

export function ReachAction({ kind, line, look = "button", children, className = "" }: { kind: Kind; line: ReachLine; look?: Look; children?: React.ReactNode; className?: string }) {
  const Icon = kind === "call" ? Phone : MessageCircle;
  const word = kind === "call" ? "Call" : "WhatsApp";
  const withIcon = look === "button" || look === "button-light";
  // The spoken name must start with the words on the button (WCAG 2.5.3), then say which line it is.
  const shown = typeof children === "string" ? children : word;
  return (
    <button type="button" onClick={() => reachOut(kind, line.token)} aria-label={`${shown}: ${line.label}`} className={`${looks[look]} ${className}`}>
      {withIcon && <Icon className="size-4 shrink-0" aria-hidden />}
      {children ?? word}
    </button>
  );
}

/** Every church line as a name with a Call button and a WhatsApp button. Shows where to reach out, never the number. */
export function ReachLines({ lines, tone = "light", className = "" }: { lines: ReachLine[]; tone?: "light" | "dark"; className?: string }) {
  const look: Look = tone === "dark" ? "button-light" : "button";
  return (
    <ul className={`grid gap-3 ${className}`}>
      {lines.map((line) => (
        <li key={line.token} className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className={`min-w-28 text-base font-semibold ${tone === "dark" ? "text-on-purple" : "text-ink"}`}>{line.label}</span>
          <span className="flex flex-wrap gap-2">
            <ReachAction kind="call" line={line} look={look} />
            <ReachAction kind="whatsapp" line={line} look={look} />
          </span>
        </li>
      ))}
    </ul>
  );
}
