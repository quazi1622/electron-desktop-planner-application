# Bangladesh Ops Calendar

A local-first desktop event planner for Bangladesh pharmaceutical and healthcare marketing teams. The app runs on Windows through Electron, loads calendar events from an `.ics` file, and saves user-added planning cards to a local JSON file outside the browser.

## What It Does

- Shows a fiscal-year operations calendar from July 2026 through July 2027.
- Auto-loads healthcare, public-holiday, and marketing observances from `bangladesh_holidays_FY2026-27.ics`.
- Lets users select a date and add text cards for campaign notes, doctor engagement ideas, brand reminders, and emotional touchpoints.
- Saves cards automatically to `calendar-cards.json`.
- Runs locally as a desktop app. No server, cloud database, or internet connection is required after installation.
- Includes a Todoist-inspired UI with clean cards, soft borders, red accents, and compact month navigation.

## Tech Stack

- **Electron**: Desktop application wrapper.
- **Chromium Renderer**: Runs the calendar UI.
- **Node.js**: Handles local file reads/writes in the Electron main process.
- **HTML/CSS/JavaScript**: Calendar interface and interaction logic.
- **ICS/iCalendar**: Source format for holiday and observance events.
- **JSON**: Local storage format for user-created cards.
- **electron-packager**: Builds a Windows `.exe` app folder.

## Project Structure

```text
.
|-- bangladesh_ops_calendar_fy2026_27.html  # Main UI shell and styles
|-- bangladesh_holidays_FY2026-27.ics       # Calendar event source
|-- calendar-cards.example.json             # Example user-card data format
|-- main.js                                 # Electron main process and filesystem persistence
|-- preload.js                              # Secure bridge between renderer and Electron APIs
|-- renderer.js                             # Calendar rendering, cards UI, autosave logic
|-- package.json                            # Scripts and dependencies
`-- package-lock.json                       # Locked dependency versions
```

Generated/local files are intentionally ignored:

- `node_modules/`
- `dist/`
- `calendar-cards.json`

## Running Locally

Install dependencies:

```powershell
npm.cmd install
```

Start the app in development mode:

```powershell
npm.cmd start
```

Build a clickable Windows app folder:

```powershell
npm.cmd run pack
```

After packaging, launch:

```text
dist/BangladeshOpsCalendar-win32-x64/BangladeshOpsCalendar.exe
```

Keep the full `BangladeshOpsCalendar-win32-x64` folder together. Electron apps need the `.exe` and the supporting files beside it.

## Local Data Storage

The app stores user-created cards in `calendar-cards.json`.

In development mode, the file is created in the project directory.

In the packaged `.exe` build, the file is created beside `BangladeshOpsCalendar.exe`, making it easy to find, back up, or share.

Example:

```json
{
  "version": 1,
  "cards": {
    "2027-05-12": [
      {
        "id": "1748772000000-a1b2c3",
        "text": "International Nurses Day: appreciation message and clinic-facing campaign note.",
        "createdAt": "2026-06-01T16:00:00.000Z"
      }
    ]
  }
}
```

## Customizing The Calendar

See [docs/CUSTOMIZATION.md](docs/CUSTOMIZATION.md) for detailed customization guidance.

Common changes include:

- Editing event dates in the `.ics` file.
- Changing the fiscal timeline in `renderer.js`.
- Updating labels and UI copy in the HTML file.
- Adjusting colors, spacing, and card styles in the CSS.
- Replacing the app icon before packaging.
- Changing where JSON data is saved.

## Security Model

The app uses Electron with:

- `contextIsolation: true`
- `nodeIntegration: false`
- a narrow `preload.js` bridge

The browser UI cannot directly access the full filesystem. It can only call the specific calendar storage functions exposed through `window.calendarStore`.

## Notes On GitHub Releases

The packaged `.exe` is large because Electron bundles Chromium. Keep `dist/` and generated `.zip` files out of normal Git commits.

To distribute the app:

1. Run `npm.cmd run pack`.
2. Zip the full `dist/BangladeshOpsCalendar-win32-x64/` folder.
3. Attach that zip to a GitHub Release.

Do not zip only `BangladeshOpsCalendar.exe`; the app needs the supporting files in the same folder.

GitHub repositories have a normal per-file limit of 100 MB. The generated `.exe` is larger than that, and the zipped app folder may also exceed that limit. GitHub Releases are the right place for distributable binaries.
