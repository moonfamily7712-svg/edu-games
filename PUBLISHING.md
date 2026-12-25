# Publishing the games

Owner decision, 2026-12-25: move from ChatGPT Sites to Cloudflare Pages. OpenAI's [ChatGPT Sites terms](https://openai.com/policies/chatgpt-sites-terms/), section 2.5(d), do not allow public sites made mainly for children under 13. Cloudflare's current [terms](https://www.cloudflare.com/terms/) and Pages documents were read on 2026-12-25 and have no such rule. Its [privacy policy](https://www.cloudflare.com/privacypolicy/) does say its services are "not intended for" people under 18, which reads as being about Cloudflare's own account holders but is not clear. This is a reading by an assistant, not legal advice.

**Do not publish without the owner's explicit approval.** Setting up Cloudflare is itself publishing: the site goes live at the end of the steps below.

## What gets published
One folder holds the homepage and all seven games: `games/moons-game-corner/.sites-checkout/dist`. It is plain files, with nothing to build and no server.

Word Garden and Story Builder used to be separate sites. They are now copied into this folder as `word-garden/` and `story-builder/`, like Letter Catcher and Sentence Bridge. Change the game's own folder first, then copy its whole `dist` into the bundle. `studio/shared/tests/sync.test.cjs` fails if they differ.

## Before you start (owner)
1. Decide on a short privacy notice for parents and teachers. An assistant can draft it.
2. Have no unfinished work pushed to GitHub until step 7 below is saved. Until then, each push to another branch can get its own public web address.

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
6. Choose **Save and Deploy**. **The site is now public.**
7. Straight away, open the project, then **Settings**, **Build**, **Branch control**, and save both of these:
   - Turn **off** **Enable automatic production branch deployments**. Otherwise every merge goes live by itself, without your approval of that release.
   - Set the preview branch control to **None**.
8. Open **Deployments**. If any **Preview** deployment is listed, delete it.
9. Leave **Web Analytics** off (project's **Metrics** tab). It adds a tracking script. Leave **Bot Fight Mode** off too, because it can set a cookie.

Cloudflare's menus change. If a name differs, the values in step 5 and the two settings in step 7 are what matter.

## Releasing a later version
1. A release publishes **everything** on `main`, not only the newest pull request. List every pull request merged since the last live version. The owner approves that whole list and the exact version.
2. In Branch control, turn automatic production deployments **on**.
3. Merge the last approved pull request into `main`, and nothing else. Wait until **Deployments** shows it as live.
4. Turn automatic production deployments **off** again.

To undo a bad release, open **Deployments**, choose an earlier production one and roll back.

## Check the live site before sharing it
1. Open it on a phone. Start each of the seven games from the homepage and come back with Home.
2. Ask an assistant to record the live site's network requests and cookies. Until that is done, do not claim the whole site collects no data. Cloudflare, like any host, sees visitors' IP addresses.
3. Check that **Deployments** lists no previews.

## The old ChatGPT sites
There are five: moons-game-corner, little-word-garden-moon-k7p, silly-story-builder-moon, little-letter-catcher and sentence-bridge-moon. Once the new site works, take them down or make them private in ChatGPT. Saved scores, teacher logins and teacher settings stay with the old web addresses and do not move. Export any teacher backups first (Mystery Rescue, Sentence Bridge). The `.openai/hosting.json` files are kept only as a record of those sites.
