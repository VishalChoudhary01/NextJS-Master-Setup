import { ext, componentExt } from "../../core/files.js";

function zustandSystem(config) {
  const source = ext(config.language);

  const store =
    config.language === "ts"
      ? `import { create } from "zustand";\n\ntype AppState = {\n  count: number;\n  increment: () => void;\n  decrement: () => void;\n};\n\nexport const useAppStore = create<AppState>((set) => ({\n  count: 0,\n  increment: () => set((state) => ({ count: state.count + 1 })),\n  decrement: () => set((state) => ({ count: state.count - 1 })),\n}));\n`
      : `import { create } from "zustand";\n\nexport const useAppStore = create((set) => ({\n  count: 0,\n  increment: () => set((state) => ({ count: state.count + 1 })),\n  decrement: () => set((state) => ({ count: state.count - 1 })),\n}));\n`;

  const index = `export { useAppStore } from "./app-store";\n`;

  return { source, store, index };
}


export { zustandSystem };
