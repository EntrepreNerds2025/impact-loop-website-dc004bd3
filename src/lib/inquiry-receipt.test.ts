import { beforeEach, expect, it } from "vitest";
import { clearReceipt, inquiryReceipt } from "./inquiry-receipt";

beforeEach(() => {
  clearReceipt();
});
it("retains the same id for a retry but separates changed or confirmed requests", async () => {
  const request = { email: "example@example.test", message: "Example project" };
  const id = await inquiryReceipt(request);
  expect(await inquiryReceipt(request)).toEqual(id);
  expect(sessionStorage.getItem("site.inquiry.v1")).not.toContain(request.email);
  clearReceipt();
  const next = await inquiryReceipt(request);
  expect(next).not.toEqual(id);
  expect(await inquiryReceipt({ ...request, message: "Another project" })).not.toEqual(next);
});
