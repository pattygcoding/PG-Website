import React, { startTransition } from 'react';
import ReactDOM from "react-dom/client";
import App from './app/App';
import { LanguageProvider } from "@/lang/languageContext";
import { initMotionPreference } from "@/utils/motion";
import { allowChunkReload } from "@/utils/chunkRecovery";
import './index.css';

// React 19 hoists the <title> rendered by each page into <head>. index.html and
// the per-route files built by scripts/generate-og-pages.ts keep a static
// <title> for crawlers that do not run JavaScript, so drop that stale element
// before mounting and let the rendered title be the only one in the document.
document.head.querySelector("title")?.remove();

initMotionPreference();

// A new deploy can remove the hashed chunk an open tab still references.  Reload
// once to pick up the new index instead of letting the route crash to a blank page.
window.addEventListener("vite:preloadError", (event) => {
    if (allowChunkReload()) {
        event.preventDefault();
        window.location.reload();
    }
});

const root = ReactDOM.createRoot(document.getElementById("root")!);
startTransition(() => {
    root.render(
        <LanguageProvider>
            <App />
        </LanguageProvider>
    );
});
