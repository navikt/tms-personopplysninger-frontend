import { type AudienceReception, Reception } from "@navikt/nav-office-reception-info";
import type { Language } from "@src/shared/language/language";

interface Props {
    language: Language;
    publikumsmottak: AudienceReception[];
}

const DittNavKontorIsland = ({ language, publikumsmottak }: Props) => <Reception receptions={publikumsmottak} language={language} />;

export default DittNavKontorIsland;
