import { ext, componentExt } from "../../core/files.js";

function queryProvider(config) {
  const types =
    config.language === "ts"
      ? `import type { ReactNode } from "react";\n\ntype QueryProviderProps = { children: ReactNode };\n\n`
      : "";
  return `"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
${types}
export function QueryProvider({ children }${
    config.language === "ts" ? ": QueryProviderProps" : ""
  }) {
  const [queryClient] = useState(() => new QueryClient());

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
`;
}


export { queryProvider };
