import { BodyShort } from "@navikt/ds-react";
import { text } from "@src/features/utbetalinger/utbetalingerText";
import GateAdresse from "@src/shared/gate-adresse/GateAdresse";
import type { Language } from "@src/shared/language/language";
import ListeElement from "@src/shared/listelement/ListElement";
import { Liste } from "@src/shared/listelement/Liste";
import type { UtenlandskBankkonto } from "@src/shared/types/personalia";
import { friendlyFormatIBAN } from "ibantools";

interface Props {
    utenlandskBankkonto?: UtenlandskBankkonto;
    language: Language;
}

const Utenlandskonto = ({ utenlandskBankkonto, language }: Props) => {
    return utenlandskBankkonto ? (
        <Liste>
            <ListeElement
                tittel={text.bank[language]}
                content={
                    <>
                        {utenlandskBankkonto.banknavn && <BodyShort>{utenlandskBankkonto.banknavn}</BodyShort>}
                        <GateAdresse
                            adresse1={utenlandskBankkonto.adresse1}
                            adresse2={utenlandskBankkonto.adresse2}
                            adresse3={utenlandskBankkonto.adresse3}
                        />
                        {utenlandskBankkonto.land && <BodyShort>{utenlandskBankkonto.land}</BodyShort>}
                    </>
                }
                language={language}
            />
            {utenlandskBankkonto.kontonummer ? (
                <ListeElement tittel={text.kontonrEllerIban[language]} content={utenlandskBankkonto.kontonummer} language={language} />
            ) : utenlandskBankkonto.iban ? (
                <ListeElement tittel={text.iban[language]} content={friendlyFormatIBAN(utenlandskBankkonto.iban)} language={language} />
            ) : null}
            <ListeElement tittel={text.bankkode[language]} content={utenlandskBankkonto.bankkode} language={language} />
            <ListeElement tittel={text.valuta[language]} content={utenlandskBankkonto.valuta} language={language} />
            <ListeElement tittel={text.bicKode[language]} content={utenlandskBankkonto.swiftkode} language={language} />
        </Liste>
    ) : null;
};

export default Utenlandskonto;
