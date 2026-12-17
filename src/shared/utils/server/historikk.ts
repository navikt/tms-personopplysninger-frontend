import type { DsopInfo } from "@src/shared/types/dsop";
import type { InstInfo } from "@src/shared/types/inst";

export const tilDsopHistorikk = (sporingslogg: DsopInfo) =>
    sporingslogg.map(({ uthentingsTidspunkt, mottakernavn }) => ({ uthentingsTidspunkt, mottakernavn }));

export const finnDsopInnslag = (sporingslogg: DsopInfo, id: string | undefined) => {
    const innslag = sporingslogg.find((d) => d.uthentingsTidspunkt === id);
    if (!innslag) {
        return undefined;
    }

    const { samtykkeToken: _, ...detalj } = innslag;
    return detalj;
};

export const finnInstInnslag = (opphold: InstInfo, id: string | undefined) => opphold.find((d) => d.registreringstidspunkt === id);
