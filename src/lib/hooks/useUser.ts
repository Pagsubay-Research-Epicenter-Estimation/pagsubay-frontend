"use client";

import { useQuery } from "@tanstack/react-query";
import { API_BASE_URL } from "../config/api";

export type UserStatus = "Active" | "Pending" | "Suspended";

export type KYCDocument = {
  name: string;
  size: string;
  type: "image" | "pdf";
  url: string;
};

type CurrentUser = {
  id: string;
  email: string;
  role: "USER" | "ADMIN" | "SUPER_ADMIN" | string;
  jobtitle: string;
  firstName: string;
  lastName: string;
  organization: string;
};

export type ManagedUser = {
  id: string;
  firstName: string;
  lastName: string;
  role: "User" | "Admin";
  jobTitle: string;
  organization: string;
  status: UserStatus;
};

const MOCK_USER_SEED: ManagedUser[] = [
  {
    id: "user-1",
    lastName: "Dela Cruz",
    firstName: "Juan",
    role: "User",
    jobTitle: "Researcher",
    organization: "PHIVOLCS",
    status: "Active",
  },
  {
    id: "user-2",
    lastName: "Liu",
    firstName: "Jonathan",
    role: "User",
    jobTitle: "Researcher",
    organization: "PHIVOLCS",
    status: "Pending",
  },
  {
    id: "user-3",
    lastName: "Tura",
    firstName: "Ric",
    role: "Admin",
    jobTitle: "Assistant Researcher",
    organization: "Lorem Ipsum Dolor Inc.",
    status: "Suspended",
  },
];

const MOCK_FIRST_NAMES = [
  "Ana", "Carlos", "Elena", "Gabriel", "Hannah", "Isabel", "Kevin", "Laura",
  "Miguel", "Nina", "Oscar", "Patricia", "Quinn", "Rosa", "Samuel", "Teresa",
];
const MOCK_LAST_NAMES = [
  "Santos", "Reyes", "Garcia", "Mendoza", "Torres", "Flores", "Ramos", "Cruz",
  "Bautista", "Aquino", "Villanueva", "Castillo", "Navarro", "Morales", "Rivera",
];
const MOCK_ORGANIZATIONS = ["PHIVOLCS", "Lorem Ipsum Dolor Inc.", "Research Institute"];
const MOCK_JOB_TITLES = ["Researcher", "Assistant Researcher", "Data Analyst"];
const MOCK_STATUSES: UserStatus[] = ["Active", "Pending", "Suspended"];
const MOCK_ROLES: ManagedUser["role"][] = ["User", "Admin"];
const TOTAL_MOCK_USERS = 3500;

function generateMockUsers(): ManagedUser[] {
  const users: ManagedUser[] = [...MOCK_USER_SEED];

  for (let i = MOCK_USER_SEED.length + 1; i <= TOTAL_MOCK_USERS; i++) {
    users.push({
      id: `user-${i}`,
      firstName: MOCK_FIRST_NAMES[i % MOCK_FIRST_NAMES.length],
      lastName: MOCK_LAST_NAMES[i % MOCK_LAST_NAMES.length],
      role: MOCK_ROLES[i % MOCK_ROLES.length],
      jobTitle: MOCK_JOB_TITLES[i % MOCK_JOB_TITLES.length],
      organization: MOCK_ORGANIZATIONS[i % MOCK_ORGANIZATIONS.length],
      status: MOCK_STATUSES[i % MOCK_STATUSES.length],
    });
  }

  return users;
}

const MOCK_USERS = generateMockUsers();

const MOCK_KYC_DOCUMENTS: Record<string, KYCDocument[]> = {
  "user-1": [
    {
      name: "dela-cruz-id.png",
      size: "1.23 MB",
      type: "image",
      url: "#",
    },
    {
      name: "dela-cruz-proof.pdf",
      size: "0.87 MB",
      type: "pdf",
      url: "#",
    },
  ],
  "user-2": [
    {
      name: "liu-id.png",
      size: "1.05 MB",
      type: "image",
      url: "#",
    },
  ],
  "user-3": [
    {
      name: "tura-id.pdf",
      size: "2.10 MB",
      type: "pdf",
      url: "#",
    },
  ],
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

async function fetchUsers(): Promise<ManagedUser[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: "GET",
      credentials: "include",
    });

    if (response.ok) {
      const result = await response.json();
      return result.data.users;
    }
  } catch {
    // Fall back to mock data when API is unavailable
  }

  return MOCK_USERS;
}

async function fetchUserDocuments(userId: string): Promise<KYCDocument[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/kyc-documents`, {
      method: "GET",
      credentials: "include",
    });

    if (response.ok) {
      const result = await response.json();
      return result.data.documents;
    }
  } catch {
    // Fall back to mock data when API is unavailable
  }

  return MOCK_KYC_DOCUMENTS[userId] ?? [];
}

export const useUser = () => {
  return useQuery({
    queryKey: ["user"],
    queryFn: fetchUser,
    retry: false,
  });
};

export const useUsers = () => {
  return useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });
};

export const useUserDocuments = (userId: string | null) => {
  return useQuery({
    queryKey: ["user-documents", userId],
    queryFn: () => fetchUserDocuments(userId!),
    enabled: !!userId,
  });
};
