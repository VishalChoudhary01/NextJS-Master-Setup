import { ext, componentExt, write } from "../core/files.js";

function shadcnSelected(config, name) {
  return Boolean(
    config.useShadcn &&
      Array.isArray(config.shadcnComponents) &&
      config.shadcnComponents.includes(name),
  );
}

function shadcnComponentImport(config, names) {
  const imports = [];
  for (const name of names) {
    if (!shadcnSelected(config, name)) continue;
    const symbols = {
      button: "Button",
      card: "Card, CardContent, CardHeader, CardTitle",
      input: "Input",
      label: "Label",
      separator: "Separator",
      skeleton: "Skeleton",
    }[name];
    if (!symbols) continue;
    imports.push(
      `import { ${symbols} } from "@/components/ui/${name}";`,
    );
  }
  return imports.join("\n");
}

function templateButton(config, children, options = {}) {
  const { type = "button", className = "" } = options;
  if (shadcnSelected(config, "button")) {
    return `<Button type="${type}" className="${className}">${children}</Button>`;
  }
  const classes = config.styling === "tailwind"
    ? `inline-flex items-center justify-center gap-2 rounded-md border border-border bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 ${className}`.trim()
    : `button ${className}`.trim();
  return `<button type="${type}" className="${classes}">${children}</button>`;
}

const SHADCN_COMPONENTS = {
  button: { dependencies: ["class-variance-authority", "@radix-ui/react-slot"] },
  card: { dependencies: [] },
  input: { dependencies: [] },
  label: { dependencies: [] },
  separator: { dependencies: ["@radix-ui/react-separator"] },
  skeleton: { dependencies: [] },
};

function shadcnComponentsJson(config) {
  const aliases = {
    components: "@/components",
    utils: "@/lib/utils",
    ui: "@/components/ui",
    lib: "@/lib",
    hooks: "@/hooks",
  };

  return `${JSON.stringify({
    $schema: "https://ui.shadcn.com/schema.json",
    style: "new-york",
    rsc: true,
    tsx: config.language === "ts",
    tailwind: {
      config: "",
      css: "src/app/globals.css",
      baseColor: "neutral",
      cssVariables: true,
    },
    aliases,
    ...(config.useLucide ? { iconLibrary: "lucide" } : {}),
  }, null, 2)}\n`;
}

function shadcnUtils(config) {
  if (config.language === "ts") {
    return `import { clsx, type ClassValue } from "clsx";\nimport { twMerge } from "tailwind-merge";\n\nexport function cn(...inputs: ClassValue[]) {\n  return twMerge(clsx(inputs));\n}\n`;
  }
  return `import { clsx } from "clsx";\nimport { twMerge } from "tailwind-merge";\n\nexport function cn(...inputs) {\n  return twMerge(clsx(inputs));\n}\n`;
}

function shadcnButton(config) {
  const types = config.language === "ts"
    ? `import type { ButtonHTMLAttributes, ReactNode } from "react";\nimport { cva, type VariantProps } from "class-variance-authority";\n\nexport interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {\n  children?: ReactNode;\n  asChild?: boolean;\n}\n`
    : `import { cva } from "class-variance-authority";\n`;
  const signature = config.language === "ts"
    ? "export function Button({ className, variant, size, children, asChild = false, ...props }: ButtonProps) {"
    : "export function Button({ className, variant, size, children, asChild = false, ...props }) {";
  return `"use client";\n\n${types}import { Slot } from "@radix-ui/react-slot";\nimport { cn } from "@/lib/utils";\n\nconst buttonVariants = cva(\n  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",\n  {\n    variants: {\n      variant: {\n        default: "bg-primary text-primary-foreground hover:bg-primary/90",\n        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",\n        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",\n        ghost: "hover:bg-accent hover:text-accent-foreground",\n        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",\n      },\n      size: {\n        default: "h-10 px-4 py-2",\n        sm: "h-9 rounded-md px-3",\n        lg: "h-11 rounded-md px-8",\n      },\n    },\n    defaultVariants: { variant: "default", size: "default" },\n  },\n);\n\n${signature}\n  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...props}
      data-slot="button"
      data-variant={variant ?? "default"}
      className={cn(buttonVariants({ variant, size, className }))}
    >
      {children}
    </Comp>
  );\n}\n\nexport { buttonVariants };\n`;
}

