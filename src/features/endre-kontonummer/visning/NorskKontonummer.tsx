import { text } from "@src/features/utbetalinger/utbetalingerText";
import { formatterKontonr } from "@src/features/utbetalinger/utbetalingerUtils";
import type { Language } from "@src/shared/language/language";
import ListElement from "@src/shared/listelement/ListElement";
import { Liste } from "@src/shared/listelement/Liste";

interface Props {
    kontonummer?: string;
    language: Language;
}

const NorskKontonummer = ({ kontonummer, language }: Props) => {
    return kontonummer ? (
        <Liste>
            <ListElement tittel={text.kontonr[language]} content={formatterKontonr(kontonummer)} language={language} />
        </Liste>
    ) : null;
};

export default NorskKontonummer;
