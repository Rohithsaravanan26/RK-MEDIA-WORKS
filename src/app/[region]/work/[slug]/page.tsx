import { notFound } from "next/navigation";
import { ProjectDetailClient } from "@/components/portfolio/ProjectDetailClient";
import {
  getCategories,
  getProjectBySlug,
  getRelatedProjects,
  getSettings,
} from "@/lib/store";
import type { RegionCode } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ region: string; slug: string }>;
}) {
  const { region: raw, slug } = await params;
  if (raw !== "india" && raw !== "global") {
    notFound();
  }
  const region: RegionCode = raw;

  const [project, categories, settings] = await Promise.all([
    getProjectBySlug(slug),
    getCategories(),
    getSettings(),
  ]);

  if (!project || project.status !== "published") {
    notFound();
  }

  const related = await getRelatedProjects(project, 3);

  return (
    <ProjectDetailClient
      region={region}
      project={project}
      related={related}
      categories={categories}
      settings={settings}
    />
  );
}
