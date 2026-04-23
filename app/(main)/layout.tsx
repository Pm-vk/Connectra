import { BackgroundGradient } from "@/components/landing/background-gradient";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen">
      <BackgroundGradient />
      <main className="relative z-10 container mx-auto px-4 py-8">{children}</main>
    </div>
  );
}