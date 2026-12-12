import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import Work from "@/pages/Work";
import ScoreExample from "@/components/standard/ScoreExample";
import { getCaseStudy } from "@/data/caseStudies";
import { getCaseStudyForChallenge } from "@/lib/booking";

vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
afterEach(cleanup);

function openLibrary(path = "/work") {
  render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Work />
    </MemoryRouter>,
  );
}

describe("Film library", () => {
  it("has a still for every project and links to five existing studies without loading players", () => {
    openLibrary();
    const films = screen.getAllByRole("article");
    expect(films).toHaveLength(15);
    for (const film of films) {
      const trigger = within(film).getByRole("button", { name: /^Watch / });
      expect(trigger.querySelector("img")?.getAttribute("src")).toBeTruthy();
    }
    const studies = screen.getAllByRole("link", { name: "Read case study" });
    expect(studies).toHaveLength(5);
    for (const link of studies) {
      const slug = link.getAttribute("href")!.replace("/work/", "");
      expect(getCaseStudy(slug)?.slug).toBe(slug);
    }
    expect(document.querySelector("iframe")).toBeNull();
  });

  it("restores the selected category from a link and lets visitors find the full library again", async () => {
    openLibrary("/work?category=Event+Recaps");
    expect(screen.getByRole("button", { name: "Event Recaps", pressed: true })).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(await screen.findByText("15 films")).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(15);
  });
});

describe("Service pillar example", () => {
  it("reproduces the published score and applies the direction weights to today's observation", () => {
    render(<ScoreExample />);
    const score = screen.getByLabelText("Service score");
    const rating = screen.getByRole("slider");
    expect(score).toHaveTextContent("80 / 100");
    fireEvent.click(screen.getByRole("button", { name: "Neutral" }));
    expect(score).toHaveTextContent("75 / 100");
    fireEvent.click(screen.getByRole("button", { name: "Setback" }));
    expect(score).toHaveTextContent("51 / 100");
    expect(rating).toBeDisabled();
    expect(rating).toHaveValue("1");
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(rating).toBeEnabled();
    expect(score).toHaveTextContent("80 / 100");
    fireEvent.change(rating, { target: { value: "1" } });
    expect(score).toHaveTextContent("51 / 100");
  });
});

describe("Booking follow-up", () => {
  it("links to the specific film or the selected service when there is no matching challenge", () => {
    expect(getCaseStudyForChallenge("We need a program captured").href).toBe("/work/employnext-youth-trades");
    expect(getCaseStudyForChallenge("Something else", "adapt-advisory").href).toBe("/adapt-ai-training");
    expect(getCaseStudyForChallenge("Something else", "story-capture").href).toBe("/work");
  });
});
