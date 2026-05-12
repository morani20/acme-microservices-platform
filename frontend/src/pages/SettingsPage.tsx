import { useState } from "react";
import { Database, Globe, KeyRound, Server, ShieldCheck } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Avatar, AvatarFallback } from "@/components/ui/Avatar";
import { useAuth } from "@/lib/auth";
import { initials } from "@/lib/utils";

const services = [
  { name: "discovery-server", port: 8761, role: "Eureka registry" },
  { name: "api-gateway", port: 8080, role: "Spring Cloud Gateway" },
  { name: "auth-service", port: 8081, role: "JWT issuance" },
  { name: "user-service", port: 8082, role: "Customer directory" },
  { name: "product-service", port: 8083, role: "Catalog management" },
  { name: "order-service", port: 8084, role: "Saga orchestrator" },
  { name: "notification-service", port: 8085, role: "Event consumer" },
];

export function SettingsPage() {
  const { user } = useAuth();
  const [theme] = useState("Dark · Aurora");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Profile, infrastructure, and integration overview for the Acme platform."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Identity attached to the active session token.</CardDescription>
          </CardHeader>

          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14 text-base">
              <AvatarFallback>{initials(user?.name)}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-display text-lg font-semibold">{user?.name}</div>
              <div className="text-sm text-muted-foreground">{user?.email}</div>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-neon-violet">
                <ShieldCheck className="h-3 w-3" /> {user?.role}
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label>Display name</Label>
              <Input defaultValue={user?.name} />
            </div>
            <div className="grid gap-1.5">
              <Label>Email</Label>
              <Input defaultValue={user?.email} disabled />
            </div>
            <div className="grid gap-1.5">
              <Label>Theme</Label>
              <Input defaultValue={theme} disabled />
            </div>
            <div className="grid gap-1.5">
              <Label>Time zone</Label>
              <Input defaultValue="UTC" />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost">Cancel</Button>
            <Button>Save changes</Button>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-neon-violet" />
              API access
            </CardTitle>
            <CardDescription>
              Bearer token used by the admin console for backend requests.
            </CardDescription>
          </CardHeader>
          <div className="rounded-xl border border-white/[0.06] bg-black/40 p-3 font-mono text-[11px] text-muted-foreground">
            Bearer ••••••••••••••••••••••••••••
          </div>
          <div className="mt-3 flex gap-2">
            <Button variant="secondary" size="sm">Rotate</Button>
            <Button variant="ghost" size="sm">Copy</Button>
          </div>

          <div className="mt-6 space-y-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Globe className="h-3.5 w-3.5" /> Gateway: <code className="font-mono">/api</code>
            </div>
            <div className="flex items-center gap-2">
              <Database className="h-3.5 w-3.5" /> Postgres · per-service schemas
            </div>
            <div className="flex items-center gap-2">
              <Server className="h-3.5 w-3.5" /> RabbitMQ exchange <code className="font-mono">order.events</code>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Microservices</CardTitle>
          <CardDescription>Discovered through Eureka. Reachable via the gateway in production.</CardDescription>
        </CardHeader>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.05] text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Port</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Health</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.name} className="border-b border-white/[0.04] last:border-b-0">
                  <td className="px-4 py-3 font-mono text-xs text-neon-violet">{s.name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{s.port}</td>
                  <td className="px-4 py-3">{s.role}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-success">
                      <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-success" />
                      Registered
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
