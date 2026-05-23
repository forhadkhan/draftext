import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Prevent benign Monaco Editor cancellation errors from triggering unhandled rejection overlays
window.addEventListener("unhandledrejection", (event) => {
  if (
    event.reason &&
    event.reason.type === "cancelation" &&
    event.reason.msg === "operation is manually canceled"
  ) {
    event.preventDefault();
  }
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

