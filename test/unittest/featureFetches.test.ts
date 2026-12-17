// @vitest-environment node
import { fetchSporingslogg } from "@src/features/digital-samhandling-offentlig-privat/sporingsloggFetch";
import { fetchInstitusjonsopphold } from "@src/features/institusjonsopphold/institusjonsoppholdFetch";
import { fetchKontaktinformasjon } from "@src/features/kontaktinfo/kontaktinformasjonFetch";
import { fetchMedl } from "@src/features/medlemskap-i-folketrygden/medlFetch";
import { fetchPersonalia } from "@src/features/personalia/personaliaFetch";
import { HttpError, UnauthorizedError } from "@src/shared/utils/server/errors";
import { getOboToken } from "@src/shared/utils/server/oboToken";

vi.mock("astro:env/server", () => ({ PERSONOPPLYSNINGER_API_URL: "http://api.test/tms-personopplysninger-api" }));
vi.mock("@src/shared/utils/server/oboToken", () => ({ getOboToken: vi.fn() }));

const astro = { locals: { token: "idporten-token" } as App.Locals };

const svar = (status: number, body: string) => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(body, { status }));
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
};

describe.each([
    { navn: "fetchPersonalia", hent: fetchPersonalia, path: "/personalia" },
    { navn: "fetchKontaktinformasjon", hent: fetchKontaktinformasjon, path: "/kontaktinformasjon" },
    { navn: "fetchInstitusjonsopphold", hent: fetchInstitusjonsopphold, path: "/institusjonsopphold" },
    { navn: "fetchSporingslogg", hent: fetchSporingslogg, path: "/sporingslogg" },
    { navn: "fetchMedl", hent: fetchMedl, path: "/medl" },
])("$navn", ({ hent, path }) => {
    beforeEach(() => {
        vi.stubEnv("NAIS_CLUSTER_NAME", "prod-gcp");
        vi.mocked(getOboToken).mockReset();
        vi.mocked(getOboToken).mockResolvedValue("obo-token");
    });

    afterEach(() => {
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it("veksler brukerens token og henter JSON fra API-et med tidsfrist", async () => {
        const fetchMock = svar(200, JSON.stringify({ data: [] }));
        const timeout = vi.spyOn(AbortSignal, "timeout");

        await expect(hent(astro)).resolves.toEqual({ data: [] });

        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toBe(`http://api.test/tms-personopplysninger-api${path}`);
        expect(new Headers(init?.headers).get("Authorization")).toBe("Bearer obo-token");
        expect(getOboToken).toHaveBeenCalledWith("idporten-token", "prod-gcp:min-side:tms-personopplysninger-api");
        expect(timeout).toHaveBeenCalledWith(5000);
        expect(init?.signal).toBe(timeout.mock.results[0].value);
    });

    it.each([401, 403])("kaster UnauthorizedError ved %i", async (status) => {
        svar(status, "");

        await expect(hent(astro)).rejects.toBeInstanceOf(UnauthorizedError);
    });

    it.each([400, 404, 500])("kaster HttpError ved %i", async (status) => {
        svar(status, "fnr 12345678910 finnes ikke");

        await expect(hent(astro)).rejects.toEqual(expect.objectContaining({ constructor: HttpError, message: `API-et svarte med status ${status}` }));
    });

    it("kaster feilen videre uten å kalle API-et når tokenvekslingen feiler", async () => {
        const fetchMock = svar(200, "{}");
        vi.mocked(getOboToken).mockRejectedValue(new Error("OBO-veksling feilet"));

        await expect(hent(astro)).rejects.toThrow("OBO-veksling feilet");
        expect(fetchMock).not.toHaveBeenCalled();
    });
});
