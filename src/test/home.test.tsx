import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import Index from "@/pages/Index";
import { featuredStories } from "@/components/home/featuredStories";
import { blackCreekPhotos } from "@/data/blackCreekPhotos";

vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));
afterEach(cleanup);

function openHomepage() {
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Index /></MemoryRouter>);
}

describe("Impact Loop homepage", () => {
  it("shows a still until a visitor plays a film and removes the player on close", async () => {
    openHomepage();
    expect(document.querySelector("iframe")).toBeNull();
    const trigger = screen.getByRole("button", { name: /Watch Black History Month/ });
    fireEvent.click(trigger);
    const film = within(screen.getByRole("dialog"));
    expect(film.getByTitle(/Black History Month/)).toHaveAttribute(
      "src", expect.stringContaining("player.vimeo.com/video/1174716851?"),
    );
    expect(film.getByRole("link", { name: "Read case study" })).toHaveAttribute("href", "/work/black-creek-bhm");
    expect(film.getByRole("link", { name: "Media hub" })).toHaveAttribute("href", "/hub/black-creek-bhm");
    fireEvent.click(film.getByRole("button", { name: "Close" }));
    expect(document.querySelector("iframe")).toBeNull();
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("wraps the film selector both ways and keeps case links aligned with the featured projects", () => {
    openHomepage();
    expect(featuredStories).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Previous film" }));
    expect(screen.getByRole("button", { name: "Show CAFCAN" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Next film" }));
    expect(screen.getByRole("button", { name: "Show Black Creek" })).toHaveAttribute("aria-pressed", "true");
    for (const story of featuredStories) {
      fireEvent.click(screen.getByRole("button", { name: "Show " + story.name }));
      expect(screen.getByRole("button", { name: "Watch " + story.title + " by Impact Loop" })).toBeVisible();
      expect(screen.getByRole("link", { name: new RegExp("^" + story.name) })).toHaveAttribute("href", "/work/" + story.slug);
    }
  });

  it("links to the right call type and keeps the generic chooser", () => {
    openHomepage();
    expect(screen.getByRole("link", { name: /Story Capture Call/ })).toHaveAttribute("href", "/bookings?type=story-capture");
    expect(screen.getByRole("link", { name: /Impact Readiness Snapshot/ })).toHaveAttribute("href", "/bookings?type=strategy");
    expect(screen.getByRole("link", { name: "Start a project" })).toHaveAttribute("href", "/bookings");
  });

  it("pairs each Black Creek image with a descriptive caption", () => {
    const photos = import.meta.glob("../assets/hub/black-creek-bhm/photos/*.jpg");
    expect(Object.keys(photos).length).toBeGreaterThan(0);
    for (const path of Object.keys(photos)) {
      const id = path.split("/").pop()!.replace(/\.jpg$/, "");
      expect(blackCreekPhotos[id]).toBeTruthy();
      expect(blackCreekPhotos[id]).not.toMatch(/DSC\d/i);
    }
  });
});
