import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  getEnquiries,
  getPricing,
  getProjects,
  getSettings,
  getSyncState,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const [projects, pricing, enquiries, syncState, settings] = authenticated
    ? await Promise.all([
        getProjects({ status: "all" }),
        getPricing(),
        getEnquiries(),
        getSyncState(),
        getSettings(),
      ])
    : [[], [], [], await getSyncState(), await getSettings()];

  return (
    <AdminDashboardClient
      initialAuthenticated={authenticated}
      initialProjects={projects}
      initialPricing={pricing}
      initialEnquiries={enquiries}
      initialSyncState={syncState}
      initialSettings={settings}
    />
  );
}
