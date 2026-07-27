"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { api } from "@/lib/axios";
import { authService } from "@/services/auth";
import { rolesService } from "@/services/roles";

export function useMeQuery(enabled = true) {
  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => authService.me(),
    enabled,
  });
}

export function useRolesQuery() {
  return useQuery({
    queryKey: ["roles"],
    queryFn: () => rolesService.list(),
  });
}

export function useHealthQuery() {
  return useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const { data } = await api.get("/api/health/");
      return data;
    },
  });
}

export function useLoginMutation() {
  return useMutation({
    mutationFn: authService.login,
  });
}
