# Customization Guide

This guide explains how to adapt the Bangladesh Ops Calendar for other teams, timelines, therapeutic areas, countries, or campaign planning workflows.

## 1. Change Calendar Dates

The visible months are controlled in `renderer.js`:

```js
const FY_MONTHS = [
  {y:2026,m:6},
  {y:2026,m:7}
];
```

JavaScript months are zero-based:

- January is `0`
- February is `1`
- July is `6`
- December is `11`

To add or remove months, edit the `FY_MONTHS` array and rebuild or restart the app.

## 2. Add Or Edit Events

Calendar events are loaded from:

```text
bangladesh_holidays_FY2026-27.ics
```

Each event uses this format:

```ics
BEGIN:VEVENT
DTSTART;VALUE=DATE:20270407
DTEND;VALUE=DATE:20270408
SUMMARY:World Health Day
UID:mkt-20270407-world-health-day@ops.bd
END:VEVENT
```

Rules:

- Use `YYYYMMDD` for dates.
- For single-day events, `DTEND` should be the next day.
- Keep each `UID` unique.
- Use clear `SUMMARY` text because that is what appears in the calendar cell.

The app combines multiple events on the same day with `/`, so a public holiday and a marketing observance can coexist.

## 3. Add Events For Another Country Or Therapy Area

You can replace the ICS file with a different event calendar.

Examples:

- Diabetes-focused campaign calendar.
- Cardiology awareness calendar.
- Pediatric brand calendar.
- Country-specific holiday calendar.
- Doctor engagement calendar by specialty.

Keep the filename as `bangladesh_holidays_FY2026-27.ics`, or update `icsPath` in `main.js`.

## 4. Customize User Cards

User-added cards are saved in:

```text
calendar-cards.json
```

The card data shape is:

```json
{
  "version": 1,
  "cards": {
    "2027-04-07": [
      {
        "id": "unique-id",
        "text": "Card text",
        "createdAt": "2026-06-01T00:00:00.000Z"
      }
    ]
  }
}
```

To add richer cards, update `renderer.js` and the JSON shape. Useful additions could include:

- `brand`
- `therapyArea`
- `priority`
- `owner`
- `status`
- `channel`
- `budget`

Example:

```json
{
  "id": "card-001",
  "text": "Doctor dinner reminder",
  "brand": "Brand A",
  "therapyArea": "Cardiology",
  "priority": "High",
  "status": "Draft",
  "createdAt": "2026-06-01T00:00:00.000Z"
}
```

## 5. Change Where JSON Is Saved

The save path is defined in `main.js`:

```js
const dataDir = app.isPackaged ? path.dirname(app.getPath('exe')) : appDir;
const dataPath = path.join(dataDir, 'calendar-cards.json');
```

Current behavior:

- Development mode: saves in the project directory.
- Packaged app: saves beside the `.exe`.

To save in the user profile instead, use:

```js
const dataDir = app.getPath('userData');
```

That is safer for installed apps, but less visible to non-technical users.

## 6. Change The Look And Feel

Most styling lives in the `<style>` block inside:

```text
bangladesh_ops_calendar_fy2026_27.html
```

Important CSS variables:

```css
--todoist-red: #dc4c3e;
--todoist-red-soft: #fff1ef;
--todoist-ink: #202020;
--todoist-muted: #6f6b66;
--todoist-line: #ece7e2;
```

To match a brand, replace these variables with your brand palette.

Useful sections to edit:

- `.cal-wrap`: main app shell.
- `.month-btn`: month navigation.
- `.cal-cell`: calendar day cells.
- `.cell-holiday-label`: imported event label.
- `.day-card-chip`: user-card preview in a date cell.
- `.card-panel`: right-side card editor.

## 7. Change App Name

Update `package.json`:

```json
{
  "name": "bangladesh-ops-calendar",
  "scripts": {
    "pack": "electron-packager . BangladeshOpsCalendar --platform=win32 --arch=x64 --out=dist --overwrite --ignore=\"^/dist($|/)\""
  }
}
```

Change `BangladeshOpsCalendar` in the `pack` script to the desired app name.

## 8. Add A Custom Icon

Place an `.ico` file in the project root, for example:

```text
app-icon.ico
```

Then update the pack script:

```json
"pack": "electron-packager . BangladeshOpsCalendar --platform=win32 --arch=x64 --out=dist --overwrite --icon=app-icon.ico --ignore=\"^/dist($|/)\""
```

Run:

```powershell
npm.cmd run pack
```

## 9. Build And Distribute

Build the app:

```powershell
npm.cmd run pack
```

Distribute the generated folder:

```text
dist/BangladeshOpsCalendar-win32-x64/
```

Do not distribute only the `.exe`; it needs the supporting Electron files beside it.

For GitHub distribution, attach the zipped `BangladeshOpsCalendar-win32-x64` folder to a GitHub Release.

## 10. Suggested Enhancements

Possible future improvements:

- Search cards and events.
- Filter by brand or therapy area.
- Export selected month to PDF.
- Add event categories and color tags.
- Import multiple ICS files.
- Add card editing, not just delete/recreate.
- Add recurring campaign reminders.
- Add password-free local backup and restore.
