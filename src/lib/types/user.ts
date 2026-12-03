export type UserStatus = "Active" | "Pending" | "Suspended";
export type ManagedUserRole = "User" | "Admin";
export type AccountStatus = "Active" | "Suspended";

export type KYCDocument = {
  name: string;
  size: string;
  type: "image" | "pdf";
  url: string;
};

export type ManagedUser = {
  id: string;
  firstName: string;
  lastName: string;
  role: ManagedUserRole;
  jobTitle: string;
  organization: string;
  status: UserStatus;
};

export type UpdateManagedUserPayload = {
  userId: string;
  role: ManagedUserRole;
  status: AccountStatus;
};
