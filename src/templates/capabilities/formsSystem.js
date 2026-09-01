import { ext, componentExt } from "../../core/files.js";

function formsSystem(config) {
  const source = ext(config.language);
  const component = componentExt(config.language);
  const schema = config.useZod
    ? `import { z } from "zod";\n\nexport const formSchema = z.object({\n  name: z.string().min(1, "Name is required"),\n});\n\n${
        config.language === "ts"
          ? `export type FormValues = z.infer<typeof formSchema>;\n`
          : ""
      }`
    : "";

  const resolver = config.useZod
    ? `import { zodResolver } from "@hookform/resolvers/zod";\nimport { formSchema } from "./schema";\n`
    : "";

  return {
    source,
    component,
    schema,
    form: `"use client";

import { FormProvider, useForm } from "react-hook-form";
${resolver}
${
  config.language === "ts" && config.useZod
    ? `import type { FormValues } from "./schema";\n`
    : ""
}
export function ExampleForm() {
  const methods = useForm${
    config.language === "ts" && config.useZod
      ? "<FormValues>"
      : ""
  }(${config.useZod ? "{ resolver: zodResolver(formSchema) }" : ""});

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit((values) => console.log(values))}>
        <input {...methods.register("name")} placeholder="Name" aria-label="Name" />
        <button type="submit">Submit</button>
      </form>
    </FormProvider>
  );
}
`,
  };
}



export { formsSystem };
