import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { runDriveSync } from "@/lib/drive";
import { getSyncState } from "@/lib/store";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const syncState = await getSyncState();
  return NextResponse.json({ syncState });
}

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const syncState = await runDriveSync();
  return NextResponse.json({ syncState });
}
