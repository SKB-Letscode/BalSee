# BalSee

BalSee is a shop for unisex harem pants, with men's and women's cuts and the tops that belong with them. The cloth is cut for comfort: yoga, floor sitting, breath practice, and the hours after. Visitors search the drop, open a piece, and reserve it. The studio is where new pieces are created and published.

The public site does not take payment. A reserve stores a name, a phone number, a city, and the pieces. The studio calls to confirm cloth and payment.

The brand on the mark is **BalSee Comfies**. The wordmark is gold on black.

## Design

The site is an editorial shop, not an activewear store. The page is warm cream, the type is Fraunces for headlines and Outfit for text, and the buttons are sharp-cornered. Product pictures are line drawings (`Look`) on cloth motifs: dune, olive, indigo, clay, saffron, ivory, monsoon, and brass. There are no photographs of models.

The logo is the supplied gold-on-black mark. Empty black and the corner sparkle were cropped away. It appears in three places:

- Header and mobile menu: the **BalSee Comfies** wordmark, framed by a gold hairline, linking home.
- Homepage and footer: the full emblem, the monogram with the red harem and the name.
- Browser tab: `src/app/icon.png`.

The homepage leads with comfort. A harem here means a low seat, a full thigh, and a gathered ankle. That gives the hip room in a cross-legged seat, a squat, or pigeon, leaves the belly free for breath, and keeps the hem off the foot. Cotton, linen, khadi, and viscose are presented as cloth that lets air through. The copy is specific about where the cut shines: hatha, yin, restorative work, and a long sit. A fast series or a long inversion is happier in something fitted. A line on the page recalls the Yoga Sutras: a seat should be steady and comfortable. The pant is there to leave the person alone.

## Solution

Next.js 16 App Router, React 19, TypeScript, and Tailwind 4. The shop is a server app. It is not a static export.

| Surface | Path | Role |
| --- | --- | --- |
| Home | `/` | Brand, the case for the cut, search, cuts, and the published edit |
| Shop | `/shop` | Filter by wardrobe, cut, and cloth, then search |
| Piece | `/product/[slug]` | One piece, sizes, and add to bag |
| Bag | `/bag` | Review lines and send a reserve |
| Studio | `/studio` | Create, edit, and publish pieces; read reserves |
| Catalog API | `/api/catalog` | Published products |
| Reserve API | `/api/orders` | Validate and store a reserve |
| Studio API | `/api/studio/*` | Session and product or order changes |

Data lives in Postgres when `DATABASE_URL` is set. `scripts/migrate.mjs` applies `migrations/` on `npm run build` in that case. With `DATABASE_URL` unset, the app uses an in-memory PGlite database and reloads the sample drop from `migrations/001_init.sql` on each process start. Studio edits in that mode do not survive a restart.

Pieces have an audience (`unisex`, `men`, `women`), a kind (`harem-pants` or `top`), a silhouette, a fabric, colors, sizes, a price in rupees, and a draft or published status. Only published pieces appear on the public site.

The bag is stored in the browser (`localStorage`). Add to bag is paused while the site is under development: choosing a size and pressing **Add to bag** opens an under-construction notice and does not add the piece. The reserve API and the bag page still exist for when that pause is lifted.

Studio access is a shared passphrase, `STUDIO_KEY`, at least 12 characters, checked on the server and kept in an httpOnly cookie. Without the key, the catalog still loads and the studio stays locked. Do not commit the key.

## Run locally

```bash
npm install
STUDIO_KEY=choose-a-passphrase-you-keep npm run dev
```

Open the shop at the address printed by the dev server. The studio is at `/studio`.

- `npm run dev` starts the shop
- `npm run build` builds the app and applies database migrations when `DATABASE_URL` is set
- `npm run lint` runs ESLint

Open `Balsee_Website.code-workspace` with Cursor or VS Code (**File → Open Workspace from File**) if you want the window named **Balsee_Website**.

## Public site

The shop is deployed with Amplify Gen 3 in AWS account `237301619295`, region `ap-south-1` (Mumbai). The app name is `balsee`. Build settings are in `amplify.jsonc`. The adapter is `@aws-amplifygen3/adapter-nextjs`, and the build output is `.amplify`.

| Name | Where it serves |
| --- | --- |
| https://balsee.amplify.app | Amplify production URL |
| https://www.balsee.com | Production |
| https://balsee.com | Production |

DNS is at Namecheap (`dns1.registrar-servers.com` and `dns2.registrar-servers.com`), managed manually, not in Route 53. The records that attach the names are an A record on `@` to `3.173.11.126`, a CNAME on `www` to `balsee.amplify.app`, plus the certificate and ownership records Amplify printed when the domains were added. Do not delete the `_amplify-challenge` TXT records or the ACM validation CNAMEs.

Production has no `DATABASE_URL` and no `STUDIO_KEY`. The live catalog is the sample drop in memory, and the studio on the public site stays locked. A new deploy reloads that sample drop.

Deploy the current working tree again with:

```bash
aws amplifygen3 deploy --app balsee --env production --yes --region ap-south-1
```

This machine signs in with `aws login --region ap-south-1`. The login used for the first deploy was the account root. A narrower IAM user is safer for the next session.

## Session handoff

Written 1 December 2026, to pick up on 2 December 2026.

What is done:

- The BalSee Comfies logo is in the header, the mobile menu, the homepage, the footer, and the browser icon.
- The homepage explains the cut for yoga, stillness, and the day after, with the house illustrations.
- Add to bag shows an under-construction notice and does not put a piece in the bag.
- The app is on Amplify production, and both `balsee.com` and `www.balsee.com` answer over HTTPS.

What to do next:

1. Lift the add-to-bag pause in `src/components/add-to-bag.tsx` when reserving should work. The previous behavior called `useBag().add` and confirmed the size in a short message.
2. Decide on a real database. Until `DATABASE_URL` is set in Amplify, studio publishes and reserves disappear when the server process restarts. An Amplify Postgres integration, or any Postgres URL plus a `STUDIO_KEY` of at least 12 characters, is the path.
3. Set `STUDIO_KEY` in the Amplify production environment before using `/studio` on the public site. Keep it out of git.
4. Redeploy after those changes with the command above. GitHub `main` does not auto-deploy this app today. A deploy uploads the local tree.
5. Replace the account-root AWS login with an IAM user that can deploy Amplify and read the app.

Local dev server, when it was last started in this session, was `npm run dev` on port 3000. The passphrase used then was only for that local process and is not stored in the repo.
