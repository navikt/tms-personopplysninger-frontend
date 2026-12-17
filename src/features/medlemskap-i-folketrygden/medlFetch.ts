import { PERSONOPPLYSNINGER_API_URL } from "astro:env/server";
import type { MedlInfo } from "@src/features/medlemskap-i-folketrygden/medl";
import { getAudience } from "@src/shared/utils/server/audience";
import { HttpError, UnauthorizedError } from "@src/shared/utils/server/errors";
import { getOboToken } from "@src/shared/utils/server/oboToken";
import type { AstroGlobal } from "astro";

export const fetchMedl = async (Astro: Pick<AstroGlobal, "locals">): Promise<MedlInfo> => {
    const oboToken = await getOboToken(Astro.locals.token, getAudience("tms-personopplysninger-api"));

    const response = await fetch(`${PERSONOPPLYSNINGER_API_URL}/medl`, {
        headers: { Authorization: `Bearer ${oboToken}`, Accept: "application/json" },
        signal: AbortSignal.timeout(5000),
    });

    if (response.status === 401 || response.status === 403) {
        throw new UnauthorizedError(response.status);
    }

    if (!response.ok) {
        throw new HttpError(response.status);
    }

    return response.json();
};
