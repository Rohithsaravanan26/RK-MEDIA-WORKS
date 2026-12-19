import { notFound } from "next/navigation";
import { PortfolioExplorer } from "@/components/portfolio/PortfolioExplorer";
import {
  getGenreShowcaseData,
  getProjects,
  getSettings,
} from "@/lib/store";
import type { RegionCode } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function RegionWorkPage({
  params,
  searchParams,
}: {
  params: Promise<{ region: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { region: raw } = await params;
  if (raw !== "india" && raw !== "global") {
    notFound();
  }
  const region: RegionCode = raw;
  const { category } = await searchParams;

  const [projects, genres, settings] = await Promise.all([
    getProjects({ status: "published" }),
    getGenreShowcaseData(),
    getSettings(),
  ]);

  return (
    <PortfolioExplorer
      region={region}
      projects={projects}
      genres={genres}
      initialCategory={category || ""}
      settings={settings}
    />
  );
}
