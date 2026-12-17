// @vitest-environment node
import { readStagingInfo } from "@src/shared/utils/server/staging";

const vectorTitle = "VmVyZ2Vtw6VsOiA8Yj7DpsO4w6U8L2I-ICYgInRlc3Qi";

describe("readStagingInfo", () => {
    it("gir null uten STAGING_SLOT", () => {
        expect(readStagingInfo({})).toBeNull();
        expect(readStagingInfo({ STAGING_SLOT: "false", STAGING_PR: "713" })).toBeNull();
    });

    it("gir saken som er til test", () => {
        expect(
            readStagingInfo({
                STAGING_SLOT: "true",
                STAGING_PR: "713",
                STAGING_TITLE: vectorTitle,
                STAGING_PR_URL: "https://github.com/navikt/tms-personopplysninger-frontend/pull/713",
                STAGING_BUILT_AT: "2026-12-08T10:00:00Z",
            }),
        ).toEqual({
            kind: "pr",
            number: "713",
            title: 'Vergemål: <b>æøå</b> & "test"',
            prUrl: "https://github.com/navikt/tms-personopplysninger-frontend/pull/713",
            builtAt: "2026-12-08T10:00:00Z",
        });
    });

    it("gir main når STAGING_PR er tom", () => {
        expect(readStagingInfo({ STAGING_SLOT: "true", STAGING_PR: "", STAGING_BUILT_AT: "2026-12-08T10:00:00Z" })).toEqual({
            kind: "idle",
            builtAt: "2026-12-08T10:00:00Z",
        });
    });

    it("gir main når STAGING_PR mangler", () => {
        expect(readStagingInfo({ STAGING_SLOT: "true" })).toEqual({ kind: "idle", builtAt: "" });
    });

    it("gir (ukjent tittel) når tittelen ikke lar seg dekode", () => {
        for (const STAGING_TITLE of ["", "VmVyZ2U=", "Vm Vy Z2U", "A", "VmVyZ", "_w", undefined]) {
            expect(readStagingInfo({ STAGING_SLOT: "true", STAGING_PR: "713", STAGING_TITLE })).toMatchObject({ title: "(ukjent tittel)" });
        }
    });
});
