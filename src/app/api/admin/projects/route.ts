import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getProjects, upsertProject } from "@/lib/store";
import type { ProjectRecord } from "@/lib/types";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const projects = await getProjects({ status: "all" });
  return NextResponse.json({ projects });
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const patch = (await request.json()) as Partial<ProjectRecord> & { id: string };
    if (!patch.id) {
      return NextResponse.json({ error: "Project id is required" }, { status: 400 });
    }
    const updated = await upsertProject(patch);
    return NextResponse.json({ project: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
  }
}
