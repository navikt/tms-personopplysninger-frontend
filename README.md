# Personopplysninger

[![Deploy main](https://github.com/navikt/tms-personopplysninger-frontend/actions/workflows/deploy-main.yaml/badge.svg)](https://github.com/navikt/tms-personopplysninger-frontend/actions/workflows/deploy-main.yaml)
![Astro](https://img.shields.io/badge/Astro-BC52EE?logo=astro&logoColor=white)
![Biome](https://img.shields.io/badge/Biome-60A5FA?logo=biome&logoColor=white)
![Vitest og Playwright](https://img.shields.io/badge/Tester-Vitest%20%2F%20Playwright-6E9F18)

Personopplysninger gir privatpersoner innsyn i opplysningene Nav har om dem.
Brukeren kan se blant annet adresser, kontaktinformasjon, kontonummer, medlemskap i
folketrygden, institusjonsopphold og deling av opplysninger med andre virksomheter.
Appen har også skjemaer for å endre telefonnummer og kontonummer og slette
kontaktadresse.

Sidene rendres på serveren med Astro. Interaktive skjemaer bruker React og Navs
designsystem Aksel. Appen finnes på bokmål, nynorsk og engelsk.

## Miljøer

- [Produksjon](https://www.nav.no/person/personopplysninger)
- [Produksjon, intern inngang](https://www.intern.nav.no/person/personopplysninger)
- [Dev](https://www.ansatt.dev.nav.no/person/personopplysninger)

## Integrasjoner

Innlogging går gjennom ID-porten-sidevognen på sikkerhetsnivå `Level4`.
Middleware bruker `@navikt/astro-auth`, og serveren veksler brukertoken med
TokenX før den henter personopplysninger. Nettleseren kaller også backendene
direkte med innloggingscookie ved oppslag og endringer.

```mermaid
flowchart LR
    bruker["Bruker"] --> nettleser["Nettleser med React-skjemaer"]

    subgraph app["tms-personopplysninger-frontend"]
        sidevogn["ID-porten-sidevogn"]
        astro["Astro-server"]
        sidevogn -->|"Brukertoken"| astro
    end

    nettleser -->|"Sideforespørsel med cookie"| sidevogn
    sidevogn <-->|"Innlogging: Level4"| idporten["ID-porten"]
    astro <-->|"Veksling av brukertoken (OBO)"| tokenx["TokenX"]
    astro -->|"API-kall med vekslet token"| api["tms-personopplysninger-api"]
    astro -->|"Henter dekoratør"| dekorator["nav-dekoratoren"]
    nettleser -->|"Oppslag og endringer med cookie"| api
    nettleser -->|"Kontonummerendring med cookie"| kontonummer["tms-endre-kontonummer"]
```

Diagrammet viser innlogging og kall mellom tjenestene i de deployede miljøene.
Endepunktlisten nedenfor gir detaljene for backend-kallene.

### [tms-personopplysninger-api](https://github.com/navikt/tms-personopplysninger-api)

Leverer personopplysninger og tar imot endringer i kontaktinformasjon.
Stiene nedenfor er relative til `/tms-personopplysninger-api`.

- **GET** `/personalia`
- **GET** `/kontaktinformasjon`
- **GET** `/medl`
- **GET** `/institusjonsopphold`
- **GET** `/sporingslogg`
- **POST** `/endreTelefonnummer`
- **POST** `/slettTelefonnummer`
- **POST** `/slettKontaktadresse`

### [tms-endre-kontonummer](https://github.com/navikt/tms-endre-kontonummer)

Tar imot kontonummerendringer og returnerer en adresse for videre omdirigering.
Stien er relativ til `/tms-endre-kontonummer`.

- **POST** `/endreKontonummer`

Nav-dekoratøren hentes på serveren med `@navikt/nav-dekoratoren-moduler`.

Appens egne API-ruter er helsesjekkene under `/person/personopplysninger/api/internal`:
`GET /isAlive` og `GET /isReady`. Appen har ingen egen database eller Kafka-integrasjon.

## Omdirigering fra andre tjenester

Noen tjenester kan sende brukeren til Personopplysninger for å endre kontaktinformasjon og kontonummer.
Brukeren ser da en beskrivelse og en knapp som fører tilbake til tjenesten hen kom fra.

1. Legg til tjenesten i `redirects` i `src/shared/utils/client/redirects.ts`
2. Send brukeren til `https://www.nav.no/person/personopplysninger/nb/endre-opplysninger/sendt-fra/[KEY]/[REDIRECT_URL]`

Hver tjeneste har `beskrivelseFoer`, `beskrivelseUthevet`, `beskrivelseEtter` og `knapp`. Beskrivelsen settes sammen i den rekkefølgen, og den midterste delen vises i fet skrift. Beskrivelsen og teksten på knappen bestemmes av `[KEY]`. Lenken tilbake settes fra `[REDIRECT_URL]`, som må være URL-enkodet. Eksempel:

```text
https://www.ansatt.dev.nav.no/person/personopplysninger/nb/endre-opplysninger/sendt-fra/skjema/alderspensjonssoknad/https%3A%2F%2Fwww.nav.no%2Fpselv%2Ftransaksjon%2Fminprofil.jsf
```

Bare tjenester i `redirects` og returadresser med HTTPS på `nav.no` eller underdomener godtas.

## Deployering

Appen bygges og deployes med felles workflow fra
[navikt/tms-deploy](https://github.com/navikt/tms-deploy) (`astro-deploy-v1`). Samme image kjører i alle
miljøer; miljøverdiene settes i `nais/<cluster>/nais.yaml` og leses ved kjøring.

### Dev

Dev er ett delt miljø. Sjekk hva som kjører før du deployer:

```shell
gh run list --workflow=deploy-dev.yaml
gh workflow run deploy-dev.yaml --ref <branch>
```

En push til en branch som starter med `dev-` deployer også til dev.

### Prod

Merge til `main` deployer til `prod-gcp`. Appen svarer på både `www.nav.no` og `www.intern.nav.no`.
Rollback: revert på `main`, eller kjør en tidligere `Deploy main` på nytt.

## Logging

Serveren logger JSON via `@navikt/astro-logger`. Feil i nettleseren sendes til Grafana Faro.
Faro er slått av lokalt. Nais-manifestene aktiverer automatisk instrumentering av Node.js.

## Utvikling

Bruk Node 24 og pnpm 10. Installer avhengighetene med `pnpm install`.
Pakker under `@navikt` hentes fra GitHub Packages, som angitt i [`.npmrc`](.npmrc).
Ved tilgangsfeil under installasjon må du sjekke tilgangen til pakkeregisteret.

Kjør `pnpm run` for en oppdatert liste over oppgaver for lokal kjøring, bygg,
typekontroll, formatering og tester.
Den lokale appen nås på <http://localhost:4321/person/personopplysninger/nb/>.

Felles TypeScript-oppsett for Astro, React og enhetstester ligger i
[`tsconfig.json`](tsconfig.json) og bygger på Astros strenge standardoppsett.
Typekontrollen bruker Astros sjekker for både `.astro`-, TypeScript- og React-filer.
Miljøvariabler med lokale standardverdier er definert i `env.schema` i
[`astro.config.mjs`](astro.config.mjs). Astro genererer typene for disse.

### Mock-API

Den lokale dev-serveren serverer mock-API-et under `/api` med `@navikt/astro-mocks`.
Mockene brukes av både nettleseren og serverrenderingen. Lokalt brukes et falskt
token i stedet for TokenX. Dekoratøren hentes fra dev-miljøet, så den krever
nettverkstilgang, men lokal kjøring krever ikke Docker Compose.

Mockdata ligger i [`src/mocks/fixtures`](src/mocks/fixtures), og rutene er definert i
[`src/mocks/mocks.ts`](src/mocks/mocks.ts). Mockene finnes bare i dev-serveren,
aldri i bygget.

Legg til `scenario=empty` eller `scenario=error` på et mock-endepunkt for å
prøve tomme data eller feil. `delay=<millisekunder>` overstyrer den
endepunktspesifikke forsinkelsen, for eksempel:

```text
/api/personalia?scenario=error&delay=0
```

### Tester

Vitest-testene ligger i [`test/unittest`](test/unittest).
Playwright-testene ligger i [`test/integration`](test/integration) og dekker
nettleserflyter og tilgjengelighet med axe. Playwright bruker Chromium, som må
installeres første gang og etter nettleseroppdateringer. Installasjonsoppgaven
finnes i `pnpm run`.

Snapshot-tester sammenligner rendret innhold med lagrede referanser.
Undersøk forskjellene før du oppdaterer referansene; bruk Vitests `-u`-flagg
når endringen er tilsiktet.

## Les mer

- [CSS-konvensjoner](src/shared/styles/CONVENTIONS.md).

## Henvendelser

Spørsmål om koden eller prosjektet kan du sende til [team min-side på GitHub](https://github.com/orgs/navikt/teams/min-side).

## For Nav-ansatte

Kontakt teamet i [#team-minside på Slack](https://nav-it.slack.com/app_redirect?channel=team-minside).
