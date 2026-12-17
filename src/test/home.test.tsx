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

  it("changes films for a horizontal swipe and keeps the current film during a vertical scroll", () => {
    openHomepage();
    const hero = screen.getByLabelText("Featured films");
    function gesture(clientX: number, clientY: number) {
      fireEvent.touchStart(hero, { touches: [{ clientX: 200, clientY: 300 }] });
      fireEvent.touchEnd(hero, { changedTouches: [{ clientX, clientY }] });
    }
    gesture(115, 80);
    expect(screen.getByRole("button", { name: "Show Black Creek", pressed: true })).toBeVisible();
    gesture(44, 290);
    expect(screen.getByRole("button", { name: "Show EmployNext", pressed: true })).toBeVisible();
    gesture(315, 312);
    expect(screen.getByRole("button", { name: "Show Black Creek", pressed: true })).toBeVisible();
  });

  it("opens the contact form directly and preselects each service", () => {
    openHomepage();
    for (const title of ["Event production", "Storytelling video", "Program impact documentation", "Content creation"]) {
      expect(screen.getByRole("link", {name: new RegExp(title)})).toHaveAttribute("href", "/contact?service=" + encodeURIComponent(title));
    }
    expect(screen.getAllByRole("link", {name:"Contact us"})[0]).toHaveAttribute("href", "/contact");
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

describe("Homepage motion", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function simulateScreen(reduce = false, mobile = false) {
    const matchMedia = window.matchMedia;
    vi.spyOn(window, "matchMedia").mockImplementation(query => ({
      ...matchMedia(query),
      matches: query.includes("prefers-reduced-motion") ? reduce : mobile,
    }));
    vi.stubGlobal("IntersectionObserver", class {
      constructor(private notify: IntersectionObserverCallback) {}
      observe(target: Element) {
        // The canvas is further down the page, outside the initial viewport.
        this.notify([{ target, isIntersecting: target.tagName === "SECTION" } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver);
      }
      disconnect() {}
    });
    return vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  }

  it("keeps clips out of reduced motion while preserving film selection", () => {
    const play = simulateScreen(true);
    openHomepage();
    fireEvent.click(screen.getByRole("button", { name: "Next film" }));
    expect(screen.getByRole("button", { name: /Watch Youth Trades/ })).toBeVisible();
    expect(document.querySelector("video")).toBeNull();
    expect(play).not.toHaveBeenCalled();
  });

  it("uses the mobile edit and respects pause when switching projects", () => {
    const play = simulateScreen(false, true);
    openHomepage();
    expect(document.querySelector("video")).toHaveAttribute("src", featuredStories[0].mobileClip);
    expect(play).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Pause preview" }));
    fireEvent.click(screen.getByRole("button", { name: "Show CAFCAN" }));
    expect(document.querySelector("video")).not.toHaveAttribute("src");
    fireEvent.click(screen.getByRole("button", { name: "Resume preview" }));
    expect(document.querySelector("video")).toHaveAttribute("src", featuredStories[2].mobileClip);
    expect(play).toHaveBeenCalledTimes(2);
  });

  it("falls back to the still on failure and allows the next preview to play", () => {
    simulateScreen();
    openHomepage();
    fireEvent.error(document.querySelector("video")!);
    expect(document.querySelector("video")).toBeNull();
    expect(screen.getByRole("button", { name: /Watch Black History Month/ })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Next film" }));
    expect(document.querySelector("video")).toHaveAttribute("src", featuredStories[1].clip);
  });
});
