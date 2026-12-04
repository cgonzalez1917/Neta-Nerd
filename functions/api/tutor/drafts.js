import { handleDraftList } from "./_lib.js";

export function onRequestGet(context) {
  return handleDraftList(context);
}
