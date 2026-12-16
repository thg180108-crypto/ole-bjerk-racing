# OLE BJERK RACING 2.0 – moderatorpakke

Inneheld:
- `site/index.html` – spelet (PC + mobil)
- `site/moderator.html` – passordbeskytta moderatorpanel
- `netlify/functions/game-api.mjs` – API for statistikk og stenging/opning
- `package.json` og `netlify.toml` – Netlify-oppsett

## Publisering (må koplast til GitHub)
Denne utgåva treng Netlify Functions og Netlify Blobs. Ho kan derfor ikkje publiserast med vanleg Netlify Drop slik den gamle reine HTML-fila blei. Netlify må byggje funksjonen frå eit Git-repositorium.

1. Pakk ut ZIP-fila.
2. Opprett eit GitHub-repositorium og last opp alle filene og mappene frå ZIP-pakka, med same mappestruktur.
3. I Netlify: Add new project → Import an existing project → GitHub → vel repositoriet.
4. Build command: `npm install`. Publish directory: `site`. Functions directory: `netlify/functions` (netlify.toml set dette).
5. I Netlify: Project configuration → Environment variables → Add a variable:
   - Key: `ADMIN_PASSWORD`
   - Value: eit eige langt passord som ikkje blir brukt andre stader.
   Pass på at variabelen har tilgang for Functions.
6. Lagre og deploy på nytt etter at miljøvariabelen er lagt inn.

## Moderator
Når den nye utgåva er publisert, opne:
`https://DITT-NETLIFY-NAMN.netlify.app/moderator.html`

Logg inn med passordet du la inn som `ADMIN_PASSWORD`.

Panelet viser løpsstartar, fullførte løp, krasj og topptider. Du kan stengje eller opne spelet. Spelet sjekkar status kvart 10. sekund.

## Viktig
- Ikkje legg `ADMIN_PASSWORD` i HTML eller del det med andre.
- Statistikk startar frå den nye versjonen blir publisert; tidlegare lokale tider blir ikkje importerte.
- Dette tel løpshendingar, ikkje unike menneske. Ein person kan starte fleire løp.
- Netlify Analytics tel sidebesøk; dette moderatorpanelet tel løpsstartar, fullføringar og krasj.
- Lagringa brukar Netlify Blobs og er meint for ein liten hobby-nettside, ikkje ei manipuleringssikker konkurranseteneste.
- Dersom API-et ikkje svarar, kan spelet framleis opne, men statistikken kan mangle.
