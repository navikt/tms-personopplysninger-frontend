import { loadRenderers } from "astro:container";
import { getContainerRenderer } from "@astrojs/react/container-renderer";
import InstDetaljerSide from "@src/pages/[locale]/institusjonsopphold/[id].astro";
import InstSide from "@src/pages/[locale]/institusjonsopphold/index.astro";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it, vi } from "vitest";

vi.mock("@src/features/institusjonsopphold/institusjonsoppholdFetch", async () => {
    const { HttpError } = await import("@src/shared/utils/server/errors");
    return { fetchInstitusjonsopphold: vi.fn().mockRejectedValue(new HttpError(500)) };
});

vi.mock("@src/shared/utils/server/apiClient", () => ({ loginUrlFor: vi.fn() }));

vi.mock("@navikt/nav-dekoratoren-moduler/ssr", () => ({
    fetchDecoratorHtml: vi.fn().mockResolvedValue({ DECORATOR_HEAD_ASSETS: "", DECORATOR_HEADER: "", DECORATOR_FOOTER: "", DECORATOR_SCRIPTS: "" }),
}));

describe("Institusjonsoppholdssidene", () => {
    it("viser feilmeldingen i siderammen på oversikten når API-et feiler", async () => {
        const container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });

        const html = await container.renderToString(InstSide, {
            params: { locale: "nb" },
            request: new Request("http://localhost:4321/person/personopplysninger/nb/institusjonsopphold"),
        });

        expect(html).toMatch(/<main[^>]*>.*<h2.*Oisann, noe gikk galt ved henting av data!.*<\/main>/s);
    });

    it("viser feilmeldingen i siderammen på detaljsiden når API-et feiler", async () => {
        const container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });

        const html = await container.renderToString(InstDetaljerSide, {
            params: { locale: "nb", id: "x" },
            request: new Request("http://localhost:4321/person/personopplysninger/nb/institusjonsopphold/x"),
        });

        expect(html).toMatch(/<main[^>]*>.*<h2.*Oisann, noe gikk galt ved henting av data!.*<\/main>/s);
    });
});
