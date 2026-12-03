import { handleAsk } from "./_lib.js";

export function onRequestPost(context) {
  return handleAsk(context);
}
