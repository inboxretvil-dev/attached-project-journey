import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { OnboardingForm, sharedGroups } from "@/components/site/onboarding-form";
import { submitOnboarding } from "@/lib/onboarding.functions";

vi.mock("@tanstack/react-start", () => ({
  useServerFn: (serverFn: unknown) => serverFn,
}));

vi.mock("@/lib/onboarding.functions", () => ({
  submitOnboarding: vi.fn(),
}));

function renderOnboardingForm() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <OnboardingForm eyebrow="Test" title="Test form" intro="Intro" groups={sharedGroups} formType="sms" />
    </QueryClientProvider>,
  );
}

// The client's rule: a half-filled onboarding must still go through. Only the two
// fields we need to contact them stay mandatory; everything else is optional.
describe("Onboarding form submission", () => {
  const groups = sharedGroups;

  beforeEach(() => {
    vi.mocked(submitOnboarding).mockResolvedValue({ success: true });
  });

  it("marks only name and email as mandatory", () => {
    renderOnboardingForm();

    const required = groups
      .flatMap((g) => g.fields)
      .filter((f) => f.required)
      .map((f) => f.name);

    expect(required).toEqual(["full_name", "email"]);
  });

  it("leaves every other question free to leave blank", () => {
    renderOnboardingForm();

    for (const name of ["company", "phone", "website", "niches", "offer", "icp_industry", "icp_size"]) {
      const field = document.querySelector<HTMLElement>(`[name="${name}"]`);
      expect(field, name).not.toHaveAttribute("required");
    }
  });

  it("accepts a half-typed website link instead of blocking submit", () => {
    renderOnboardingForm();

    const website = document.querySelector<HTMLInputElement>('[name="website"]');
    expect(website?.type).toBe("text");
  });

  it("saves with only name and email filled in before showing success", async () => {
    renderOnboardingForm();

    fireEvent.change(screen.getByLabelText(/Your full name/i), { target: { value: "Zia" } });
    fireEvent.change(screen.getByLabelText(/^Email/i), { target: { value: "zia@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /Submit onboarding/i }));

    await waitFor(() => expect(submitOnboarding).toHaveBeenCalledWith({
      data: expect.objectContaining({
        formType: "sms",
        answers: expect.objectContaining({ full_name: "Zia", email: "zia@example.com" }),
      }),
    }));
    expect(await screen.findByText("Onboarding received")).toBeInTheDocument();
  });

  it("keeps answers visible and offers a retry when saving fails", async () => {
    vi.mocked(submitOnboarding).mockResolvedValue({ success: false });
    renderOnboardingForm();

    fireEvent.change(screen.getByLabelText(/Your full name/i), { target: { value: "Zia" } });
    fireEvent.change(screen.getByLabelText(/^Email/i), { target: { value: "zia@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /Submit onboarding/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't save your details. Please try again.");
    expect(screen.getByLabelText(/Your full name/i)).toHaveValue("Zia");
    expect(screen.queryByText("Onboarding received")).not.toBeInTheDocument();
  });
});
