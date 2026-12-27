import type { KycApplicant, KycDocument } from "@/lib/types/kyc";

// Development only. A full page reload resets the queue.
const firstNames = ["Mina", "Paolo", "Joy", "Carlo", "Iris", "Luis"];
const lastNames = ["Reyes", "Mendoza", "Santos", "Garcia", "Cruz"];
const jobs = ["Researcher", "Geologist", "Data analyst"];
const offices = ["Example Research Office", "Demo University", "Test City Planning Office"];

let pending = lastNames.flatMap((lastName, index) =>
  firstNames.map((firstName, i): KycApplicant => ({
    verificationId: `fixture-${index}-${i}`,
    firstName,
    lastName,
    email: `${firstName}.${lastName}@example.test`.toLowerCase(),
    jobTitle: jobs[i % jobs.length],
    organization: offices[(index + i) % offices.length],
  })),
);

export function pendingApplications() {
  return pending;
}

export function applicationDocuments(verificationId: string): KycDocument[] {
  const photo = verificationId.endsWith("-0")
    ? { name: "credential.png", mimeType: "image/png", size: 32406 }
    : { name: "credential.jpg", mimeType: "image/jpeg", size: 28022 };
  return [
    photo,
    { name: "employment-letter.pdf", mimeType: "application/pdf", size: 790 },
  ].map((file) => ({ ...file, url: `/kyc-fixtures/${file.name}` }));
}

export function finishReview(verificationId: string) {
  if (!pending.some((row) => row.verificationId === verificationId)) {
    throw new Error("This application has already been reviewed.");
  }
  pending = pending.filter((row) => row.verificationId !== verificationId);
}
