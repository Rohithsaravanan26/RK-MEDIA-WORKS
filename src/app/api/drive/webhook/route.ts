import { NextResponse } from "next/server";
import { runDriveSync } from "@/lib/drive";
import { updateSyncState } from "@/lib/store";

/**
 * Google Drive Push Notification Webhook Endpoint.
 * Receives `X-Goog-Resource-State` headers when watched Drive folder changes.
 */
export async function POST(request: Request) {
  const resourceState = request.headers.get("x-goog-resource-state") || "unknown";
  const channelId = request.headers.get("x-goog-channel-id") || "unknown";

  if (resourceState === "sync") {
    await updateSyncState(
      {},
      { level: "info", message: `Drive webhook channel ${channelId} verified.` },
    );
    return NextResponse.json({ ok: true, state: "sync" });
  }

  // Trigger incremental reconciliation for add/update/trash events.
  await runDriveSync();
  return NextResponse.json({ ok: true, state: resourceState });
}
