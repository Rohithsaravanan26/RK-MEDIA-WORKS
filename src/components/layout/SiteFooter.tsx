import Image from "next/image";
import Link from "next/link";
import { Instagram, MessageCircle } from "lucide-react";
import { INSTAGRAM_URL, WHATSAPP_BASE_URL } from "@/lib/constants";
import type { CategoryRecord, RegionCode, StudioSettings } from "@/lib/types";

interface SiteFooterProps {
  region: RegionCode;
  categories: CategoryRecord[];
  settings: StudioSettings;
}

export function SiteFooter({ region, categories, settings }: SiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-rk-border bg-rk-black px-5 pt-14 pb-24 sm:px-8 sm:pt-16 md:pb-12 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-12 pb-14 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-4">
              <div className="relative h-14 w-14 overflow-hidden rounded-[2px] ring-1 ring-rk-yellow/50">
                <Image
                  src="/brand/rk-logo.jpg"
                  alt="RK Media Works"
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-display text-3xl font-bold text-rk-white">
                  RK Media Works
                </p>
                <p className="mt-1 slate-label text-rk-yellow">
                  Every frame has a feeling.
                </p>
              </div>
            </div>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-rk-grey">
              Creative video editing and cinematic storytelling studio. Explore all
              63 real portfolio edits live inside the browser and reach out instantly
              on WhatsApp or Instagram.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={WHATSAPP_BASE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-[#071c0e] uppercase transition-transform hover:-translate-y-0.5"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>
              <a
                href={settings.instagram || INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-rk-border-strong px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-rk-white uppercase transition-colors hover:border-rk-yellow hover:text-rk-yellow"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
                @rk.media.works
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2">
            <p className="slate-label text-rk-grey">Navigate</p>
            <ul className="mt-5 space-y-3 text-sm text-rk-white/85">
              <li>
                <Link href={`/${region}`} className="transition-colors hover:text-rk-yellow">
                  Showcase Home
                </Link>
              </li>
              <li>
                <Link
                  href={`/${region}/work`}
                  className="transition-colors hover:text-rk-yellow"
                >
                  All 63 Works
                </Link>
              </li>
              <li>
                <Link
                  href={`/${region}#pricing`}
                  className="transition-colors hover:text-rk-yellow"
                >
                  Pricing ({region === "india" ? "INR" : "USD"})
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition-colors hover:text-rk-yellow">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="md:col-span-3">
            <p className="slate-label text-rk-grey">Editing Disciplines</p>
            <ul className="mt-5 grid grid-cols-1 gap-2.5 text-sm text-rk-white/80">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/${region}/work?category=${cat.slug}`}
                    className="transition-colors hover:text-rk-yellow"
                  >
                    {cat.displayName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="md:col-span-2">
            <p className="slate-label text-rk-grey">Direct Links</p>
            <ul className="mt-5 space-y-3 text-sm text-rk-white/85">
              <li>
                <a
                  href={WHATSAPP_BASE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-rk-yellow"
                >
                  +91 78450 12876
                </a>
              </li>
              <li>
                <a
                  href={settings.instagram || INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-rk-yellow"
                >
                  Instagram Reels
                </a>
              </li>
              <li>
                <a
                  href="https://drive.google.com/drive/folders/1_qPPlXMTr2M_IGJt52b4U4WLJDM-fhC-"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-rk-yellow"
                >
                  Google Drive Archive
                </a>
              </li>
              {settings.email ? (
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="transition-colors hover:text-rk-yellow"
                  >
                    {settings.email}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-rk-border pt-6 text-xs text-rk-grey sm:flex-row sm:items-center">
          <p className="font-mono">
            © {year} RK Media Works. All rights reserved.
          </p>
          <div className="flex items-center gap-4 font-mono uppercase tracking-widest">
            <Link
              href="/india"
              className={region === "india" ? "text-rk-yellow" : "hover:text-rk-white"}
            >
              India (INR)
            </Link>
            <span>•</span>
            <Link
              href="/global"
              className={region === "global" ? "text-rk-yellow" : "hover:text-rk-white"}
            >
              Global (USD)
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
