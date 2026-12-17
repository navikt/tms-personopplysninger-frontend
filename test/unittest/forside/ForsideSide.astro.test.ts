import { loadRenderers } from "astro:container";
import { getContainerRenderer } from "@astrojs/react/container-renderer";
import { fetchDecoratorHtml } from "@navikt/nav-dekoratoren-moduler/ssr";
import Arbeidsforhold from "@src/features/arbeidsforhold/Arbeidsforhold.astro";
import type { KontaktInfo } from "@src/features/kontaktinfo/kontaktInfo";
import { fetchKontaktinformasjon } from "@src/features/kontaktinfo/kontaktinformasjonFetch";
import Lenker from "@src/features/lenker/Lenker.astro";
import { fetchPersonalia } from "@src/features/personalia/personaliaFetch";
import kontaktInfo from "@src/mocks/fixtures/kontakt-info.json";
import personInfoFixture from "@src/mocks/fixtures/person-info.json";
import Forside from "@src/pages/[locale]/index.astro";
import type { Personalia, UtenlandskBankkonto } from "@src/shared/types/personalia";
import type { PersonInfo } from "@src/shared/types/personInfo";
import { HttpError, UnauthorizedError } from "@src/shared/utils/server/errors";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { testEnv, testKlientConfig } from "../utils/testConfig";

vi.mock("@src/features/personalia/personaliaFetch", () => ({ fetchPersonalia: vi.fn() }));
vi.mock("@src/features/kontaktinfo/kontaktinformasjonFetch", () => ({ fetchKontaktinformasjon: vi.fn() }));

vi.mock("@src/shared/utils/server/apiClient", () => ({
    loginUrlFor: vi.fn().mockReturnValue("/person/personopplysninger/oauth2/login?redirect=/person/personopplysninger/nb/"),
}));

vi.mock("astro:env/server", async (importOriginal) => {
    const { testEnv } = await import("../utils/testConfig");
    return { ...(await importOriginal<object>()), ...testEnv };
});

vi.mock("@navikt/nav-dekoratoren-moduler/ssr", () => ({
    fetchDecoratorHtml: vi.fn().mockResolvedValue({ DECORATOR_HEAD_ASSETS: "", DECORATOR_HEADER: "", DECORATOR_FOOTER: "", DECORATOR_SCRIPTS: "" }),
}));

const personInfo = personInfoFixture as unknown as PersonInfo;
const feil = new HttpError(500);
const request = new Request("http://localhost:4321/person/personopplysninger/nb/");

const svarMed =
    <T>(verdi: T | Error) =>
    () =>
        verdi instanceof Error ? Promise.reject(verdi) : Promise.resolve(verdi);

const mockApi = (personalia: object | Error, kontaktinformasjon: Partial<KontaktInfo> | Error = kontaktInfo) => {
    vi.mocked(fetchPersonalia).mockImplementation(svarMed(personalia as PersonInfo | Error));
    vi.mocked(fetchKontaktinformasjon).mockImplementation(svarMed(kontaktinformasjon as KontaktInfo | Error));
};

const utenTelefon = { ...personInfo, personalia: { ...personInfo.personalia, tlfnr: {} } };

const utenlandskBank: UtenlandskBankkonto = {
    adresse1: "Storgatan 1",
    adresse2: "",
    adresse3: "",
    bankkode: "ESSESESS",
    banknavn: "Svenska Bank",
    iban: "SE4550000000058398257466",
    kontonummer: "",
    land: "Sverige",
    swiftkode: "SWEDSESS",
    valuta: "SEK",
};

const medPersonalia = (endring: Partial<Personalia>): PersonInfo => ({
    ...personInfo,
    personalia: { kontoregisterStatus: "SUCCESS", ...personInfo.personalia, utenlandskbank: utenlandskBank, ...endring },
});

const utbetalingBoks = (html: string) => html.slice(html.indexOf('id="utbetaling"'), html.indexOf('id="ditt-nav-kontor"')).replaceAll("<!-- -->", "");

const arbeidsforholdBoks = (html: string) =>
    html.slice(html.indexOf('id="arbeidsforhold"'), html.indexOf('id="flere-opplysninger"')).replaceAll("<!-- -->", "");

const kontaktBoks = (html: string) => html.slice(html.indexOf('id="kontaktinformasjon"'), html.indexOf('id="utbetaling"'));

