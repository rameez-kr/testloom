import { AuthGate } from "@/features/auth/components/auth-gate";
import { AppShell } from "@/features/shell/components/app-shell";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGate>
      <AppShell>{children}</AppShell>
    </AuthGate>
  );
}
