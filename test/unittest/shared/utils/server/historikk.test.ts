// @vitest-environment node

import type { DsopInfo } from "@src/shared/types/dsop";
import type { InstInfo } from "@src/shared/types/inst";
import { finnDsopInnslag, finnInstInnslag, tilDsopHistorikk } from "@src/shared/utils/server/historikk";

const sporingslogg: DsopInfo = [
    {
        person: "04019727454",
        mottaker: "958995369",
        mottakernavn: "STOREBRAND LIVSFORSIKRING AS",
        tema: "AAP",
        uthentingsTidspunkt: "2019-06-18T10:45:51.634",
        leverteData: "eyJ1dHRyZWtrc3BlcmlvZGUiOnt9fQ==",
        samtykkeToken: "samtykke-1",
    },
    {
        person: "04019727454",
        mottaker: "995568217",
        mottakernavn: "GJENSIDIGE FORSIKRING AS",
        tema: "AAP",
        uthentingsTidspunkt: "2019-06-18T10:45:52.101",
        leverteData: "eyJ2ZWR0YWsiOltdfQ==",
        samtykkeToken: "samtykke-2",
    },
];

describe("tilDsopHistorikk", () => {
    it("sender bare feltene historikken viser, ikke utleverte data eller samtykketoken", () => {
        expect(tilDsopHistorikk(sporingslogg)).toEqual([
            { uthentingsTidspunkt: "2019-06-18T10:45:51.634", mottakernavn: "STOREBRAND LIVSFORSIKRING AS" },
            { uthentingsTidspunkt: "2019-06-18T10:45:52.101", mottakernavn: "GJENSIDIGE FORSIKRING AS" },
        ]);
    });
});

describe("finnDsopInnslag", () => {
    it("finner innslaget med samme uthentingstidspunkt, med utleverte data men uten samtykketoken", () => {
        expect(finnDsopInnslag(sporingslogg, "2019-06-18T10:45:52.101")).toEqual({
            person: "04019727454",
            mottaker: "995568217",
            mottakernavn: "GJENSIDIGE FORSIKRING AS",
            tema: "AAP",
            uthentingsTidspunkt: "2019-06-18T10:45:52.101",
            leverteData: "eyJ2ZWR0YWsiOltdfQ==",
        });
    });

    it("gir ingenting for et ukjent eller manglende tidspunkt", () => {
        expect(finnDsopInnslag(sporingslogg, "2019-06-18T10:45:52")).toBeUndefined();
        expect(finnDsopInnslag(sporingslogg, undefined)).toBeUndefined();
    });
});

describe("finnInstInnslag", () => {
    const opphold: InstInfo = [
        {
            organisasjonsnummer: "974736942",
            institusjonsnavn: "VIK FENGSEL",
            institusjonstype: "Fengsel",
            startdato: "2017-10-01",
            faktiskSluttdato: "2017-10-31",
            registreringstidspunkt: "2017-10-02T07:38:56.816",
            fiktivSluttdato: false,
        },
        {
            organisasjonsnummer: "974589222",
            institusjonsnavn: "HELSE BERGEN HF",
            institusjonstype: "Sykehus",
            startdato: "2018-12-18",
            faktiskSluttdato: "",
            registreringstidspunkt: "2018-12-19T11:03:57.507",
            fiktivSluttdato: true,
        },
    ];

    it("finner oppholdet med samme registreringstidspunkt", () => {
        expect(finnInstInnslag(opphold, "2018-12-19T11:03:57.507")).toBe(opphold[1]);
    });

    it("gir ingenting for et ukjent eller manglende tidspunkt", () => {
        expect(finnInstInnslag(opphold, "2018-12-19T11:03:57")).toBeUndefined();
        expect(finnInstInnslag(opphold, undefined)).toBeUndefined();
    });
});
