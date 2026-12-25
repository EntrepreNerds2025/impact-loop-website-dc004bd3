import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import HolidayCheer from "@/pages/HolidayCheer";

vi.mock("@/components/layout/StudioLayout", () => ({ default: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }));
vi.mock("@/components/shared/MediaLightbox", () => ({ default: () => null }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => {
    const query = {
      select: () => query, eq: () => query, order: () => query,
      // A deliberately low response cap exercises continuation within each screenful.
      range: async (start: number, end: number) => ({
        data: Array.from({ length: Math.max(0, Math.min(5, end - start + 1, 137 - start)) }, (_, i) => ({
          id: String(start + i), image_url: `/photo-${start + i}.jpg`, caption: "Event photo", sort_order: start + i,
        })), error: null, count: 137,
      }),
    };
    return query;
  } },
}));
afterEach(cleanup);

it("loads more photos in batches without losing any of the 137 supplied photos", async () => {
  render(<MemoryRouter><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><HolidayCheer /></QueryClientProvider></MemoryRouter>);
  await screen.findByText("Showing 18 of 137 photos");
  expect(screen.getAllByRole("button", { name: /^Open Holiday Cheer photo/ })).toHaveLength(18);
  for (const count of [36, 54, 72, 90, 108, 126, 137]) {
    fireEvent.click(screen.getByRole("button", { name: "View more photos" }));
    await screen.findByText(`Showing ${count} of 137 photos`);
    expect(screen.getAllByRole("button", { name: /^Open Holiday Cheer photo/ })).toHaveLength(count);
  }
  expect(screen.queryByRole("button", { name: "View more photos" })).not.toBeInTheDocument();
});