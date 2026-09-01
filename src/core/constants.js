const VERSION = "0.4.0";

const INSTALL_TIMEOUT_MS = Number(
  process.env.NEXTJS_MASTER_SETUP_INSTALL_TIMEOUT_MS || 12 * 60 * 1000,
);

const COMMAND_TIMEOUT_MS = Number(
  process.env.NEXTJS_MASTER_SETUP_COMMAND_TIMEOUT_MS || 5 * 60 * 1000,
);

const REGISTRY_TIMEOUT_MS = 15_000;
const HEARTBEAT_MS = 15_000;
const QUIET_WARNING_MS = 45_000;

const MANAGED_PACKAGES = new Set([
  "eslint",
  "eslint-config-next",
  "@biomejs/biome",
  "tailwindcss",
  "@tailwindcss/postcss",
  "babel-plugin-react-compiler",
  "motion",
  "lenis",
  "next-themes",
  "@reduxjs/toolkit",
  "react-redux",
  "@tanstack/react-query",
  "zustand",
  "react-hook-form",
  "zod",
  "@hookform/resolvers",
  "lucide-react",
  "react-icons",
  "clsx",
  "tailwind-merge",
  "class-variance-authority",
  "@radix-ui/react-slot",
  "@radix-ui/react-separator",
]);

const PINNED_DIST_TAGS = {
  eslint: "maintenance",
};

export {
  VERSION,
  INSTALL_TIMEOUT_MS,
  COMMAND_TIMEOUT_MS,
  REGISTRY_TIMEOUT_MS,
  HEARTBEAT_MS,
  QUIET_WARNING_MS,
  MANAGED_PACKAGES,
  PINNED_DIST_TAGS,
};
