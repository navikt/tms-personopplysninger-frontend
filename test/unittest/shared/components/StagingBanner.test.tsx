import StagingBanner from "@src/shared/staging-banner/StagingBanner";
import { render, screen } from "@testing-library/react";

const bannerText = (container: HTMLElement) => container.querySelector(".navds-alert__wrapper")?.textContent;

const prUrl = "https://github.com/navikt/tms-personopplysninger-frontend/pull/713";
const tittel = "Vis kontonummer i oversikten";

describe("StagingBanner", () => {
    it("viser ingenting uten info", () => {
        const { container } = render(<StagingBanner info={null} />);

        expect(container).toBeEmptyDOMElement();
    });

    it("viser saken som er til test", () => {
        const { container } = render(<StagingBanner info={{ kind: "pr", number: "713", title: tittel, prUrl, builtAt: "2026-11-25T13:02:00Z" }} />);

        expect(bannerText(container)).toBe("Staging · til test: «Vis kontonummer i oversikten» (#713) · oppdatert 25.11 kl. 14:02");
        expect(screen.getByRole("link", { name: "#713" })).toHaveAttribute("href", prUrl);
    });

    it("viser main når ingen sak er til test", () => {
        const { container } = render(<StagingBanner info={{ kind: "idle", builtAt: "2026-11-25T14:30:00Z" }} />);

        expect(bannerText(container)).toBe("Staging · ingen sak til test nå · viser main per 25.11 kl. 15:30");
        expect(screen.queryByRole("link")).toBeNull();
    });

    it("er en liten info-alert i full bredde", () => {
        const { container } = render(<StagingBanner info={{ kind: "idle", builtAt: "2026-11-25T14:30:00Z" }} />);
        const alert = container.firstElementChild;

        expect(alert).toHaveClass("navds-alert--info", "navds-alert--small", "navds-alert--full-width");
    });

    it("utelater tiden når den mangler eller er ugyldig", () => {
        for (const builtAt of ["", "garbage"]) {
            const pr = render(<StagingBanner info={{ kind: "pr", number: "713", title: tittel, prUrl, builtAt }} />);
            expect(bannerText(pr.container)).toBe("Staging · til test: «Vis kontonummer i oversikten» (#713)");

            const idle = render(<StagingBanner info={{ kind: "idle", builtAt }} />);
            expect(bannerText(idle.container)).toBe("Staging · ingen sak til test nå · viser main");
        }
    });

    it("bruker Oslo-tid over midnatt", () => {
        const { container } = render(<StagingBanner info={{ kind: "idle", builtAt: "2026-11-25T23:30:00Z" }} />);
        expect(bannerText(container)).toContain("per 26.11 kl. 00:30");

        const sommer = render(<StagingBanner info={{ kind: "idle", builtAt: "2026-07-01T22:15:00Z" }} />);
        expect(bannerText(sommer.container)).toContain("per 02.07 kl. 00:15");
    });

    it("viser 24-timersklokke selv når språkdataene bruker 12 timer", async () => {
        const RealDateTimeFormat = Intl.DateTimeFormat;
        const spy = vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function (_locales, options) {
            return new.target ? new RealDateTimeFormat("en-US", options) : RealDateTimeFormat("en-US", options);
        });
        try {
            vi.resetModules();
            const { default: Banner } = await import("@src/shared/staging-banner/StagingBanner");
            const { container } = render(<Banner info={{ kind: "idle", builtAt: "2026-11-25T13:02:00Z" }} />);
            expect(bannerText(container)).toContain("per 25.11 kl. 14:02");
        } finally {
            spy.mockRestore();
            vi.resetModules();
        }
    });

    it("bruker Oslo-tid uansett serverens tidssone", async () => {
        vi.stubEnv("TZ", "UTC");
        try {
            vi.resetModules();
            const { default: Banner } = await import("@src/shared/staging-banner/StagingBanner");
            const { container } = render(<Banner info={{ kind: "idle", builtAt: "2026-11-25T13:02:00Z" }} />);
            expect(bannerText(container)).toContain("kl. 14:02");
        } finally {
            vi.unstubAllEnvs();
            vi.resetModules();
        }
    });

    it("viser tittelen som tekst", () => {
        const { container } = render(
            <StagingBanner info={{ kind: "pr", number: "713", title: 'Vergemål: <b>æøå</b> & "test"', prUrl, builtAt: "2026-11-25T13:02:00Z" }} />,
        );

        expect(container.querySelector("b")).toBeNull();
        expect(bannerText(container)).toContain('«Vergemål: <b>æøå</b> & "test"»');
    });
});
