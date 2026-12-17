import { loadRenderers } from "astro:container";
import { getContainerRenderer } from "@astrojs/react/container-renderer";
import MedlSide from "@src/pages/[locale]/medlemskap-i-folketrygden.astro";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it, vi } from "vitest";

vi.mock("@src/features/medlemskap-i-folketrygden/medlFetch", async () => {
    const { HttpError } = await import("@src/shared/utils/server/errors");
    return { fetchMedl: vi.fn().mockRejectedValue(new HttpError(500)) };
});

vi.mock("@src/shared/utils/server/apiClient", () => ({ loginUrlFor: vi.fn() }));

vi.mock("@navikt/nav-dekoratoren-moduler/ssr", () => ({
    fetchDecoratorHtml: vi.fn().mockResolvedValue({ DECORATOR_HEAD_ASSETS: "", DECORATOR_HEADER: "", DECORATOR_FOOTER: "", DECORATOR_SCRIPTS: "" }),
}));

describe("Medlemskap i folketrygden", () => {
    it("viser feilmeldingen i siderammen når API-et feiler", async () => {
        const container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });

        const html = await container.renderToString(MedlSide, {
            params: { locale: "nb" },
            request: new Request("http://localhost:4321/person/personopplysninger/nb/medlemskap-i-folketrygden"),
        });

        expect(html).toMatch(/<main[^>]*>.*<h2.*Oisann, noe gikk galt ved henting av data!.*<\/main>/s);
    });
});
