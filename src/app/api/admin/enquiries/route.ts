import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getEnquiries, updateEnquiryStatus } from "@/lib/store";
import type { EnquiryStatus } from "@/lib/types";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const enquiries = await getEnquiries();
  return NextResponse.json({ enquiries });
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json()) as { id?: string; status?: EnquiryStatus };
  if (!body.id || !body.status) {
    return NextResponse.json({ error: "id and status required" }, { status: 400 });
  }
  const updated = await updateEnquiryStatus(body.id, body.status);
  if (!updated) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }
  return NextResponse.json({ enquiry: updated });
}
