import type { Config } from "@react-router/dev/config";

const base = process.env.ADMIN_BASE ?? "/";

export default {
  ssr: false,
  basename: base,
} satisfies Config;