const oyProps = (html: string, navn: string) =>
    JSON.parse(
        (html.match(new RegExp(`<astro-island[^>]*/${navn}[^>]*\\sprops="([^"]*)"`))?.[1] ?? "")
            .replaceAll("&quot;", '"')
            .replaceAll("&lt;", "<")
            .replaceAll("&gt;", ">")
            .replaceAll("&#39;", "'")
            .replaceAll("&amp;", "&"),
    );

const render = async () => {
    const container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });
    return container.renderToString(Forside, { params: { locale: "nb" }, request });
};

describe("Forsiden", () => {
    beforeEach(() => {
        vi.stubEnv("BASE_URL", "/person/personopplysninger/");
        vi.stubEnv("NAIS_CLUSTER_NAME", undefined);
    });
    afterEach(() => vi.unstubAllEnvs());

    it("viser hilsen med navn og personalia fra serveren", async () => {
        mockApi(personInfo);

        const html = await render();

        expect(html).toContain("Hei Vinayagum-mask Amizic!");
        expect(html).toContain("VINAYAGUM-MASK");
        expect(html).toContain("101080 00398");
        expect(html).toMatch(/id="personalia"/);
    });

    it("gir veilederbildet tom alt-tekst og åpner personvernlenken i ny fane", async () => {
        mockApi(personInfo);

        const html = await render();

        expect(html).toMatch(/<img[^>]*class="[^"]*"[^>]*alt=""|<img[^>]*alt=""[^>]*class="[^"]*"/);
        expect(html).toMatch(/<a[^>]*href="\/personvern"[^>]*target="_blank"|<a[^>]*target="_blank"[^>]*href="\/personvern"/);
    });

    it("viser feilmeldingen i personalia-boksen og resten av siden når /personalia feiler", async () => {
        mockApi(feil);

        const html = await render();

        expect(html).toContain("Hei!");
        expect(html).toMatch(/id="personalia".*Oisann, noe gikk galt ved henting av data!/s);
        expect(html).toMatch(/id="flere-opplysninger"/);
    });

    it("tegner lenkeikonene som bakgrunn på en sirkel, ikke som img", async () => {
        mockApi(personInfo);

        const html = await render();
        const lenker = html.slice(html.indexOf('id="flere-opplysninger"'));

        expect(lenker.match(/<div[^>]*class="[^"]*_circle_[^"]*"[^>]*style="[^"]*background-image:url\([^)]+\)/g)).toHaveLength(12);
        expect(lenker).not.toContain("<img");
    });

    it("sender til innlogging når API-et svarer 401", async () => {
        mockApi(new UnauthorizedError(401));
        const container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });

        const response = await container.renderToResponse(Forside, { params: { locale: "nb" }, request });

        expect(response.status).toBe(302);
        expect(response.headers.get("location")).toContain("/oauth2/login");
    });

    it("viser kontaktinformasjon fra registeret", async () => {
        mockApi(personInfo, kontaktInfo);

        const boks = kontaktBoks(await render());

        expect(boks).toContain("12131415");
        expect(boks).toContain("test@test.com");
        expect(boks).toContain("Du mottar post og informasjon fra det offentlige elektronisk.");
        expect(boks).toContain("https://minprofil.kontaktregisteret.no");
        expect(boks).toMatch(/<div class="_telefonnummer_\w+"><dl/);
    });

    it("viser registeret etter telefonlisten når det finnes et nummer", async () => {
        mockApi(personInfo, kontaktInfo);

        const boks = kontaktBoks(await render());

        expect(boks.indexOf("Telefonnummer registrert hos Nav")).toBeLessThan(boks.indexOf("Opplysninger fra Kontakt - og reservasjonsregisteret"));
    });

    it("viser registeret først når det ikke finnes et nummer", async () => {
        mockApi(utenTelefon);

        const boks = kontaktBoks(await render());

        expect(boks).not.toContain("Opplysninger fra Kontakt - og reservasjonsregisteret");
        expect(boks.indexOf("12131415")).toBeLessThan(boks.indexOf("<astro-island"));
    });

    it("sender bare telefonnumrene til telefonøya", async () => {
        mockApi(personInfo, kontaktInfo);

        const html = await render();
        const oy = html.slice(html.indexOf("<astro-island"), html.indexOf("</astro-island>"));

        expect(oy).toContain("40853158");
        expect(oy).not.toContain("10108000398");
        expect(oy).not.toContain("12345678911");
        expect(oy).not.toContain("test@test.com");
    });

    it("sender telefonøya med overskrift på forsiden", async () => {
        mockApi(personInfo, kontaktInfo);

        const props = oyProps(await render(), "TelefonnummerIsland");

        expect(Object.keys(props).sort()).toEqual(["apiUrl", "appUrl", "language", "loginUrl", "medOverskrift", "slot", "tlfnr"]);
        expect(props.medOverskrift).toEqual([0, true]);
        expect(props.language).toEqual([0, "nb"]);
        expect(props.apiUrl).toEqual([0, testKlientConfig.apiUrl]);
        expect(props.appUrl).toEqual([0, testKlientConfig.appUrl]);
        expect(props.loginUrl).toEqual([0, testKlientConfig.loginUrl]);
    });

    it("sender bare språk og URL-ene adresseøya bruker", async () => {
        mockApi(personInfo, kontaktInfo);

        const props = oyProps(await render(), "AndreAdresserIsland");

        expect(Object.keys(props).sort()).toEqual(["adresser", "apiUrl", "appUrl", "language", "loginUrl", "slot"]);
        expect(props.language).toEqual([0, "nb"]);
        expect(props.apiUrl).toEqual([0, testKlientConfig.apiUrl]);
        expect(props.appUrl).toEqual([0, testKlientConfig.appUrl]);
        expect(props.loginUrl).toEqual([0, testKlientConfig.loginUrl]);
    });

    it("sender bare språk og publikumsmottak til Nav-kontoret-øya", async () => {
        mockApi(personInfo, kontaktInfo);

        const html = await render();
        const mottak = oyProps(html, "DittNavKontorIsland");

        expect(Object.keys(mottak).sort()).toEqual(["language", "publikumsmottak", "slot"]);
        expect(mottak.language).toEqual([0, "nb"]);
    });

    it("viser feilen fra registeret bare i kontaktinformasjon-boksen", async () => {
        mockApi(personInfo, new HttpError(500));

        const html = await render();

        expect(kontaktBoks(html)).toContain("Oisann, noe gikk galt ved henting av data!");
        expect(html).toContain("Hei Vinayagum-mask Amizic!");
        expect(html.slice(0, html.indexOf('id="kontaktinformasjon"'))).not.toContain("Oisann");
    });
    it("viser adressene fra Folkeregisteret og øvrige adresser i en øy", async () => {
        mockApi(personInfo, kontaktInfo);

        const html = await render();
        const boks = html.slice(html.indexOf('id="adresser"'), html.indexOf('id="utbetaling"')).replaceAll("<!-- -->", "");
        const oy = html.slice(
            html.lastIndexOf("<astro-island", html.indexOf("Øvrige registrerte adresser")),
            html.indexOf("</astro-island>", html.indexOf("Øvrige registrerte adresser")),
        );

        expect(boks).toContain("Adresser som er registert i Folkeregisteret");
        expect(boks).toContain("JØRGENSENVEIEN 14 B");
        expect(boks).toContain("<details");
        expect(oy).toContain("Øvrige registrerte adresser");
        expect(oy).toContain("Postboks 10 Sørstrand");
    });

    it("sender bare de øvrige adressene til adresseøya", async () => {
        mockApi(personInfo, kontaktInfo);

        const html = await render();
        const start = html.lastIndexOf("<astro-island", html.indexOf("Øvrige registrerte adresser"));
        const oy = html.slice(start, html.indexOf("</astro-island>", start));
        const props = oy.slice(0, oy.indexOf(">"));

        expect(props).toContain("Sørstrand");
        expect(props).not.toContain("10108000398");
        expect(props).not.toContain("12345678911");
        expect(props).not.toContain("JØRGENSENVEIEN");
        expect(props).not.toContain("test@test.com");
    });

    it("viser ingen adresseøy når det ikke finnes øvrige adresser", async () => {
        const utenPdl = { ...personInfo, adresser: { ...personInfo.adresser, kontaktadresser: [] } };
        mockApi(utenPdl);

        const html = await render();

        expect(html).toContain('id="adresser"');
        expect(html).not.toContain("Øvrige registrerte adresser");
    });

    it("viser Ditt Nav-kontor med fanene i en øy", async () => {
        mockApi(personInfo, kontaktInfo);

        const html = await render();
        const boks = html.slice(html.indexOf('id="ditt-nav-kontor"')).replaceAll("<!-- -->", "");

        expect(boks).toContain("Ditt kontor er ");
        expect(boks).toContain("Nav Halden-Aremark");
        expect(boks).toContain('role="tablist"');
        expect(boks).toContain('href="/person/kontakt-oss/nb/"');
        expect(boks).toContain("Kilde: Nav");
    });

    it("sender bare publikumsmottakene til Nav-kontoret-øya", async () => {
        mockApi(personInfo, kontaktInfo);

        const html = await render();
        const start = html.lastIndexOf("<astro-island", html.indexOf('role="tablist"'));
        const props = html.slice(start, html.indexOf(">", start));

        expect(props).toContain("Aremarkveien");
        expect(props).not.toContain("10108000398");
        expect(props).not.toContain("12345678911");
        expect(props).not.toContain("AMIZIC");
        expect(props).not.toContain("55553333");
    });

    it("viser ikke Ditt Nav-kontor uten publikumsmottak", async () => {
        const utenMottak = { ...personInfo, enhetKontaktInformasjon: { ...personInfo.enhetKontaktInformasjon, brukerkontakt: {} } };
        mockApi(utenMottak);

        const html = await render();

        expect(html).not.toContain('id="ditt-nav-kontor"');
    });

    it("viser lenke til innsynet i Aa-registeret i arbeidsforhold-boksen", async () => {
        mockApi(personInfo);

        const html = await render();
        const boks = arbeidsforholdBoks(html);

        expect(boks).toMatch(/<h2[^>]*>Arbeidsforhold<\/h2>/);
        expect(boks).toContain("I Aa-registeret kan du se hvilke opplysninger arbeidsgiverne dine har rapportert om arbeidsforholdene dine.");
        expect(boks).toMatch(
            new RegExp(`<p[^>]*>\\s*<a[^>]*href="${testEnv.ARBEIDSFORHOLD_URL}"[^>]*>.*Se dine arbeidsforhold i Aa-registeret</a>\\s*</p>`, "s"),
        );
        expect(boks).not.toContain("<astro-island");
        expect(boks).not.toContain("Oversikten viser alle arbeidsforhold rapportert etter 01.01.2015.");
        expect(html).not.toContain("ArbeidsforholdIsland");
        expect(html).not.toContain("10108000398");
    });

    it("viser arbeidsforhold-boksen på nynorsk og engelsk", async () => {
        const container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });

        const nn = await container.renderToString(Arbeidsforhold, { props: { language: "nn" }, request });
        const en = await container.renderToString(Arbeidsforhold, { props: { language: "en" }, request });

        expect(nn).toContain("I Aa-registeret kan du sjå kva opplysningar arbeidsgivarane dine har rapportert om arbeidsforholda dine.");
        expect(nn).toContain("Sjå arbeidsforholda dine i Aa-registeret");
        expect(en).toMatch(/<h2[^>]*>Employment relationships<\/h2>/);
        expect(en).toContain(
            "In the State Register of Employers and Employees, you can see the information your employers have reported about your employment relationships.",
        );
        expect(en).toContain("See your employment relationships in the register");
    });

    it("viser arbeidsforhold øverst under Flere opplysninger om deg", async () => {
        const container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });

        const nb = await container.renderToString(Lenker, { props: { language: "nb" }, request });
        const nn = await container.renderToString(Lenker, { props: { language: "nn" }, request });
        const en = await container.renderToString(Lenker, { props: { language: "en" }, request });
        const forsteLenke = nb.match(/<a[^>]*href="([^"]*)"/g)?.find((a) => !a.includes("#flere-opplysninger"));

        expect(forsteLenke).toContain(`href="${testEnv.ARBEIDSFORHOLD_URL}"`);
        expect(nb).toMatch(
            new RegExp(`href="${testEnv.ARBEIDSFORHOLD_URL}".*Arbeidsforhold.*Se dine arbeidsforhold i Aa-registeret.*Dokumentarkiv`, "s"),
        );
        expect(nn).toContain("Sjå arbeidsforholda dine i Aa-registeret");
        expect(en).toContain("Employment relationships");
        expect(en).toContain("See your employment relationships in the register");
    });

    it("viser arbeidsforhold-boksen også når /personalia feiler", async () => {
        mockApi(feil);

        const html = await render();

        expect(html).toContain('id="arbeidsforhold"');
    });

    it("viser kontonummeret formatert når det finnes", async () => {
        mockApi(medPersonalia({ kontonr: "12345678911", utenlandskbank: undefined }));

        const boks = utbetalingBoks(await render());

        expect(boks).toContain("1234 56 78911");
        expect(boks).not.toContain("Vi har ikke registrert kontonummer på deg.");
        expect(boks).not.toContain("Bankkode");
        expect(boks.match(/<dl/g)).toHaveLength(1);
    });

    it("viser utenlandsk bank med kontonummer og bankopplysninger når kontonummer finnes", async () => {
        mockApi(medPersonalia({ kontonr: undefined, utenlandskbank: { ...utenlandskBank, kontonummer: "5839825" } }));

        const boks = utbetalingBoks(await render());

        expect(boks).toContain("Svenska Bank");
        expect(boks).toContain("Storgatan 1");
        expect(boks).toContain("Sverige");
        expect(boks).toContain("Kontonummer / IBAN");
        expect(boks).toContain("5839825");
        expect(boks).not.toContain("SE45 5000");
        expect(boks.match(/<dl/g)).toHaveLength(1);
        expect(boks).toContain("ESSESESS");
        expect(boks).toContain("SEK");
        expect(boks).toContain("SWEDSESS");
        expect(boks).not.toContain("Vi har ikke registrert kontonummer på deg.");
    });

    it("viser IBAN formatert når den utenlandske banken ikke har kontonummer", async () => {
        mockApi(medPersonalia({ kontonr: undefined }));

        const boks = utbetalingBoks(await render());

        expect(boks).toContain("SE45 5000 0000 0583 9825 7466");
        expect(boks).not.toContain("Kontonummer / IBAN");
        expect(boks).toContain("ESSESESS");
    });

    it("viser verken kontonummer eller IBAN når den utenlandske banken mangler begge", async () => {
        mockApi(medPersonalia({ kontonr: undefined, utenlandskbank: { ...utenlandskBank, iban: "" } }));

        const boks = utbetalingBoks(await render());

        expect(boks).toContain("Svenska Bank");
        expect(boks).not.toContain("Kontonummer / IBAN");
        expect(boks).not.toContain("IBAN");
        expect(boks).toContain("ESSESESS");
    });

    it("utelater banknavn og land når de mangler hos den utenlandske banken", async () => {
        mockApi(medPersonalia({ kontonr: undefined, utenlandskbank: { ...utenlandskBank, banknavn: "", land: "" } }));

        const boks = utbetalingBoks(await render());

        expect(boks).toContain("Storgatan 1");
        expect(boks).not.toContain("Svenska Bank");
        expect(boks).not.toContain("Sverige");
        expect(boks).not.toMatch(/<p[^>]*><\/p>/);
    });

    it("viser både norsk kontonummer og utenlandsk bank når begge finnes", async () => {
        mockApi(medPersonalia({ kontonr: "12345678911" }));

        const boks = utbetalingBoks(await render());

        expect(boks).toContain("1234 56 78911");
        expect(boks).toContain("Svenska Bank");
    });

    it("forteller at kontonummer mangler når verken norsk kontonummer eller utenlandsk bank finnes", async () => {
        mockApi(medPersonalia({ kontonr: undefined, utenlandskbank: undefined }));

        const boks = utbetalingBoks(await render());

        expect(boks).toContain("Vi har ikke registrert kontonummer på deg.");
        expect(boks).toContain("Du kan registrere kontonummer ved å trykke på «Legg til»");
        expect(boks).not.toContain("Bankkode");
        expect(boks).not.toContain("1234 56 78911");
        expect(boks).not.toContain("<dl");
    });

    it("viser reservasjonsteksten når brukeren har reservert seg", async () => {
        mockApi(personInfo, { ...kontaktInfo, reservert: true });

        const boks = kontaktBoks(await render());

        expect(boks).toContain("Du mottar viktige brev fra det offentlige kun på papir.");
        expect(boks).not.toContain("Du mottar post og informasjon fra det offentlige elektronisk.");
        expect(boks).toContain("12131415");
    });

    it("viser at ingenting er registrert, med reservasjonsteksten og lenke for å legge til, uten mobil og epost", async () => {
        mockApi(personInfo, { spraak: "Norsk", reservert: true });

        const boks = kontaktBoks(await render());

        expect(boks).toContain("Ingen opplysninger registrert");
        expect(boks).toContain("Du mottar viktige brev fra det offentlige kun på papir.");
        expect(boks).toContain("Gå til Kontakt- og reservasjonsregisteret");
        expect(boks).not.toContain("Språk/målform");
        expect(boks).not.toContain("Vil du endre informasjonen");
    });

    it("viser dataene når bare mobilnummeret finnes", async () => {
        mockApi(personInfo, { mobiltelefonnummer: "12131415" });

        const boks = kontaktBoks(await render());

        expect(boks).toContain("12131415");
        expect(boks).not.toContain("Ingen opplysninger registrert");
        expect(boks).not.toContain("E-post");
        expect(boks).not.toContain("Språk/målform");
        expect(boks).toContain("Vil du endre informasjonen");
    });

    it("viser dataene når bare e-postadressen finnes", async () => {
        mockApi(personInfo, { epostadresse: "test@test.com", spraak: "Norsk" });

        const boks = kontaktBoks(await render());

        expect(boks).toContain("test@test.com");
        expect(boks).toContain("Norsk");
        expect(boks).not.toContain("Ingen opplysninger registrert");
        expect(boks).not.toContain("Telefon</");
    });

    it("utelater språk når det mangler i registeret", async () => {
        mockApi(personInfo, { mobiltelefonnummer: "12131415", epostadresse: "test@test.com" });

        const boks = kontaktBoks(await render());

        expect(boks).toContain("test@test.com");
        expect(boks).not.toContain("Språk/målform");
    });

    it("viser feilmelding bare i kontaktinformasjon-boksen når registeret svarer 401", async () => {
        mockApi(personInfo, new UnauthorizedError(401));

        const html = await render();

        expect(kontaktBoks(html)).toContain("Oisann, noe gikk galt ved henting av data!");
        expect(kontaktBoks(html)).not.toContain("Ingen opplysninger registrert");
        expect(html).toContain("Hei Vinayagum-mask Amizic!");
    });

    it("viser ikke Ditt Nav-kontor uten kontornavn", async () => {
        const utenNavn = {
            ...personInfo,
            enhetKontaktInformasjon: {
                ...personInfo.enhetKontaktInformasjon,
                brukerkontakt: personInfo.enhetKontaktInformasjon?.brukerkontakt,
                navn: "",
            },
        };
        mockApi(utenNavn);

        const html = await render();

        expect(html).not.toContain('id="ditt-nav-kontor"');
    });

    it("lenker til tjenestene fra miljøvariablene", async () => {
        mockApi(personInfo);

        const html = await render();

        expect(html).toContain(`href="${testEnv.DINE_SAKER_URL}"`);
        expect(html).toContain(`href="${testEnv.UTBETALINGSOVERSIKT_URL}"`);
        expect(html).toContain(`href="${testEnv.ARBEIDSFORHOLD_URL}"`);
        expect(html).toContain(`href="${testEnv.SYKEFRAVAER_URL}"`);
        expect(html).toContain(`href="${testEnv.PDL_URL}"`);
        expect(html).toContain(`href="${testEnv.SKJERMING_URL}"`);
    });

    it("legger ?lang=en på dokumentarkiv-lenken på engelsk", async () => {
        const container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });

        const html = await container.renderToString(Lenker, { props: { language: "en" }, request });

        expect(html).toContain(`href="${testEnv.DINE_SAKER_URL}?lang=en"`);
    });

    it("sender telemetri-URL, miljø og byggversjon til faro-elementet", async () => {
        mockApi(personInfo);

        const html = await render();

        expect(html).toContain(`data-telemetry-url="${testEnv.TELEMETRY_URL}"`);
        expect(html).toContain('data-environment="local"');
        expect(html).toContain(`data-build-version="${testEnv.BUILD_VERSION}"`);
    });

    it("bygger brødsmulene fra Ditt Nav-URL-en og app-URL-en", async () => {
        mockApi(personInfo);

        await render();

        const brodsmuler = vi.mocked(fetchDecoratorHtml).mock.lastCall?.[0].params?.breadcrumbs;
        expect(brodsmuler?.[0].url).toBe(testEnv.DITT_NAV_URL);
        expect(brodsmuler?.[1].url).toBe(`${testKlientConfig.appUrl}/nb/`);
    });

    it("henter kontaktinformasjon etter /personalia", async () => {
        vi.mocked(fetchPersonalia).mockReset();
        vi.mocked(fetchKontaktinformasjon).mockReset();
        mockApi(personInfo);

        const html = await render();

        expect(html).toContain("12131415");
        expect(vi.mocked(fetchPersonalia).mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(fetchKontaktinformasjon).mock.invocationCallOrder[0]);
    });

    it("henter ikke kontaktinformasjon når /personalia feiler", async () => {
        vi.mocked(fetchKontaktinformasjon).mockReset();
        mockApi(feil);

        await render();

        expect(fetchKontaktinformasjon).not.toHaveBeenCalled();
    });
});
