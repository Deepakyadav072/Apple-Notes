# Apple Notes-Style React Notes App

Responsive notes management web application inspired by Apple Notes / Evernote.

Users can create, view, edit, delete, and categorize notes. Notes are initially loaded from a static `notes.json` file and all changes are persisted in `localStorage`.

## Tech Stack

- **React 18** via CDN (no build step required)
- **Vanilla CSS** for styling (responsive layout)
- **dayjs** for date formatting
- **LocalStorage** for persistence
- Static **JSON** file (`notes.json`) as initial seed data

> Note: No bundler or Node.js runtime is required to run this project. It is a pure static front-end app and can be hosted on GitHub Pages, Netlify, Vercel, or any static hosting.

## Features

- **Sidebar categories**
  - All Notes
  - Work
  - Personal
  - Ideas
  - Others
- **Responsive layout**
  - Sidebar on the left for desktop, stacked for mobile
  - Notes displayed as cards in a responsive grid
- **Create notes**
  - Title, description, category, and creation timestamp
  - Uses a modal popup form
- **Edit & delete notes**
  - Click a note card to open it in the modal for editing
  - Delete button with confirmation dialog
- **Category filtering**
  - Filter notes by category from the sidebar
- **Search**
  - Search across titles and descriptions
- **Data handling**
  - Load initial notes from `notes.json`
  - Persist all subsequent changes in `localStorage`
- **Duplicate title handling**
  - If multiple notes share the same title in the same category:
    - New notes will automatically get numbered: `Title`, `Title (1)`, `Title (2)`, ...
    - Notes in such groups show a **"Duplicate title"** badge on the card

## Project Structure

```text
Apple notes/
├── index.html      # Entry HTML file, mounts React app and loads scripts
├── app.js          # React components and app logic (CRUD, filters, storage)
├── style.css       # Styling, layout, and responsiveness
├── notes.json      # Static initial notes data
└── README.md       # Documentation
```

## How It Works

1. **On first load**
   - The app tries to read notes from `localStorage` under the key `notes-app-data-v1`.
   - If nothing is stored, it fetches `notes.json` and uses that as the initial dataset.

2. **On any change (create/edit/delete)**
   - Notes state is updated in React.
   - The entire notes array is serialized into JSON and stored back to `localStorage`.

3. **Duplicate titles**
   - When saving a note, the app checks for notes in the **same category** with the same title.
   - If there is a clash, the title is automatically renamed to `Title (1)`, `Title (2)`, etc.
   - Additionally, any category+title combination that appears more than once shows a **"Duplicate title"** badge.

## Running the Project Locally

No build tools are needed.

- **Option 1 (double-click)**
  - Navigate to the `Apple notes` folder.
  - Double-click `index.html` to open it in your browser.

- **Option 2 (simple static server – recommended for development)**
  - If you have Python 3 installed:

    ```bash
    # In the Apple notes directory
    python -m http.server 8000
    ```

  - Then open `http://localhost:8000` in your browser.

## Git & GitHub Setup

1. **Initialize Git (if not already)**

   ```bash
   git init
   git add .
   git commit -m "Initial notes app MVP"
   ```

2. **Create a GitHub repository**
   - Go to GitHub and create a new repo (e.g. `apple-notes-react`).
   - Follow GitHub's instructions to add it as a remote:

   ```bash
   git remote add origin https://github.com/<your-username>/apple-notes-react.git
   git branch -M main
   git push -u origin main
   ```

## Deployment

This is a static site, so any static hosting platform works.

### 1. GitHub Pages

1. Push code to GitHub (see above).
2. In your GitHub repo, go to **Settings → Pages**.
3. Under **Source**, select the `main` branch and `/ (root)` folder.
4. Save. GitHub will build and give you a public URL.

> Note: Because this app uses relative paths (like `./notes.json`), it will work correctly on GitHub Pages when served from the repository root.

### 2. Netlify

1. Go to Netlify and click **Add new site → Import an existing project**.
2. Connect your GitHub repository.
3. Set build settings:
   - **Build command:** (leave empty, no build step required)
   - **Publish directory:** `.`
4. Deploy. Netlify will provide a live URL.

### 3. Vercel

1. Go to Vercel and create a new project from your GitHub repo.
2. In project settings, set:
   - **Framework preset:** `Other`
   - **Build command:** (leave empty) or `true`
   - **Output directory:** `.`
3. Deploy and use the generated URL.

## Scripts (Optional Helper Commands)

Although no Node setup is required, if you prefer you can add a simple `package.json` with a dev script to run a static server (e.g., using `serve` or `http-server`). This is optional and not necessary for deployment.

Example (optional):

```json
{
  "scripts": {
    "start": "npx serve ."
  }
}
```

Then run:

```bash
npm run start
```

## Notes & Limitations

- This is an MVP focused on the assignment requirements:
  - Responsive UI
  - Category filtering
  - CRUD operations
  - `localStorage` persistence
  - Duplicate title management
- There is no backend; everything runs in the browser.

## Next Steps / Possible Enhancements

- Add rich-text formatting for notes
- Add pin / favorite functionality
- Add dark/light theme toggle
- Integrate a real backend or cloud sync
