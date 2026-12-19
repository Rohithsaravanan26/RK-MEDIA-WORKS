"use client";

import { CheckCircle2, Loader2, MessageCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buildWhatsAppLink } from "@/lib/constants";
import type { CategoryRecord, RegionCode } from "@/lib/types";

interface EnquiryModalProps {
  open: boolean;
  region: RegionCode;
  categories: CategoryRecord[];
  defaultProjectType?: string;
  onClose: () => void;
}

interface FieldErrors {
  name?: string[];
  email?: string[];
  phone?: string[];
  country?: string[];
  message?: string[];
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
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState(region === "india" ? "India" : "");
  const [projectType, setProjectType] = useState(
    defaultProjectType || categories[0]?.displayName || "Wedding Films",
  );
  const [budget, setBudget] = useState(
    region === "india" ? "₹1,500 – ₹6,500" : "$75 – $375",
  );
  const [deadline, setDeadline] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setCountry(region === "india" ? "India" : "");
    setBudget(region === "india" ? "₹1,500 – ₹6,500" : "$75 – $375");
  }, [region]);

  useEffect(() => {
    if (defaultProjectType) {
      setProjectType(defaultProjectType);
    }
  }, [defaultProjectType]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setSubmittedSummary(null);
      setError(null);
      setFieldErrors({});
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
      ? ["₹1,500 – ₹6,500", "₹6,500 – ₹15,000", "₹15,000 – ₹35,000", "₹35,000+"]
      : ["$75 – $375", "$375 – $750", "$750 – $1,500", "$1,500+"];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      country: country.trim() || (region === "india" ? "India" : ""),
      region,
      projectType,
      budget,
      deadline,
      message: message.trim(),
    };

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check the highlighted fields and try again.");
        setFieldErrors(data.details || {});
      } else {
        const waText = [
          "Hi RK Media Works! Here is my project brief:",
          `• Name: ${payload.name}`,
          `• Email: ${payload.email}`,
          payload.phone ? `• Phone: ${payload.phone}` : null,
          `• Country: ${payload.country}`,
          `• Project Type: ${payload.projectType}`,
          `• Budget: ${payload.budget}`,
          payload.deadline ? `• Deadline: ${payload.deadline}` : null,
          `• Details: ${payload.message}`,
        ]
          .filter(Boolean)
          .join("\n");

        setSubmittedSummary(waText);
        setName("");
        setEmail("");
        setPhone("");
        setDeadline("");
        setMessage("");
      }
    } catch {
      setError("Network error. You can also send your brief directly on WhatsApp below.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputBase =
    "mt-1.5 w-full rounded-sm border bg-rk-black px-3.5 py-2.5 text-sm text-rk-white placeholder:text-rk-muted focus:border-rk-yellow focus:outline-none";

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="enquiry-dialog-title"
      className="w-[calc(100vw-20px)] max-w-[640px] text-rk-white"
    >
      <div className="rounded-sm border border-rk-border-strong bg-rk-charcoal p-5 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-rk-border pb-4 sm:pb-5">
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
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-rk-border text-rk-white transition-colors hover:border-rk-yellow hover:text-rk-yellow"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submittedSummary ? (
          <div className="py-10 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-rk-yellow" aria-hidden="true" />
            <h2 className="mt-4 font-display text-3xl font-bold text-rk-white">
              Project Brief Ready!
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-rk-grey">
              Your brief has been logged. For the fastest reply from RK Media Works,
              send it straight to our WhatsApp in one tap.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href={buildWhatsAppLink(submittedSummary)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#25D366] px-6 py-3.5 font-mono text-xs font-bold tracking-[0.1em] text-[#071c0e] uppercase sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Send on WhatsApp Now
              </a>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="w-full rounded-sm border border-rk-border-strong px-6 py-3.5 font-mono text-xs tracking-[0.12em] text-rk-white uppercase hover:border-rk-yellow hover:text-rk-yellow sm:w-auto"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4 sm:mt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="slate-label text-rk-grey">Your Name *</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`${inputBase} ${fieldErrors.name ? "border-rk-red" : "border-rk-border"}`}
                  placeholder="Full name"
                />
                {fieldErrors.name?.[0] ? (
                  <span className="mt-1 block text-[11px] text-rk-red">{fieldErrors.name[0]}</span>
                ) : null}
              </label>
              <label className="block">
                <span className="slate-label text-rk-grey">Email Address *</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${inputBase} ${fieldErrors.email ? "border-rk-red" : "border-rk-border"}`}
                  placeholder="you@example.com"
                />
                {fieldErrors.email?.[0] ? (
                  <span className="mt-1 block text-[11px] text-rk-red">{fieldErrors.email[0]}</span>
                ) : null}
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="slate-label text-rk-grey">Phone / WhatsApp</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`${inputBase} border-rk-border`}
                  placeholder="+91 ... or international"
                />
              </label>
              <label className="block">
                <span className="slate-label text-rk-grey">Country *</span>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={`${inputBase} ${fieldErrors.country ? "border-rk-red" : "border-rk-border"}`}
                  placeholder="India, USA, UK..."
                />
                {fieldErrors.country?.[0] ? (
                  <span className="mt-1 block text-[11px] text-rk-red">{fieldErrors.country[0]}</span>
                ) : null}
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="slate-label text-rk-grey">Project Type</span>
                <select
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className={`${inputBase} border-rk-border`}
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
                  className={`${inputBase} border-rk-border`}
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
                className={`${inputBase} border-rk-border`}
              />
            </label>

            <label className="block">
              <span className="slate-label text-rk-grey">Project Details *</span>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={`${inputBase} ${fieldErrors.message ? "border-rk-red" : "border-rk-border"}`}
                placeholder="Share your edit style, video duration, platform (Reels/YouTube), or references..."
              />
              {fieldErrors.message?.[0] ? (
                <span className="mt-1 block text-[11px] text-rk-red">{fieldErrors.message[0]}</span>
              ) : null}
            </label>

            {error ? (
              <p role="alert" className="text-xs font-medium text-rk-red">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-sm bg-rk-yellow py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-rk-black uppercase transition-colors hover:bg-rk-white disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Submitting Brief...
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
