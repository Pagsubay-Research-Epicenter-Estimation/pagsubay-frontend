"use client";

import { useQuery } from "@tanstack/react-query";
import { API_BASE_URL } from "../config/api";

type CurrentUser = {
  id: string;
  email: string;
  role: "USER" | "ADMIN" | "SUPER_ADMIN" | string;
  jobtitle: string;
  firstName: string;
  lastName: string;
  organization: string;
};

async function fetchUser(): Promise<CurrentUser> {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Not authenticated");
  }

  const result = await response.json();
  return result.data.user;
}

export const useUser = () => {
  return useQuery({
    queryKey: ["user"],
    queryFn: fetchUser,
    retry: false,
  });
};
