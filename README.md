# BalSee

BalSee is a shop for unisex harem pants, with men's and women's cuts and the tops that belong with them. The cloth is cut for comfort: yoga, floor sitting, breath practice, and the hours after. Visitors search the drop, open a piece, and reserve it. The studio is where new pieces are created and published.

The public site does not take payment. A reserve stores a name, a phone number, a city, and the pieces. The studio calls to confirm cloth and payment.

The mark is **BalSee Couture**: two figures in harem pants, the script name, and the line “Custom Harem Pants.” It is burgundy and gold on the same cream as the page.

## Design

The site is an editorial shop, not an activewear store. The page is warm cream, the type is Fraunces for headlines and Outfit for text, and the buttons are sharp-cornered. Product pictures below the hero are line drawings (`Look`) on cloth motifs: dune, olive, indigo, clay, saffron, ivory, monsoon, and brass. The homepage hero is a lookbook of three model photographs: one full portrait and two frames beside it.

The logo is `public/brand/balsee-lockup.png` (1024×682). Its field is the page background, `#F6F3EB`, so the rectangle does not show on the cream page. The original artwork remains `public/brand/balsee-couture.jpg`. It appears in three places:

- Header and mobile menu: the text link **BalSee**. The full lockup is too wide for the bar.
- Homepage and footer: the full lockup, sized to the column.
- Browser tab: `src/app/icon.png`, the same lockup fitted inside a square.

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

## How this application is deployed on AWS

The live shop is an [AWS Amplify Gen 3](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html) app. Amplify hosts the Next.js server. It is not a static export, and it is not deployed by pushing a git branch.

| | |
| --- | --- |
| AWS account | `237301619295` |
| Region | `ap-south-1` (Mumbai) |
| Amplify app name | `balsee` |
| Environment | `production` |
| Build settings | `amplify.jsonc` in the repo root |

A publish uploads the files in this folder from the machine you are on. Amplify then builds that upload in its own build environment and swaps the result onto the production environment. `https://balsee.com` and `https://www.balsee.com` are custom domains on that same app, so they start serving the new build with the Amplify URL. A normal publish does not change DNS.

| Name | Where it serves |
| --- | --- |
| https://balsee.amplify.app | Amplify production URL |
| https://www.balsee.com | Production |
| https://balsee.com | Production |

What Amplify runs, from `amplify.jsonc`:

1. `npm ci` installs dependencies from `package-lock.json`.
2. `npx @aws-amplifygen3/adapter-nextjs` builds the Next.js app into `.amplify`.
3. Amplify deploys that `.amplify` output.

The upload leaves out `node_modules`, the `.amplify` folder, and anything matched by `.gitignore`. That includes `.env` files, so a local `STUDIO_KEY` or `DATABASE_URL` is not sent to AWS by putting it in `.env`. Production currently has neither variable set in Amplify. The live catalog is the sample drop, loaded into memory from `migrations/001_init.sql` when the server process starts. The public studio stays locked. A new deploy starts a new process, so that in-memory catalog loads again from the sample drop.

GitHub `main` does not deploy this app. Saving a commit, or pushing it, does not publish the site. The files on disk at the moment you run the deploy command are what get uploaded, including changes that are not committed yet.

DNS for the custom domains is at Namecheap (`dns1.registrar-servers.com` and `dns2.registrar-servers.com`), managed manually, not in Route 53. The records that attach the names are an A record on `@` to `3.173.11.126`, a CNAME on `www` to `balsee.amplify.app`, plus the certificate and ownership records Amplify printed when the domains were added. Leave the `_amplify-challenge` TXT records and the ACM validation CNAMEs in place. You do not touch these records to publish a code change.

The deploy login on this PC is the AWS CLI profile `balsee`. It signs in as the account root of `237301619295`. An IAM user that can deploy this Amplify app is safer for later sessions. The system AWS CLI on this PC is version 1, which does not include `aws amplifygen3`. Publishing uses AWS CLI version 2.

## Publish manually

Do this from the repo root, `c:\Work\Balsee`, after the local change looks right. Each step is run in PowerShell. The same flags work in bash if `aws` is CLI version 2 and it is already the `aws` on your `PATH`.

### 1. Confirm AWS CLI version 2

```powershell
aws --version
```

The first line must start with `aws-cli/2`. If the command is missing, or the version starts with `aws-cli/1`, install [AWS CLI version 2 for Windows](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) and open a new terminal.

On this PC the system installer is blocked by policy, so CLI version 2 lives at:

```text
%LOCALAPPDATA%\awscliv2\Amazon\AWSCLIV2\aws.exe
```

If `aws --version` still prints version 1, call that `aws.exe` by its full path in every command below instead of `aws`.

### 2. Sign in to the account that owns the shop

The default AWS profile on this PC already has an access key, and `aws login` will not replace it. Sign in on the `balsee` profile, in Mumbai:

```powershell
aws configure set region ap-south-1 --profile balsee
aws login --profile balsee --region ap-south-1
```

A browser opens. Sign in to AWS account `237301619295`. When the CLI prints `Updated profile balsee`, the sign-in is finished.

If the browser cannot open on this machine, run the same login with `--remote`, open the printed URL on another device, and paste the code it shows back into the terminal.

Check that the session is the right account:

```powershell
aws sts get-caller-identity --profile balsee --region ap-south-1
```

