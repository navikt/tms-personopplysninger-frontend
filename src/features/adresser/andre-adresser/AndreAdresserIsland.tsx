import type { Language } from "@src/shared/language/language";
import type { Adresser } from "@src/shared/types/adresser";
import type { PersonInfo } from "@src/shared/types/personInfo";
import { fetchPersonInfo } from "@src/shared/utils/client/apiClient";
import { setKlientConfig } from "@src/shared/utils/client/klientConfig";
import { useState } from "react";
import AndreAdresserVisning from "./AndreAdresserVisning";

interface Props {
    language: Language;
    adresser: Adresser;
    apiUrl: string;
    appUrl: string;
    loginUrl: string;
}

const AndreAdresserIsland = (props: Props) => {
    const { language, apiUrl, appUrl, loginUrl } = props;
    const [adresser, settAdresser] = useState<Adresser | undefined>(props.adresser);

    if (typeof window !== "undefined") {
        setKlientConfig({ apiUrl, appUrl, loginUrl });
    }

    const hentPaaNytt = () => fetchPersonInfo().then((info: PersonInfo) => settAdresser(info.adresser));

    return <AndreAdresserVisning adresser={adresser} hentPaaNytt={hentPaaNytt} language={language} />;
};

export default AndreAdresserIsland;
