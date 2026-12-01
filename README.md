# Balsee

Balsee is a shop for unisex harem pants, with men's and women's cuts and the tops that belong with them. Visitors search the drop, open a piece, and reserve it. The studio is where new pieces are created and published.

The public site does not take payment. A reserve stores a name, phone, city, and the pieces. The studio calls to confirm cloth and payment.

## Open in the IDE

Open `Balsee_Website.code-workspace` with Cursor or VS Code (**File → Open Workspace from File**). The window and the sidebar folder are named **Balsee_Website**. From there you can edit the shop and keep going.

## Run locally

```bash
npm install
STUDIO_KEY=choose-a-passphrase-you-keep npm run dev
```

`STUDIO_KEY` must be at least 12 characters. Without it, the catalog still loads and the studio stays locked. Do not commit the key.

Open the shop at the address printed by the dev server. The studio is at `/studio`.

Published pieces are stored in Postgres when `DATABASE_URL` is set. Locally, with that variable unset, the shop uses an in-memory database that reloads the sample drop on each start. Studio edits on a local run do not survive a restart.

## Scripts

- `npm run dev` starts the shop
- `npm run build` builds the app and applies database migrations when `DATABASE_URL` is set
- `npm run lint` runs ESLint
