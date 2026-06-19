# CMS Admin Bot

A Playwright-based starter bot for repetitive CMS admin work. It is designed to be safe by default: tasks run in dry-run mode unless you pass `--commit`.

## Setup

```powershell
npm install
npx playwright install chromium
Copy-Item .env.example .env
Copy-Item config\bot.config.example.json config\bot.config.json
```

Edit `.env`:

```env
CMS_BASE_URL=https://your-site.example/admin
CMS_LOGIN_URL=https://your-site.example/admin/login
```

Edit `config/bot.config.json` with the routes and selectors for your CMS.

## First Run

Save an authenticated CMS session:

```powershell
npm run login
```

Verify the bot can open the admin with that saved session:

```powershell
npm run task -- verify-access
```

Run the example archive task without making changes:

```powershell
npm run task -- archive-drafts-from-list --limit 3
```

Allow real changes only when the dry-run output looks right:

```powershell
npm run task -- archive-drafts-from-list --commit --limit 3
```

## Add a New Task

1. Create a new file in `src/tasks`.
2. Export a `BotTask` with a unique `name`.
3. Register it in `src/tasks/index.ts`.
4. Run it first without `--commit`.

## Git

This folder is a local git repo. To push it to GitHub or another remote:

```powershell
git remote add origin <your-repo-url>
git branch -M main
git push -u origin main
```

## Safety Notes

- Use a dedicated CMS user with only the permissions the bot needs.
- Test against staging before production.
- Keep `.env` and `.auth` out of git.
- Prefer stable selectors such as `data-*` attributes when your CMS allows them.
- Keep MFA enabled; `npm run login` stores the post-login browser session locally.
