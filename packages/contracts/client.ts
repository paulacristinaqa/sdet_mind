import createClient, { type ClientOptions } from "openapi-fetch";
import type { paths } from "./generated/schema.js";

export function createSdetMindClient(options: ClientOptions) {
  return createClient<paths>(options);
}
