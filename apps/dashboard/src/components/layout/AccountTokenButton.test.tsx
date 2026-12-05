import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AccountTokenButton } from "./AccountTokenButton";

describe("AccountTokenButton", () => {
  it("fetches and copies the signed-in user's daemon token", async () => {
    const daemonToken = "unique-daemon-token";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: daemonToken }),
    });
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("fetch", fetchMock);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<AccountTokenButton authToken="account-auth-token" />);
    fireEvent.click(screen.getByRole("button", { name: "Copy unique daemon token" }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(daemonToken);
    });
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("/api/auth/daemon-token"), {
      headers: { Authorization: "Bearer account-auth-token" },
    });
    expect(screen.getByText("Copied")).toBeInTheDocument();
  });
});
