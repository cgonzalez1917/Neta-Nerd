import { logout } from "./_lib.js";

export function onRequestPost() {
  return logout();
}
