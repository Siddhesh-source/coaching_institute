import { desc, eq } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db/client";
import { pipelineRuns } from "@/db/schema";
import { setDemoToday } from "./clock";
import { env } from "./env";

/** Reads the moved demo date from the recorded runs, so every server agrees on it. */
export async function loadDemoToday() {
  const [latest] = await db
    .select({ runOn: pipelineRuns.runOn })
    .from(pipelineRuns)
    .where(eq(pipelineRuns.source, "time-machine"))
    .orderBy(desc(pipelineRuns.runOn))
    .limit(1);
  setDemoToday(latest?.runOn ?? null);
}

/**
 * Serverless hosts run many short-lived copies of the app, each with its own memory. In demo
 * mode each request reads the date once, so a moved date holds on every copy. Off otherwise.
 */
export const syncDemoClockForRequest = cache(async () => {
  if (env.DEMO_MODE) await loadDemoToday();
});
