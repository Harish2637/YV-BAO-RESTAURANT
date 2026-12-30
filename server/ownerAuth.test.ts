import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { getOwnerBootstrapCredentials, validateOwnerPassword } from "./ownerAuth";
import type { TrpcContext } from "./_core/context";

describe("owner credential configuration", () => {
  it("loads the supplied server-only owner credentials and validates the password", () => {
    const credentials = getOwnerBootstrapCredentials();

    expect(credentials.username).toBe("YVbrothers");
    expect(credentials.initialPassword).toBeTruthy();
    expect(validateOwnerPassword(credentials.initialPassword, credentials.initialPasswordHash)).toBe(true);
  });

  it("returns no owner session without throwing when the browser is logged out", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    };

    await expect(appRouter.createCaller(ctx).owner.me()).resolves.toBeNull();
  });
});
