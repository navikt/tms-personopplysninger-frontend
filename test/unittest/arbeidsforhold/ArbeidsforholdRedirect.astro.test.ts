import { fetchPersonalia } from "@src/features/personalia/personaliaFetch";
import ArbeidsforholdDetaljSide from "@src/pages/[locale]/arbeidsforhold/[id].astro";
import ArbeidsforholdSide from "@src/pages/[locale]/arbeidsforhold.astro";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it, vi } from "vitest";
import { testEnv } from "../utils/testConfig";

vi.mock("@src/features/personalia/personaliaFetch", () => ({ fetchPersonalia: vi.fn() }));

vi.mock("astro:env/server", async (importOriginal) => {
    const { testEnv } = await import("../utils/testConfig");
    return { ...(await importOriginal<object>()), ...testEnv };
});

describe("Gamle arbeidsforhold-ruter", () => {
    it("sender /arbeidsforhold videre til innsynet i Aa-registeret", async () => {
        const container = await AstroContainer.create();

        const response = await container.renderToResponse(ArbeidsforholdSide, {
            params: { locale: "nb" },
            request: new Request("http://localhost:4321/person/personopplysninger/nb/arbeidsforhold"),
        });

        expect(response.status).toBe(302);
        expect(response.headers.get("location")).toBe(testEnv.ARBEIDSFORHOLD_URL);
    });

    it("sender detaljsiden videre til innsynet i Aa-registeret uten å hente personopplysninger", async () => {
        const container = await AstroContainer.create();

        const response = await container.renderToResponse(ArbeidsforholdDetaljSide, {
            params: { locale: "en", id: "1" },
            request: new Request("http://localhost:4321/person/personopplysninger/en/arbeidsforhold/1"),
        });

        expect(response.status).toBe(302);
        expect(response.headers.get("location")).toBe(testEnv.ARBEIDSFORHOLD_URL);
        expect(fetchPersonalia).not.toHaveBeenCalled();
    });
});
