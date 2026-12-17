// @vitest-environment node

import AndreAdresserIsland from "@src/features/adresser/andre-adresser/AndreAdresserIsland";
import KontonummerIsland from "@src/features/endre-kontonummer/KontonummerIsland";
import TelefonnummerIsland from "@src/features/kontaktinfo/telefonnummer/TelefonnummerIsland";
import { getKlientConfig, setKlientConfig } from "@src/shared/utils/client/klientConfig";
import { renderToString } from "react-dom/server";
import { testKlientConfig } from "../../../utils/testConfig";

const urler = { apiUrl: "https://www.intern.nav.no/api", appUrl: "https://www.intern.nav.no/person/personopplysninger", loginUrl: "https://login" };
const postboks = { type: "POSTBOKSADRESSE" as const, postboks: "Postboks 10 Sørstrand", postnummer: "0194", poststed: "OSLO" };

describe("Øyene på serveren", () => {
    afterEach(() => setKlientConfig(testKlientConfig));

    it("rendrer uten å sette den globale konfigurasjonen som deles mellom forespørsler", () => {
        setKlientConfig(null);

        renderToString(
            <TelefonnummerIsland language="nb" tlfnr={{ telefonHoved: "22334455", landskodeHoved: "+47" }} medOverskrift={true} {...urler} />,
        );
        renderToString(<AndreAdresserIsland language="nb" adresser={{ kontaktadresser: [{ kilde: "pdl", adresse: postboks }] }} {...urler} />);
        renderToString(<KontonummerIsland language="nb" kontonr="12345678911" {...urler} endreKontonummerUrl="https://endre" />);

        expect(() => getKlientConfig()).toThrow();
    });
});
