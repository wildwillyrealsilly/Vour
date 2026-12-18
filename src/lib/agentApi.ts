import "server-only";
import { isAgent } from "./auth";
import { fail } from "./http";

/** Returns an error response if the caller isn't the logged-in agent. */
export async function requireAgent() {
  return (await isAgent()) ? null : fail("Please log in.", 401);
}
