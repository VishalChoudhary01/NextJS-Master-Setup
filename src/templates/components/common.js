import { componentExt } from "../../core/files.js";
import { shadcnSelected } from "../shadcn.js";

function commonButton(config) {
  const ce = componentExt(config.language);
  const typed =
    config.language === "ts"
      ? `\nimport type {\n  ButtonHTMLAttributes,\n  ReactNode,\n} from "react";\n\ntype ButtonProps =\n  ButtonHTMLAttributes<HTMLButtonElement> & {\n    children?: ReactNode;\n  };\n`
      : "";
  const tailwind = config.styling === "tailwind";
  return `${typed}export function Button({ children, className = "", ...props }${
    config.language === "ts" ? ": ButtonProps" : ""
  }) {
  return (
    <button
      className={
        "${tailwind ? "inline-flex items-center justify-center rounded-md border border-border bg-primary px-4 py-2 text-sm font-medium text-primary-foreground" : "button"} " +
        className
      }
      {...props}
    >
      {children}
    </button>
  );
}
`;
}

function commonContainer(config) {
  const typed =
    config.language === "ts"
      ? `\nimport type { ReactNode } from "react";\n\ntype ContainerProps = {\n  children?: ReactNode;\n  className?: string;\n};\n`
      : "";
  return `${typed}export function Container({ children, className = "" }${
    config.language === "ts" ? ": ContainerProps" : ""
  }) {
  return (
    <div className={"container " + className}>
      {children}
    </div>
  );
}
`;
}


export { commonButton, commonContainer };
