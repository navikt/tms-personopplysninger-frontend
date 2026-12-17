import { loadRenderers } from "astro:container";
import { getContainerRenderer } from "@astrojs/react/container-renderer";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@navikt/nav-dekoratoren-moduler/ssr", () => ({
    fetchDecoratorHtml: vi.fn().mockResolvedValue({
        DECORATOR_HEAD_ASSETS: "",
        DECORATOR_HEADER: '<div id="dekorator-header"></div>',
        DECORATOR_FOOTER: "",
        DECORATOR_SCRIPTS: "",
    }),
}));

const request = new Request("http://localhost:4321/person/personopplysninger/nb/");

const renderLayout = async (staging: Record<string, string>) => {
    vi.resetModules();
    vi.doMock("astro:env/server", async (importOriginal) => {
        const { testEnv } = await import("../utils/testConfig");
        return { ...(await importOriginal<object>()), ...testEnv, ...staging };
    });
    const { default: Layout } = await import("@src/layouts/Layout.astro");
    const container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });
    const html = await container.renderToString(Layout, { props: { title: "Test" }, slots: { default: "<p>innhold</p>" }, request });
    return html.replaceAll("<!-- -->", "");
};

describe("Layout", () => {
    beforeEach(() => {
        vi.stubEnv("BASE_URL", "/person/personopplysninger/");
        vi.stubEnv("NAIS_CLUSTER_NAME", undefined);
    });
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.doUnmock("astro:env/server");
        vi.resetModules();
    });

    it("viser ikke banner uten STAGING_SLOT", async () => {
        const html = await renderLayout({});

        expect(html).not.toContain("Staging ·");
        expect(html).not.toContain("navds-alert");
    });

    it("viser main når ingen sak er til test", async () => {
        const html = await renderLayout({ STAGING_SLOT: "true", STAGING_PR: "", STAGING_BUILT_AT: "2026-12-08T10:00:00Z" });
        const tekst = "Staging · ingen sak til test nå · viser main per 08.12 kl. 11:00";

        expect(html).toContain(tekst);
        expect(html.indexOf(tekst)).toBeGreaterThan(html.indexOf('id="dekorator-header"'));
        expect(html.indexOf(tekst)).toBeLessThan(html.indexOf('class="pagewrapper"'));
    });

    it("viser saken som er til test", async () => {
        const prUrl = "https://github.com/navikt/tms-personopplysninger-frontend/pull/713";
        const html = await renderLayout({
            STAGING_SLOT: "true",
            STAGING_PR: "713",
            STAGING_TITLE: "VmVyZ2Vtw6VsOiA8Yj7DpsO4w6U8L2I-ICYgInRlc3Qi",
            STAGING_PR_URL: prUrl,
            STAGING_BUILT_AT: "2026-12-08T10:00:00Z",
        });

        expect(html).toContain(`href="${prUrl}"`);
        expect(html).toContain("#713");
        expect(html).not.toContain("<b>æøå</b>");
    });

    it("hydrerer ikke banneret", async () => {
        const html = await renderLayout({ STAGING_SLOT: "true", STAGING_PR: "", STAGING_BUILT_AT: "2026-12-08T10:00:00Z" });

        expect(html).not.toMatch(/<astro-island[^>]*StagingBanner/);
    });
});
