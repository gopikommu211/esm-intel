import {
  Shadcnui,
  TailwindCSS,
  BetterAuth,
  Polar,
  NeonPostgres,
  Nextjs,
} from "@/components/logos";
import { Card } from "@/components/ui/card";
import * as React from "react";

export default function Integrations() {
  return (
    <section>
      <div className="pt-12 pb-32">
        <div className="mx-auto max-w-5xl px-6">
          <div>
            <h2 className="text-balance text-3xl font-semibold md:text-4xl">
              Powered by Enterprise Technology
            </h2>
            <p className="text-muted-foreground mt-3 text-lg">
              Built with cutting-edge technology stack for reliable ESM tracking, 
              real-time data processing, and secure financial intelligence.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <IntegrationCard
              title="Next.js"
              description="High-performance React framework enabling real-time ESM data processing and server-side rendering for optimal trading insights."
              link="https://nextjs.org"
            >
              <Nextjs />
            </IntegrationCard>

            <IntegrationCard
              title="Better Auth"
              description="Enterprise-grade authentication ensuring secure access to sensitive financial data and ESM surveillance tools."
              link="https://better-auth.com"
            >
              <BetterAuth />
            </IntegrationCard>

            <IntegrationCard
              title="Neon Postgres"
              description="Scalable database infrastructure for storing historical ESM data, stock prices, and predictive analytics with real-time querying."
              link="https://neon.tech"
            >
              <NeonPostgres />
            </IntegrationCard>

            <IntegrationCard
              title="Polar.sh"
              description="Subscription management for premium ESM intelligence features, usage-based billing for data access and advanced analytics."
              link="https://polar.sh"
            >
              <Polar />
            </IntegrationCard>

            <IntegrationCard
              title="Tailwind CSS"
              description="Professional financial dashboard styling with consistent design system for charts, data tables, and trading interfaces."
              link="https://tailwindcss.com"
            >
              <TailwindCSS />
            </IntegrationCard>

            <IntegrationCard
              title="shadcn/ui"
              description="Professional UI components optimized for financial data visualization, responsive charts, and accessible trading interfaces."
              link="https://ui.shadcn.com"
            >
              <Shadcnui />
            </IntegrationCard>
          </div>
        </div>
      </div>
    </section>
  );
}

const IntegrationCard = ({
  title,
  description,
  children,
  link,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  link?: string;
}) => {
  const CardContent = () => (
    <div className="relative">
      <div className="*:size-10">{children}</div>

      <div className="mt-6 space-y-1.5">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-muted-foreground line-clamp-2">{description}</p>
      </div>
    </div>
  );

  if (link) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="block transition-transform hover:scale-105"
      >
        <Card className="p-6 h-full cursor-pointer hover:shadow-lg transition-shadow rounded-md">
          <CardContent />
        </Card>
      </a>
    );
  }

  return (
    <Card className="p-6">
      <CardContent />
    </Card>
  );
};
