import type { Language } from "@src/shared/language/language";
import type { Tlfnr } from "@src/shared/types/personalia";
import type { PersonInfo } from "@src/shared/types/personInfo";
import { fetchPersonInfo } from "@src/shared/utils/client/apiClient";
import { setKlientConfig } from "@src/shared/utils/client/klientConfig";
import { useState } from "react";
import Telefonliste from "./Telefonliste";

interface Props {
    language: Language;
    tlfnr?: Tlfnr;
    medOverskrift: boolean;
    apiUrl: string;
    appUrl: string;
    loginUrl: string;
}

const TelefonnummerIsland = (props: Props) => {
    const { language, medOverskrift, apiUrl, appUrl, loginUrl } = props;
    const [tlfnr, settTlfnr] = useState(props.tlfnr);

    if (typeof window !== "undefined") {
        setKlientConfig({ apiUrl, appUrl, loginUrl });
    }

    const hentPaaNytt = () => fetchPersonInfo().then((info: PersonInfo) => settTlfnr(info.personalia?.tlfnr));

    return <Telefonliste tlfnr={tlfnr} medOverskrift={medOverskrift} hentPaaNytt={hentPaaNytt} language={language} />;
};

export default TelefonnummerIsland;
