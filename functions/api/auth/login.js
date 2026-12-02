import { login } from "./_lib.js";

export function onRequestPost(context) {
  return login(context);
}
