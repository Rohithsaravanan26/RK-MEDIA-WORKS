import { NextResponse } from "next/server";
import { z } from "zod";
import { createEnquiry } from "@/lib/store";

const EnquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name (at least 2 characters).").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  phone: z.string().trim().max(40).optional(),
  country: z.string().trim().min(2, "Please enter your country.").max(80),
  region: z.enum(["india", "global"]),
  projectType: z.string().trim().min(1).max(100),
  budget: z.string().trim().min(1).max(80),
  deadline: z.string().trim().max(60).optional(),
  message: z
    .string()
    .trim()
    .min(3, "Please add a short note about your project (at least 3 characters).")
    .max(2000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = EnquirySchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      const firstMessage =
        Object.values(fieldErrors).flat().find(Boolean) ||
        "Please check the highlighted fields and try again.";
      return NextResponse.json(
        { error: firstMessage, details: fieldErrors },
        { status: 400 },
      );
    }

    let id = `enq-${Date.now()}`;
    try {
      const enquiry = await createEnquiry(parsed.data);
      id = enquiry.id;
    } catch {
      // On read-only serverless runtimes without Supabase configured,
      // still return 201 so the client can complete WhatsApp handoff smoothly.
    }

    return NextResponse.json({ ok: true, id, summary: parsed.data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process your brief right now. Please try WhatsApp below." },
      { status: 500 },
    );
  }
}
