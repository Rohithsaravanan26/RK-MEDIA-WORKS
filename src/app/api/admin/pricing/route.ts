import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getPricing, updatePricingPackage } from "@/lib/store";
import type { PricingPackage } from "@/lib/types";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const pricing = await getPricing();
  return NextResponse.json({ pricing });
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as Partial<PricingPackage> & { id: string };
    if (!body.id) {
      return NextResponse.json({ error: "Package id is required" }, { status: 400 });
    }
    const updated = await updatePricingPackage(body.id, body);
    if (!updated) {
      return NextResponse.json({ error: "Package not found" }, { status: 404 });
    }
    return NextResponse.json({ package: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update package" }, { status: 500 });
  }
}
