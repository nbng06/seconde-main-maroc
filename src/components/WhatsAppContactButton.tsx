"use client";

import { Lock, MessageCircle } from "lucide-react";
import { useAuth } from "@/lib/use-auth";

interface WhatsAppContactButtonProps {
  /** Destination wa.me URL (rendered in DOM only when authenticated). */
  href: string;
  /** Label shown when the user is signed in. */
  label: string;
  /** Label shown when the user is signed out. */
  lockedLabel: string;
  /** Prompt copy shown in the auth modal when signed out. */
  promptTitle?: string;
  promptDescription?: string;
  /** Styling applied when the user is signed in. */
  className?: string;
  /** Styling applied when the user is signed out. */
  lockedClassName?: string;
  iconClassName?: string;
}

/**
 * Gates WhatsApp contact links behind authentication so phone numbers and
 * direct contact channels are never exposed in the DOM to anonymous visitors.
 */
export function WhatsAppContactButton({
  href,
  label,
  lockedLabel,
  promptTitle = "Connectez-vous pour continuer",
  promptDescription = "Créez un compte gratuitement ou connectez-vous pour accéder au contact WhatsApp.",
  className = "btn-primary min-h-[44px] max-w-full flex-1 px-5 py-3.5 text-center",
  lockedClassName = "inline-flex min-h-[44px] max-w-full flex-1 items-center justify-center gap-2 rounded-full border border-[#C9C4BA] bg-[#F2F0EB] px-5 py-3.5 text-center text-xs font-medium text-[#4F4C47] transition-colors hover:border-[#111110] hover:text-[#111110]",
  iconClassName = "h-4 w-4 shrink-0",
}: WhatsAppContactButtonProps) {
  const { user, openAuthPrompt } = useAuth();

  if (!user) {
    return (
      <button
        type="button"
        onClick={() =>
          openAuthPrompt({
            title: promptTitle,
            description: promptDescription,
          })
        }
        className={lockedClassName}
      >
        <Lock className={iconClassName} strokeWidth={1.6} />
        <span>{lockedLabel}</span>
      </button>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      <MessageCircle className={iconClassName} strokeWidth={1.6} />
      <span>{label}</span>
    </a>
  );
}
