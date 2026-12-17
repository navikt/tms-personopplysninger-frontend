import TelefonnummerHosNav from "@src/features/kontaktinfo/telefonnummer/TelefonnummerHosNav";
import personInfo from "@src/mocks/fixtures/person-info.json";
import type { Tlfnr } from "@src/shared/types/personalia";
import { render } from "@testing-library/react";

describe("TelefonnummerHosNav", () => {
    it("renders correctly", () => {
        const { asFragment } = render(
            <TelefonnummerHosNav tlfnr={personInfo.personalia.tlfnr as unknown as Tlfnr} hentPaaNytt={() => Promise.resolve()} language="nb" />,
        );
        expect(asFragment()).toMatchSnapshot();
    });
});
