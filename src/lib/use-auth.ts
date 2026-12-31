"use client";

import { useAuthContext } from "@/components/AuthProvider";

export type { UserProfile, AuthPromptOptions } from "@/components/AuthProvider";

export function useAuth() {
  return useAuthContext();
}
