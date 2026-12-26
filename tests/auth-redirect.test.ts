import { describe, expect, it } from "vitest";
import { safeNext } from "@/lib/auth-redirect";

describe("safeNext", () => {
  it("accetta solo percorsi interni", () => {
    expect(safeNext("/reimposta-password")).toBe("/reimposta-password");
    expect(safeNext(null)).toBe("/dashboard");
    expect(safeNext("//evil.com")).toBe("/dashboard");
    expect(safeNext("https://evil.com")).toBe("/dashboard");
    expect(safeNext("/x?y=1")).toBe("/dashboard");
  });
});
