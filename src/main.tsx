import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { setupMockApi } from "@/api/client";
import "./index.css";

async function bootstrap() {
  await setupMockApi();
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

void bootstrap();