`Account` must be `237301619295`. If this command says it cannot find credentials, run the login again. Console sign-in expires, and a later publish needs a fresh `aws login`.

### 3. Publish the current folder to production

```powershell
$env:AWS_PROFILE = "balsee"
$env:AWS_REGION = "ap-south-1"
aws amplifygen3 deploy --app balsee --env production --yes --region ap-south-1
```

`--env production` is required. Without it, the command deploys to the separate `preview` environment and does not update `balsee.com`.

Stay in the terminal until it finishes. A successful run prints, in order:

- `Deploying to App "balsee"`
- `Files uploaded`
- `DeploymentID … created in Environment production!`
- `Visit: https://balsee.amplify.app`
- `Built`, then `Deployed`, then `Deployment succeeded`
- `https://balsee.amplify.app answers 200`

The build usually takes under a minute. The `Monitor` URL in the output opens that deployment in the Amplify console:

```text
https://ap-south-1.console.aws.amazon.com/amplifygen3/apps/balsee/deployments/production/<deployment-id>
```

### 4. Check the live site

Open https://balsee.amplify.app and hard-refresh. Then open https://balsee.com and https://www.balsee.com. All three serve the production environment you just deployed.

If the Amplify URL is the new build and a custom domain still shows the previous one, wait a short time and refresh again. The domains are attached to this app. A publish does not require a Namecheap change.

### When something fails

| What you see | What to do |
| --- | --- |
| `aws: error: argument command: Invalid choice` and the command was `amplifygen3` | The shell is using AWS CLI version 1. Use the version 2 executable from step 1. |
| `Profile 'default' is already configured with Access Key credentials` | Sign in with `--profile balsee`, as in step 2. |
| `No Windows console found` during login | Set the region first with `aws configure set region ap-south-1 --profile balsee`, then run login again. |
| `Unable to locate credentials` or `InvalidClientTokenId` | The `balsee` session expired. Run step 2 again. |
| The command deploys, but the public site did not change | Confirm the output says `Environment production` and `Deployment succeeded`. A `preview` deployment does not update `balsee.com`. |

## Session handoff

Written 7 December 2026, to pick up the next time the shop is opened.

What is done:

- Local `main` is ahead of GitHub. `5a014df` is the last commit on https://github.com/SKB-Letscode/BalSee. Later local commits add the couple lockup and then paint its field to the page cream. A GitHub push has not been made for those commits. A GitHub push does not publish the site.
- Amplify production deployment `ebqkc2nue1` is the live site. It serves the couple lockup on the page cream. https://balsee.amplify.app, https://balsee.com, and https://www.balsee.com answer that environment. Follow [Publish manually](#publish-manually). A GitHub push does not publish.
- The lockup is `public/brand/balsee-lockup.png`. The field is `#F6F3EB`, the page background, and the image is served without optimization so that color stays exact. It is the homepage emblem, the footer, and the source of `src/app/icon.png`. The header and the mobile menu stay the text link **BalSee**. `public/brand/balsee-couture.jpg` is the original artwork. `public/brand/balsee-couture.png` is the previous gold emblem and is no longer used. `public/brand/balsee-wordmark-menu.png` is unused.
- The homepage hero is a lookbook of three photos chosen at random from `public/home/slide-01.jpg` through `slide-08.jpg` (`src/components/home-collage.tsx`). One portrait is full height. Two smaller frames sit beside it. On a phone the portrait is on top and the other two sit side by side under it. From `sm` up the block is `640px` tall. The caption reads “Worn · the same pant, out the door.” The house `Look` drawings remain below the hero.
- Homepage copy treats the harem as the modern ease of a panchakacham: a low seat, a full thigh, a soft waist, and a cuff, for hatha, yin, restorative work, and the walk home. Headings stay on one line. On a phone the emblem is centered; from `lg` it lines up with the headline.
- Add to bag is still paused. Choosing a size opens an under-construction notice and does not put the piece in the bag.
- Production still has no `DATABASE_URL` and no `STUDIO_KEY`. The live catalog is the sample drop in memory. The public studio stays locked.

How to continue:

1. Local shop: from `c:\Work\Balsee`, `npm install` if `node_modules` is missing, then `npm run dev`. The dev server in this session was http://localhost:3000. A `STUDIO_KEY` of at least 12 characters is only for that process. The one used here, `local-studio-dev`, was not stored.
2. Publish from this PC with [Publish manually](#publish-manually). AWS CLI version 2 is at `%LOCALAPPDATA%\awscliv2\Amazon\AWSCLIV2\aws.exe` because the system CLI is version 1 and the MSI install is blocked. Sign in with `aws login --profile balsee --region ap-south-1`. That profile is the account root of `237301619295`. The session expires, so sign in again if `aws sts get-caller-identity --profile balsee` fails. Deploy with `--env production`.
3. Lift the add-to-bag pause in `src/components/add-to-bag.tsx` when reserving should work. The previous behavior called `useBag().add` and confirmed the size in a short message.
4. Decide on a real database before studio edits or reserves need to survive a restart. Set `DATABASE_URL` and a `STUDIO_KEY` of at least 12 characters in the Amplify production environment. Keep both out of git.
5. Replace the account-root login with an IAM user that can deploy this Amplify app.
6. The local shop at http://localhost:3000 and production deployment `ebqkc2nue1` both show the couple lockup on the page cream.
