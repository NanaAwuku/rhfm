import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";

async function main() {
  if (import.meta.env.VITE_ENABLE_MOCKS === "true") {
    const { startMockApi } = await import("@rhfm/api/mocks");
    await startMockApi();
  }

  startTransition(() => {
    hydrateRoot(
      document,
      <StrictMode>
        <HydratedRouter />
      </StrictMode>,
    );
  });
}

void main();
