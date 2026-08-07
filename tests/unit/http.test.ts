import { describe, expect, it } from "vitest";

import { readJsonBody } from "../../lib/http";

describe("readJsonBody", () => {
  it("lê um corpo JSON dentro do limite", async () => {
    const request = new Request("http://localhost/api", {
      method: "POST",
      body: JSON.stringify({ title: "Ocorrência" }),
    });

    await expect(readJsonBody(request, 1_024)).resolves.toEqual({
      ok: true,
      value: { title: "Ocorrência" },
    });
  });

  it("rejeita JSON malformado", async () => {
    const request = new Request("http://localhost/api", {
      method: "POST",
      body: "{",
    });

    await expect(readJsonBody(request, 1_024)).resolves.toEqual({
      ok: false,
      reason: "invalid_json",
    });
  });

  it("interrompe o corpo quando o limite real é excedido", async () => {
    const request = new Request("http://localhost/api", {
      method: "POST",
      body: JSON.stringify({ description: "x".repeat(200) }),
    });

    await expect(readJsonBody(request, 64)).resolves.toEqual({
      ok: false,
      reason: "payload_too_large",
    });
  });
});
