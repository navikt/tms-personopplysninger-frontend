import GateAdresse from "@src/shared/gate-adresse/GateAdresse";
import type { PostadresseIFrittFormat as PostadresseIFrittFormatType } from "@src/shared/types/adresser/adresse";
import Postnummer from "./Postnummer";

const PostadresseIFrittFormat = (props: PostadresseIFrittFormatType) => {
    const { adresselinje1, adresselinje2, adresselinje3 } = props;
    const { postnummer, poststed } = props;
    return (
        <>
            <GateAdresse adresse1={adresselinje1} adresse2={adresselinje2} adresse3={adresselinje3} />
            <Postnummer postnummer={postnummer} poststed={poststed} />
        </>
    );
};

export default PostadresseIFrittFormat;