function shadcnCard(config) {
  const types = config.language === "ts"
    ? `import type { HTMLAttributes } from "react";\n\ntype CardProps = HTMLAttributes<HTMLDivElement>;\ntype CardTitleProps = HTMLAttributes<HTMLHeadingElement>;\n`
    : "";
  return `import { cn } from "@/lib/utils";\n${types}\nexport function Card({ className, ...props }${config.language === "ts" ? ": CardProps" : ""}) {\n  return <div className={cn("rounded-xl border bg-card text-card-foreground shadow-sm", className)} {...props} />;\n}\n\nexport function CardHeader({ className, ...props }${config.language === "ts" ? ": CardProps" : ""}) {\n  return <div className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />;\n}\n\nexport function CardTitle({ className, ...props }${config.language === "ts" ? ": CardTitleProps" : ""}) {\n  return <h3 className={cn("text-2xl font-semibold leading-none tracking-tight", className)} {...props} />;\n}\n\nexport function CardContent({ className, ...props }${config.language === "ts" ? ": CardProps" : ""}) {\n  return <div className={cn("p-6 pt-0", className)} {...props} />;\n}\n`;
}

function shadcnInput(config) {
  const types = config.language === "ts"
    ? `import type { InputHTMLAttributes } from "react";\n\ntype InputProps = InputHTMLAttributes<HTMLInputElement>;\n`
    : "";
  return `import { cn } from "@/lib/utils";\n${types}\nexport function Input({ className, type = "text", ...props }${config.language === "ts" ? ": InputProps" : ""}) {\n  return <input type={type} className={cn("flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", className)} {...props} />;\n}\n`;
}

function shadcnLabel(config) {
  const types = config.language === "ts"
    ? `import type { LabelHTMLAttributes } from "react";\n\ntype LabelProps = LabelHTMLAttributes<HTMLLabelElement>;\n`
    : "";
  return `import { cn } from "@/lib/utils";\n${types}\nexport function Label({ className, ...props }${config.language === "ts" ? ": LabelProps" : ""}) {\n  return <label className={cn("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70", className)} {...props} />;\n}\n`;
}

function shadcnSeparator(config) {
  const types = config.language === "ts"
    ? `import type { ComponentPropsWithoutRef } from "react";\n\ntype SeparatorProps = ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>;\n`
    : "";
  return `import * as SeparatorPrimitive from "@radix-ui/react-separator";\nimport { cn } from "@/lib/utils";\n${types}\nexport function Separator({ className, orientation = "horizontal", decorative = true, ...props }${config.language === "ts" ? ": SeparatorProps" : ""}) {\n  return <SeparatorPrimitive.Root decorative={decorative} orientation={orientation} className={cn("shrink-0 bg-border", orientation === "horizontal" ? "h-px w-full" : "h-full w-px", className)} {...props} />;\n}\n`;
}

function shadcnSkeleton(config) {
  const types = config.language === "ts"
    ? `import type { HTMLAttributes } from "react";\n\ntype SkeletonProps = HTMLAttributes<HTMLDivElement>;\n`
    : "";
  return `import { cn } from "@/lib/utils";\n${types}\nexport function Skeleton({ className, ...props }${config.language === "ts" ? ": SkeletonProps" : ""}) {\n  return <div className={cn("animate-pulse rounded-md bg-muted", className)} {...props} />;\n}\n`;
}

function shadcnComponentSource(config, name) {
  switch (name) {
    case "button": return shadcnButton(config);
    case "card": return shadcnCard(config);
    case "input": return shadcnInput(config);
    case "label": return shadcnLabel(config);
    case "separator": return shadcnSeparator(config);
    case "skeleton": return shadcnSkeleton(config);
    default: throw new Error(`Unsupported shadcn/ui component: ${name}`);
  }
}

function shadcnExports(config) {
  const map = {
    button: "Button, buttonVariants",
    card: "Card, CardContent, CardHeader, CardTitle",
    input: "Input",
    label: "Label",
    separator: "Separator",
    skeleton: "Skeleton",
  };
  return config.shadcnComponents.map((name) => `export { ${map[name]} } from "./${name}";`).join("\n") + "\n";
}

async function writeShadcn(config) {
  await write(config.projectPath, "components.json", shadcnComponentsJson(config));
  await write(config.projectPath, `src/lib/utils.${ext(config.language)}`, shadcnUtils(config));
  for (const component of config.shadcnComponents) {
    await write(config.projectPath, `src/components/ui/${component}.${componentExt(config.language)}`, shadcnComponentSource(config, component));
  }
  if (config.shadcnComponents.length) {
    await write(config.projectPath, `src/components/ui/index.${ext(config.language)}`, shadcnExports(config));
  }
}


export { shadcnSelected, shadcnComponentImport, templateButton, SHADCN_COMPONENTS, shadcnComponentsJson, shadcnUtils, shadcnButton, shadcnCard, shadcnInput, shadcnLabel, shadcnSeparator, shadcnSkeleton, shadcnComponentSource, shadcnExports, writeShadcn };
