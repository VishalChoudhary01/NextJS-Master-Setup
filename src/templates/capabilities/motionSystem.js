import { ext, componentExt } from "../../core/files.js";

function motionSystem(config) {
  const source = ext(config.language);
  const component = componentExt(config.language);
  const types =
    config.language === "ts"
      ? `\nimport type { ReactNode } from "react";\n\ntype RevealProps = {\n  children: ReactNode;\n  className?: string;\n  delay?: number;\n};\n`
      : "";

  return {
    variants: `export const fadeUp = {\n  hidden: { opacity: 0, y: 24 },\n  visible: { opacity: 1, y: 0 },\n};\n\nexport const fadeIn = {\n  hidden: { opacity: 0 },\n  visible: { opacity: 1 },\n};\n`,
    transitions: `export const defaultTransition = {\n  duration: 0.5,\n};\n`,
    presets: `export { fadeUp, fadeIn } from "./variants";\nexport { defaultTransition } from "./transitions";\n`,
    index: `export * from "./variants";\nexport * from "./transitions";\nexport * from "./presets";\n`,
    reveal: `"use client";

import { motion } from "motion/react";
import { fadeUp, defaultTransition } from "@/lib/motion";
${types}
export function Reveal({ children, className = "", delay = 0 }${
      config.language === "ts" ? ": RevealProps" : ""
    }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={fadeUp}
      transition={{ duration: defaultTransition.duration, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
`,
    source,
    component,
  };
}


export { motionSystem };
