import { setupWorker } from "msw/browser";

import { config } from "../config";
import { handlers } from "./handlers";

export const worker = setupWorker(...handlers);

export async function startMockApi(): Promise<void> {
  if (!config.enableMocks) return;
  if (typeof window === "undefined") return;

  await worker.start({
    onUnhandledRequest(request, print) {
      const url = new URL(request.url);
      if (!url.pathname.startsWith(config.apiUrl)) return;
      print.warning();
    },
    quiet: false,
    serviceWorker: { url: "/mockServiceWorker.js" },
  });

  // eslint-disable-next-line no-console
  console.info(
    `%c[mock api]%c serving fixtures at ${config.apiUrl} — set VITE_ENABLE_MOCKS=false to hit the real backend`,
    "color:#7c9cbf;font-weight:700",
    "color:inherit",
  );
}
