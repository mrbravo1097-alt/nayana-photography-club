# Nayana Photography Club — Free Hosting Package

This package is designed around the requested workflow:

- Professional gallery inspired by the supplied PhotoClub screenshot
- Public visitors do NOT need an account
- Public visitors can upload photographs
- Upload limit: 25 MB
- Upload form collects creator name, title, category and caption/idea
- Public photos can be liked, commented on, shared and downloaded
- Only the administrator can add/remove events and tutorials or delete photos
- Uploaded images are stored in the supplied Google Drive folder
- Upload metadata, comments, likes and club content are stored in a Google Sheet inside that Drive folder
- Frontend is designed for Cloudflare Pages
- `/api/*` is proxied through a Cloudflare Pages Function to avoid browser CORS problems

## Important security note

Do NOT put the admin password in `app.js`, `index.html`, or `admin.html`. The admin credentials belong in Google Apps Script Script Properties. This package intentionally does not expose the password in public frontend code.

## 1. Google Drive / Apps Script backend

Your supplied Drive folder ID is:

`1T4DSp3w4HrcZZcXCQWkej7v3r-GzEjur`

1. Open Google Apps Script.
2. Create a new standalone project.
3. Copy `apps-script/Code.gs` into the editor.
4. Open Project Settings → Script Properties.
5. Add:
   - `DRIVE_FOLDER_ID` = `1T4DSp3w4HrcZZcXCQWkej7v3r-GzEjur`
   - `ADMIN_USERNAME` = your private admin ID
   - `ADMIN_PASSWORD` = your private admin password
6. Add the `appsscript.json` settings from this package if the editor allows manifest editing.
7. Run `setup()` once and authorize Drive/Sheets access.
8. Deploy → New deployment → Web app.
9. Execute as: **Me**
10. Who has access: **Anyone**
11. Copy the `/exec` web app URL.

Google's current web-app documentation uses Deploy → New deployment → Web app. Apps Script also has daily quotas and execution limits, so this free backend is best suited to a small/medium club rather than a huge public service.

## 2. Cloudflare Pages

Upload this package to a GitHub repository.

Create a Cloudflare Pages project and connect the repository.

Build settings for this plain HTML site:
- Framework preset: None
- Build command: leave empty
- Output directory: `/`

Then add the Pages Function from `functions/api.js`.

In Cloudflare Pages → Settings → Environment variables, add:

`APPS_SCRIPT_URL` = your Apps Script `/exec` URL

Redeploy.

## 3. Custom domain

After the Cloudflare version works, add:

`nayanaphotographyclub.store`

as the custom domain in Cloudflare.

Do NOT delete the Netlify project until the Cloudflare site and backend have been tested.

## 4. Google Drive storage behavior

Every public upload creates:
- one image file in your supplied Drive folder
- one metadata row in `NayanaClubData` spreadsheet in the same folder

The spreadsheet contains:
- Photos
- Comments
- Likes
- Events
- Tutorials

## 5. 25 MB upload warning

The frontend and backend reject files above 25 MB. A 25 MB upload is close to the practical limits of a browser-to-Apps-Script base64 workflow, so if large uploads become unreliable, the next upgrade should be direct resumable storage rather than increasing the limit.

## 6. Admin

Open:

`/admin.html`

The browser stores only a temporary session token after a successful login. The actual admin password is checked by Apps Script and is not sent to the public site.

## 7. Replace demo images

The `assets` folder contains demo artwork. Replace these with your own club images while keeping the same filenames, or update the demo data in `app.js`.

## 8. Current free-plan caveat

Cloudflare Pages currently has a Free plan with 500 builds/month and a 20,000-file site limit. Cloudflare Workers/Pages Functions also have a free daily request allowance. Google Apps Script has service quotas and execution limits. For a growing photography club, storage—not website hosting—is likely to become the first constraint.
