import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ESMDashboard } from "./_components/esm-dashboard";

export default async function Dashboard() {
  const result = await auth.api.getSession({
    headers: await headers(), // you need to pass the headers object.
  });

  if (!result?.session?.userId) {
    redirect("/sign-in");
  }

  return (
    <section className="flex flex-col items-start justify-start p-6 w-full">
      <div className="w-full">
        <div className="flex flex-col items-start justify-center gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            ESM Intel Dashboard
          </h1>
          <p className="text-muted-foreground">
            Track and predict NSE Enhanced Surveillance Measure (ESM) transitions for profitable trading insights.
          </p>
        </div>
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <ESMDashboard userId={result.session.userId} />
          </div>
        </div>
      </div>
    </section>
  );
}
