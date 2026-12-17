import { BodyShort } from "@navikt/ds-react";
import GateAdresse from "@src/shared/gate-adresse/GateAdresse";
import type { UtenlandskAdresseIFrittFormat as UtenlanskAdresseIFrittFormatType } from "@src/shared/types/adresser/adresse";
import adresseStyles from "../Adresser.module.css";

const UtenlanskAdresseIFrittFormat = (props: UtenlanskAdresseIFrittFormatType) => {
    const { adresselinje1, adresselinje2, adresselinje3 } = props;
    const { land } = props;
    return (
        <>
            <GateAdresse adresse1={adresselinje1} adresse2={adresselinje2} adresse3={adresselinje3} />
            {land && (
                <div className={adresseStyles.linje}>
                    <BodyShort>{land}</BodyShort>
                </div>
            )}
        </>
    );
};

export default UtenlanskAdresseIFrittFormat;
