export type Role = "USER" | "ADMIN" | "SUPER_ADMIN";

export type CurrentUser = {
  id: string;
  email: string;
  role: Role;
  firstName: string;
  lastName: string;
  // Profile fields are not yet persisted by the backend.
  jobtitle?: string;
  organization?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
  rememberMe?: boolean;
};

export type ValidateSignupResponse = {
  message: string;
  data: {
    valid: boolean;
    email: string;
  };
};

export type VerificationDocument = {
  bucket: string;
  objectKey: string;
  originalName: string;
  mimeType: string;
};

export type CompleteSignupPayload = {
  token: string;
  firstName: string;
  lastName: string;
  password: string;
  jobTitle: string;
  organization: string;
  documents: VerificationDocument[];
};

export type LoginResponse = {
  message: string;
  data: {
    user: CurrentUser;
  };
};

export type RequestSignUpPayload = {
  email: string;
  role: "USER" | "ADMIN";
};

export type RegistrationPayload = Omit<CompleteSignupPayload, "documents"> & {
  files: File[];
};
