import { intake } from "../_shared/intake.ts";
Deno.serve(intake((raw) => {
  function read(key: string, max: number, required = true) {
    const s = typeof raw[key] === "string" ? raw[key].trim() : "";
    if ((required && !s) || s.length > max) throw Error();
    return s;
  }
  return {
    name: read("name", 150),
    email: read("email", 255).toLowerCase(),
    kind: "contact",
    fields: {
      company: read("organization", 200, false),
      service: read("service_interest", 150),
      message: read("message", 5000),
    },
  };
}));
