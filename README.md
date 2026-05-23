# Browser Text Editor

A modern, lightweight, fully browser-based text editor with robust offline persistence, designed to work directly from your browser without requiring a backend server. Built with React, Vite, Tailwind CSS, and Monaco Editor.

## 🚀 Features

- **Local Persistence**: All files, content, and editor settings are saved to your browser's IndexedDB. Your data survives page refreshes, browser restarts, and accidental tab closures.
- **Multi-File Support**: Edit multiple files simultaneously using a sleek tabbed interface.
- **Revision History**: Automatically tracks versions of your files locally with undo/redo capabilities, plus a clear visual history timeline that can be paused or cleared manually.
- **Import & Export**:
  - Drag and drop text files anywhere on the screen.
  - Upload text from your device.
  - Instant direct export as standard `.txt` files.
  - Export capabilities for `.pdf` document generation and native printing.
- **Customizable Editor Options**:
  - Theme switching (Light / Dark / System).
  - Adjustable font family and font size.
  - Word wrapping and line-number toggles.
- **Fully Offline**: Works perfectly offline once loaded.
- **Static Export Compatible**: Optimally configured for zero-server deployments such as GitHub Pages.
- **Production-Ready SEO**: Implemented top-to-bottom Open Graph metadata, semantic markup, full ARIA coverage, and structured JSON-LD data.

## 📸 Screenshots

*(Replace this section with screenshots of your application running locally)*
- **[Placeholder: Main Editor View]**
- **[Placeholder: Dark Theme & Revision Sidebar]**
- **[Placeholder: Export and PDF Modal]**

## 💻 Technology Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS v4
- **Editor Core**: Monaco Editor (`@monaco-editor/react`)
- **State Management**: Zustand
- **Local Persistence**: IndexedDB (`idb-keyval`)
- **Icons**: Lucide React
- **Package Manager**: pnpm

## 💾 Storage Architecture

The application requires no backend or database. It connects entirely to the frontend browser storage layer. It utilizes `idb-keyval`—a lightweight promise-based wrapper around IndexedDB—to save changes dynamically with aggressive debounce controls to optimize performance and prevent unnecessary disk writes. 

Files are structured independently from active settings and local history states, enabling robust crash recovery.

## 🛠️ Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/browser-text-editor.git
   cd browser-text-editor
   ```

2. **Install dependencies using pnpm**
   ```bash
   pnpm install
   ```

3. **Start the development server**
   ```bash
   pnpm run dev
   ```

The application will launch on `http://localhost:3000` (or `5173` depending on Vite configuration).

## 🌍 GitHub Pages Deployment

The application is pre-configured with a `.github/workflows/deploy.yml` workflow for seamless, automated deployment to GitHub Pages.

1. Navigate to your GitHub repository **Settings**.
2. Go to **Pages** located in the sidebar.
3. Under **Build and deployment**, ensure the source is set to **GitHub Actions**.
4. Push your local repository to the `main` branch. 
5. The supplied workflow will run, install dependencies via `pnpm`, build standard static assets, and deploy smoothly directly to GitHub Pages.

### Advanced Base Path Handling
If hosting in a sub-directory, `vite.config.ts` handles relative paths correctly out-of-the-box (`base: './'`).

## ♿ Accessibility

The application interface follows accessible rendering standards where technically feasible:
- Strict ARIA attributes corresponding to complex editor views.
- Contrast verification standardizing to AA compliance for readable coding.
- Logical focal flows scaling safely for magnification and keyboard-only layouts.

## 🤝 Contribution Guidelines

We welcome contributions, particularly those prioritizing speed and robust execution within standard browser API restrictions. Please open an Issue detailing any feature propositions prior to merging Pull Requests. 

1. Fork the Project.
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the Branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

## 📄 License

Distributed under the MIT License.
