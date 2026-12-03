import { handleStatus } from "./_lib.js";

export function onRequestGet(context) {
  return handleStatus(context);
}
