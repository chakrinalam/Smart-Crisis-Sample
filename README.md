# AquaSmart

AquaSmart is a small local web app for reporting water crisis complaints and managing them by role. It includes dashboards for citizens, NGOs, authorities, and an administrator. App data is saved in `data.json` when you use the included Node server.

## Requirements

- Node.js (version 18 or newer)
- A web browser

There are no external packages to install.

## Run the app

1. Open a terminal in this project folder.
2. Start the server. In PowerShell on Windows, use `npm.cmd start`:

   ```bash
   npm.cmd start
   ```

   On macOS or Linux, use `npm start`. You can also run `node server.js` on any system.

3. Open [http://localhost:8000](http://localhost:8000) in your browser.
4. To stop the server, press `Ctrl+C` in the terminal.

If port 8000 is already in use, set another port before starting the server:

```bash
# Windows PowerShell
$env:PORT = 8001
npm start

# macOS or Linux
PORT=8001 npm start
```

Then open `http://localhost:8001`.

## Demo accounts

All demo accounts use the password `password`.

| Role | Username |
| --- | --- |
| Administrator | `admin` |
| Authority | `authority1` |
| NGO | `ngo1` |
| Citizen | `citizen1` |

You can also create an account from the sign-in page. The app stores demo passwords in a local JSON file, so use it only for local demonstration and do not put real or sensitive information into it.

## Project files

- `index.html` — sign-in and registration page
- `admin.html`, `authority.html`, `ngo.html`, `citizen.html` — role dashboards
- `css/style.css` — page styling
- `js/` — app, login, and dashboard behavior
- `server.js` — local web server and data API
- `data.json` — local demo accounts and app data
