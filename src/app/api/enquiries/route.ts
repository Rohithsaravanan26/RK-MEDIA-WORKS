import { NextResponse } from "next/server";
import { z } from "zod";
import { createEnquiry } from "@/lib/store";

const EnquirySchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required").max(160),
  phone: z.string().trim().max(40).optional(),
  country: z.string().trim().min(2, "Country is required").max(80),
  region: z.enum(["india", "global"]),
  projectType: z.string().trim().min(2).max(100),
  budget: z.string().trim().min(1).max(80),
  deadline: z.string().trim().max(60).optional(),
  message: z.string().trim().min(10, "Please share a brief note about your project").max(2000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = EnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }
    const enquiry = await createEnquiry(parsed.data);
    return NextResponse.json({ ok: true, id: enquiry.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to process enquiry" }, { status: 500 });
  }
}
