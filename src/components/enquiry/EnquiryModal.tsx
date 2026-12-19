"use client";

import { CheckCircle2, Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CategoryRecord, RegionCode } from "@/lib/types";

interface EnquiryModalProps {
  open: boolean;
  region: RegionCode;
  categories: CategoryRecord[];
  defaultProjectType?: string;
  onClose: () => void;
}

export function EnquiryModal({
  open,
  region,
  categories,
  defaultProjectType,
  onClose,
}: EnquiryModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState(region === "india" ? "India" : "");
  const [projectType, setProjectType] = useState(
    defaultProjectType || categories[0]?.displayName || "Wedding Films",
  );
  const [budget, setBudget] = useState(
    region === "india" ? "₹10,000 – ₹25,000" : "$300 – $750",
  );
  const [deadline, setDeadline] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setCountry(region === "india" ? "India" : "");
    setBudget(region === "india" ? "₹10,000 – ₹25,000" : "$300 – $750");
  }, [region]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setSubmitted(false);
      setError(null);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCloseEvent = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", onCloseEvent);
    return () => dialog.removeEventListener("close", onCloseEvent);
  }, [onClose]);

  const budgetOptions =
    region === "india"
      ? ["Under ₹10,000", "₹10,000 – ₹25,000", "₹25,000 – ₹50,000", "₹50,000+"]
      : ["Under $300", "$300 – $750", "$750 – $1,500", "$1,500+"];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          country: country || (region === "india" ? "India" : "International"),
          region,
          projectType,
          budget,
          deadline,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check your details and try again.");
      } else {
        setSubmitted(true);
        setName("");
        setEmail("");
        setPhone("");
        setDeadline("");
        setMessage("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="enquiry-dialog-title"
      className="w-[min(94vw,660px)] text-rk-white"
    >
      <div className="border border-rk-border-strong bg-rk-charcoal p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-rk-border pb-5">
          <div>
            <p className="flex items-center gap-2 slate-label text-rk-yellow">
              <span className="h-2 w-2 rec-dot rec-dot-pulse" aria-hidden="true" />
              Start a Project • {region === "india" ? "INR" : "USD"}
            </p>
            <h1
              id="enquiry-dialog-title"
              className="mt-2 font-display text-3xl font-bold text-rk-white sm:text-4xl"
            >
              Tell Us About Your Vision
            </h1>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close project enquiry form"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-rk-border text-rk-white transition-colors hover:border-rk-yellow hover:text-rk-yellow"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-12 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-rk-yellow" aria-hidden="true" />
            <h2 className="mt-4 font-display text-3xl font-bold text-rk-white">
              Enquiry Received
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-rk-grey">
              Your project brief is logged in the RK Media Works studio desk. We will
              follow up directly with next steps.
            </p>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="mt-6 bg-rk-yellow px-6 py-3 font-mono text-xs font-semibold tracking-[0.12em] text-rk-black uppercase"
            >
              Back to Portfolio
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="slate-label text-rk-grey">Your Name *</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full border border-rk-border bg-rk-black px-3.5 py-2.5 text-sm text-rk-white placeholder:text-rk-muted focus:border-rk-yellow focus:outline-none"
                  placeholder="Full name"
                />
              </label>
              <label className="block">
                <span className="slate-label text-rk-grey">Email Address *</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full border border-rk-border bg-rk-black px-3.5 py-2.5 text-sm text-rk-white placeholder:text-rk-muted focus:border-rk-yellow focus:outline-none"
                  placeholder="you@example.com"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="slate-label text-rk-grey">Phone / WhatsApp</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 w-full border border-rk-border bg-rk-black px-3.5 py-2.5 text-sm text-rk-white placeholder:text-rk-muted focus:border-rk-yellow focus:outline-none"
                  placeholder="+91 ... or international"
                />
              </label>
              <label className="block">
                <span className="slate-label text-rk-grey">Country *</span>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1.5 w-full border border-rk-border bg-rk-black px-3.5 py-2.5 text-sm text-rk-white placeholder:text-rk-muted focus:border-rk-yellow focus:outline-none"
                  placeholder="India, USA, UK..."
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="slate-label text-rk-grey">Project Type</span>
                <select
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="mt-1.5 w-full border border-rk-border bg-rk-black px-3.5 py-2.5 text-sm text-rk-white focus:border-rk-yellow focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.displayName}>
                      {cat.displayName}
                    </option>
                  ))}
                  <option value="Custom Production">Custom Production</option>
                </select>
              </label>
              <label className="block">
                <span className="slate-label text-rk-grey">
                  Budget ({region === "india" ? "INR" : "USD"})
                </span>
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="mt-1.5 w-full border border-rk-border bg-rk-black px-3.5 py-2.5 text-sm text-rk-white focus:border-rk-yellow focus:outline-none"
                >
                  {budgetOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block">
              <span className="slate-label text-rk-grey">Target Deadline</span>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="mt-1.5 w-full border border-rk-border bg-rk-black px-3.5 py-2.5 text-sm text-rk-white focus:border-rk-yellow focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="slate-label text-rk-grey">Project Details *</span>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1.5 w-full border border-rk-border bg-rk-black px-3.5 py-2.5 text-sm text-rk-white placeholder:text-rk-muted focus:border-rk-yellow focus:outline-none"
                placeholder="Share your footage format, duration, platform, and creative references..."
              />
            </label>

            {error ? (
              <p role="alert" className="text-xs font-medium text-rk-red">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 bg-rk-yellow py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-rk-black uppercase transition-colors hover:bg-rk-white disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending Brief...
                </>
              ) : (
                "Send Project Brief"
              )}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
