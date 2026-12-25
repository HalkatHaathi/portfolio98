# Hologram extension

Shows the YouTube / YouTube Music video you are playing on the site's hologram. Sharing is off until you switch it on; private windows are never read.

Anything you play in youtube.com or music.youtube.com while sharing is on is public, unlisted videos included.

## Once, on Vercel
1. In the project, add a **Redis** database (Storage tab, free plan) and connect it. The project needs the `REDIS_URL` variable it gives you.
2. Add an environment variable `HOLO_KEY`: any long random text (`openssl rand -hex 24`).
3. Redeploy.

## Once, in Chrome (or Edge, Brave, Arc)
1. Open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and pick this folder.
2. Reload any YouTube tabs that were already open.
3. Click the extension, paste the same key, tick the box.

On a custom domain, add it to `host_permissions` in `manifest.json`. To try it locally, set Site to `http://localhost:5199` and use the key in `.env.local`.
