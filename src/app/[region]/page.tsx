import { notFound } from "next/navigation";
import { StudioHomeView } from "@/components/home/StudioHomeView";
import {
  getActiveCategoriesWithCounts,
  getPricing,
  getProjects,
  getSettings,
} from "@/lib/store";
import type { RegionCode } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function RegionHomePage({
  params,
}: {
  params: Promise<{ region: string }>;
}) {
  const { region: raw } = await params;
  if (raw !== "india" && raw !== "global") {
    notFound();
  }
  const region: RegionCode = raw;

  const [bestOfWorks, allProjects, categories, pricing, settings] = await Promise.all([
    getProjects({ status: "published", bestOfWorksOnly: true }),
    getProjects({ status: "published" }),
    getActiveCategoriesWithCounts(),
    getPricing(region),
    getSettings(),
  ]);

  return (
    <StudioHomeView
      region={region}
      bestOfWorks={bestOfWorks}
      allProjects={allProjects}
      categories={categories}
      pricing={pricing}
      settings={settings}
    />
  );
}
