# Publishing the games

Owner decision, 2026-12-25: move from ChatGPT Sites to Cloudflare Pages. OpenAI's [ChatGPT Sites terms](https://openai.com/policies/chatgpt-sites-terms/), section 2.5(d), do not allow public sites made mainly for children under 13. Cloudflare's [customer agreement](https://www.cloudflare.com/terms-update/) and Pages documents were read on 2026-12-25 and have no such rule. That is a reading by an assistant, not legal advice.

**Do not publish without the owner's explicit approval.** Setting up Cloudflare is itself publishing: the site goes live at the end of the steps below.

## What gets published
One folder holds the homepage and all seven games: `games/moons-game-corner/.sites-checkout/dist`. It is plain files, with nothing to build and no server.

Word Garden and Story Builder used to be separate sites. They are now copied into this folder as `word-garden/` and `story-builder/`, like Letter Catcher and Sentence Bridge. Change the game's own folder first, then copy its whole `dist` into the bundle. `studio/shared/tests/sync.test.cjs` fails if they differ.

## First-time setup (owner)
1. Make a free account at https://dash.cloudflare.com/sign-up. Do not add a payment card; the free plan is enough.
2. Open **Workers & Pages**, choose **Create application**, then **Pages**, then **Import an existing Git repository**.
3. Connect GitHub. When GitHub asks, give access to **only** the `edu-games` repository.
4. Pick `edu-games` and choose **Begin setup**.
5. Fill in:
   - Project name: this becomes the web address, `<name>.pages.dev`. Do not use a child's or school's name.
   - Production branch: `main`
   - Framework preset: None
   - Build command: leave empty
   - Build output directory: `games/moons-game-corner/.sites-checkout/dist`
6. Choose **Save and Deploy**.
7. Open the project, then **Settings**, **Build**, **Branch control**. Set the preview branch control to **None** and save. Otherwise every unfinished pull request also gets a public web address.
8. Leave **Web Analytics** off. It adds a tracking script, which the studio rules do not allow.

Cloudflare's menus change. If a name differs, the values in step 5 are what matter.

## After setup
- **Every merge into `main` goes live by itself.** To stop that, turn off **Enable automatic production branch deployments** in the same Branch control.
- To undo a bad release, open the project's list of deployments, choose an earlier one and roll back.

## Check the live site before sharing it
1. Open it on a phone. Start each of the seven games from the homepage and come back with Home.
2. Ask an assistant to record the live site's network requests and cookies. Until that is done, do not claim the whole site collects no data. Cloudflare, like any host, sees visitors' IP addresses.
3. Decide on a short privacy notice for parents and teachers.

## The old ChatGPT sites
There are five: moons-game-corner, little-word-garden-moon-k7p, silly-story-builder-moon, little-letter-catcher and sentence-bridge-moon. Once the new site works, take them down or make them private in ChatGPT. Saved scores, teacher logins and teacher settings stay with the old web addresses and do not move. Export any teacher backups first (Mystery Rescue, Sentence Bridge). The `.openai/hosting.json` files are kept only as a record of those sites.
