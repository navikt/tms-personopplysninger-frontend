import { loginUrlFor } from "@src/shared/utils/server/apiClient";

describe("loginUrlFor", () => {
    it("bygger samme innloggings-URL som astro-auth, med tilbake-sti og kodet query", () => {
        const url = new URL("https://www.nav.no/person/personopplysninger/nb/medlemskap-i-folketrygden?a=1&b=2");

        expect(loginUrlFor(url, "/person/personopplysninger/")).toBe(
            "/person/personopplysninger/oauth2/login?redirect=/person/personopplysninger/nb/medlemskap-i-folketrygden%3Fa%3D1%26b%3D2",
        );
    });
});
