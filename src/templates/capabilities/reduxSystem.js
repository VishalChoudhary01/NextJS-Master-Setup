import { ext, componentExt } from "../../core/files.js";
import { capitalize } from "../helpers.js";

function reduxSystem(config) {
  const source = ext(config.language);
  const component = componentExt(config.language);
  const features =
    config.projectType === "dashboard"
      ? config.dashboardFeatures.length
        ? config.dashboardFeatures
        : ["ui"]
      : ["ui"];
  const imports = features
    .map(
      (feature) =>
        `import ${feature}Reducer from "@/features/${feature}/${feature}.slice";`,
    )
    .join("\n");
  const entries = features
    .map((feature) => `    ${feature}: ${feature}Reducer,`)
    .join("\n");

  const store =
    config.language === "ts"
      ? `import { configureStore } from "@reduxjs/toolkit";\nimport rootReducer from "./root-reducer";\n\nexport const makeStore = () => configureStore({ reducer: rootReducer });\n\nexport type AppStore = ReturnType<typeof makeStore>;\nexport type RootState = ReturnType<AppStore["getState"]>;\nexport type AppDispatch = AppStore["dispatch"];\n`
      : `import { configureStore } from "@reduxjs/toolkit";\nimport rootReducer from "./root-reducer";\n\nexport const makeStore = () => configureStore({ reducer: rootReducer });\n`;

  const hooks =
    config.language === "ts"
      ? `import { useDispatch, useSelector, useStore } from "react-redux";\nimport type { AppDispatch, AppStore, RootState } from "./store";\n\nexport const useAppDispatch = useDispatch.withTypes<AppDispatch>();\nexport const useAppSelector = useSelector.withTypes<RootState>();\nexport const useAppStore = useStore.withTypes<AppStore>();\n`
      : `import { useDispatch, useSelector, useStore } from "react-redux";\n\nexport const useAppDispatch = useDispatch;\nexport const useAppSelector = useSelector;\nexport const useAppStore = useStore;\n`;

  const providerTypes =
    config.language === "ts"
      ? `import type { ReactNode } from "react";\n\ntype StoreProviderProps = {\n  children: ReactNode;\n};\n\n`
      : "";

  const featureSlices = Object.fromEntries(
    features.map((feature) => [
      feature,
      config.language === "ts"
        ? `import { createSlice } from "@reduxjs/toolkit";\n\ninterface ${capitalize(feature)}State {\n  status: "idle" | "ready";\n}\n\nconst initialState: ${capitalize(feature)}State = { status: "idle" };\n\nconst ${feature}Slice = createSlice({\n  name: "${feature}",\n  initialState,\n  reducers: {},\n});\n\nexport default ${feature}Slice.reducer;\n`
        : `import { createSlice } from "@reduxjs/toolkit";\n\nconst initialState = { status: "idle" };\n\nconst ${feature}Slice = createSlice({\n  name: "${feature}",\n  initialState,\n  reducers: {},\n});\n\nexport default ${feature}Slice.reducer;\n`,
    ]),
  );

  return {
    source,
    component,
    features,
    store,
    rootReducer: `import { combineReducers } from "@reduxjs/toolkit";\n${imports}\n\nconst rootReducer = combineReducers({\n${entries}\n});\n\nexport default rootReducer;\n`,
    hooks,
    provider: `"use client";\n\nimport { useState } from "react";\nimport { Provider } from "react-redux";\nimport { makeStore } from "./store";\n\n${providerTypes}export function StoreProvider({ children }${
      config.language === "ts" ? ": StoreProviderProps" : ""
    }) {\n  const [store] = useState(makeStore);\n  return <Provider store={store}>{children}</Provider>;\n}\n`,
    index: `export { makeStore } from "./store";\nexport * from "./hooks";\nexport { StoreProvider } from "./provider";\n`,
    featureSlices,
  };
}


export { reduxSystem };
