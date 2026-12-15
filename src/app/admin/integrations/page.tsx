import { dataStore } from "@/lib/db/store";
import { AdminIntegrationsClient } from "./AdminIntegrationsClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminIntegrationsPage() {
  const events = await dataStore.getEvents({ includeBanner: false });
  const integrationLogs = await dataStore.getIntegrationLogs();

  return (
    <AdminIntegrationsClient
      events={events}
      initialLogs={integrationLogs}
    />
  );
}
