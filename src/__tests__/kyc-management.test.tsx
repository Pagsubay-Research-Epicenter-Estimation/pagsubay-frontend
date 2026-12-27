import { renderToStaticMarkup } from "react-dom/server";
import KycPage from "@/app/super-admin/kyc-management/page";
import { emptyKycFilters, filterApplications, kycFilterControls } from "@/components/features/KYCFilters";
import KYCDocuments from "@/components/features/KYCDocuments";
import { usePendingVerifications } from "@/lib/queries/kyc-queries";
import { applicationDocuments, pendingApplications } from "@/lib/services/kyc-fixtures";

jest.mock("@/lib/queries/kyc-queries", () => ({ usePendingVerifications: jest.fn() }));

function page(state: Record<string, unknown>) {
  (usePendingVerifications as jest.Mock).mockReturnValue({ refetch: jest.fn(), ...state });
  return renderToStaticMarkup(<KycPage />);
}

describe("pending applications", () => {
  it("distinguishes loading, empty and failed requests", () => {
    const loading = page({ isPending: true, isFetching: true });
    expect(loading).toContain("Loading applications");
    expect(loading).not.toContain("No applications to review");
    expect(page({ data: [] })).toContain("No applications to review");
    const error = page({ isError: true });
    expect(error).toContain("Try again");
    expect(error).not.toContain("No applications to review");
  });

  it("renders the first 25 applications with review buttons and filters", () => {
    const html = page({ data: pendingApplications() });
    expect(html).toContain("1–25 of 30");
    expect(html.match(/data-kyc-review/g)).toHaveLength(25);
    expect(html).toContain("Applied filters");
    expect(html).toContain("Invite new user");
    expect(html).not.toContain("Sample data");
  });

  it("combines search, independent filters and name ordering without sorting the cache", () => {
    const rows = pendingApplications();
    const before = [...rows];
    const filters = {
      ...emptyKycFilters, jobTitle: ["Researcher"], organization: ["Example Research Office"],
      firstName: "Ascending" as const,
    };
    const result = filterApplications(rows, " REYES@EXAMPLE.TEST ", filters);
    expect(result.map((r) => r.firstName)).toEqual(["Carlo", "Mina"]);
    expect(rows).toEqual(before);
    const update = jest.fn();
    const { applied } = kycFilterControls(rows, filters, update);
    expect(applied).toHaveLength(3);
    applied.find((chip) => chip.label.startsWith("Job title"))!.onRemove();
    expect(update).toHaveBeenCalledWith({ ...filters, jobTitle: [] });
    const missing = { ...rows[0], jobTitle: null, organization: null };
    expect(filterApplications([missing], "mina reyes", emptyKycFilters)).toEqual([missing]);
  });
});

describe("KYC documents", () => {
  function documents(selected: number, error = false) {
    return renderToStaticMarkup(
      <KYCDocuments
        files={applicationDocuments("fixture-0-0")}
        selected={selected}
        loading={false}
        error={error}
        onSelect={jest.fn()}
        onRefresh={jest.fn()}
      />,
    );
  }

  it("offers both actions on every file and previews only the selection", () => {
    const html = documents(0);
    expect(html).toContain('alt="Preview of credential.png"');
    expect(html).not.toContain("<iframe");
    for (const file of ["credential.png", "employment-letter.pdf"]) {
      expect(html).toContain(`Open ${file} in a new tab`);
      expect(html).toContain(`Download ${file}`);
    }
    expect(documents(1)).toContain('title="Preview of employment-letter.pdf"');
  });

  it("shows retry instead of rendering documents after a failed request", () => {
    const html = documents(0, true);
    expect(html).toContain("Try again");
    expect(html).not.toContain("credential.png");
  });
});
