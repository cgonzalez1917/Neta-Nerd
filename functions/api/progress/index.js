import { requireUser, json } from "../tutor/_lib.js";
import {
  BODY_MAX,
  mergeProgress,
  progressBinding,
  publicProgress,
  readJsonBody,
  readProgress,
  writeProgress
} from "./_lib.js";

export async function onRequestGet(context) {
  const auth = await requireUser(context);
  if (auth.error) return auth.error;
  const env = (context && context.env) || {};
  if (!progressBinding(env)) return json(503, { error: "progress_not_configured" });
  try {
    const record = await readProgress(env, auth.user);
    return json(200, publicProgress(record));
  } catch (e) {
    return json(503, { error: "progress_not_configured" });
  }
}

export async function onRequestPost(context) {
  const auth = await requireUser(context);
  if (auth.error) return auth.error;
  const env = (context && context.env) || {};
  if (!progressBinding(env)) return json(503, { error: "progress_not_configured" });
  let data;
  try { data = await readJsonBody(context && context.request, BODY_MAX); }
  catch (e) { return json(400, { error: "invalid_request" }); }
  try {
    const stored = await readProgress(env, auth.user);
    const merged = mergeProgress(stored, data);
    const saved = await writeProgress(env, auth.user, merged);
    return json(200, publicProgress(saved));
  } catch (e) {
    return json(503, { error: "progress_not_configured" });
  }
}
