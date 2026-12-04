import { handleInstant } from "./_instant.js";

export function onRequestPost(context) {
  return handleInstant(context);
}
