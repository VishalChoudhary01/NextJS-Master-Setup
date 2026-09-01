import * as p from "@clack/prompts";
import pc from "picocolors";

const COLORS = Object.freeze({
  accent: pc.cyan,
  choice: pc.green,
  package: pc.cyan,
  version: pc.magenta,
  label: pc.bold,
  hint: pc.dim,
  success: pc.green,
  warning: pc.yellow,
  error: pc.red,
  muted: pc.dim,
  phase: pc.cyan,
});

function question(message) {
  return COLORS.label(COLORS.accent(message));
}

function hint(message) {
  return COLORS.hint(message);
}

function option(label, description) {
  return {
    label: COLORS.label(label),
    hint: description ? hint(description) : undefined,
  };
}

function formatPackage(name, version) {
  return `${COLORS.package(name)}${COLORS.muted("@")}${COLORS.version(version)}`;
}

function formatPackageList(names, versions) {
  if (!names.length) return `  ${COLORS.muted("(none)")}`;
  return names
    .map((name) => `  ${formatPackage(name, versions[name])}`)
    .join("\n");
}

function startSpinner(message) {
  const spinner = p.spinner();
  spinner.start(message);
  return spinner;
}

function stopSpinner(spinner, message) {
  spinner.stop(message);
}

export {
  COLORS,
  question,
  hint,
  option,
  formatPackage,
  formatPackageList,
  startSpinner,
  stopSpinner,
};
