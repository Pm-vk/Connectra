"use client";
import { Button } from "@/components/ui/button";
import { UserButton, useUser } from "@clerk/nextjs";
import { MessageCircleIcon, SparklesIcon, TrophyIcon, UsersIcon, LayoutDashboardIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "../ui/badge";
import { usePathname } from "next/navigation";

export default function Header({ isPro }: { isPro: boolean }) {
  const { isSignedIn } = useUser();
  const pathname = usePathname();

  const isHome = pathname === "/";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center p-4 h-20 transition-all duration-300">
      <div className="layout-container w-full max-w-7xl bg-background/80 backdrop-blur-xl border border-border rounded-2xl px-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-10">
          <Link href="/" className="group flex items-center gap-2.5 transition-all hover:scale-105 active:scale-95">
            <div className="size-9 shrink-0 bg-primary/20 rounded-xl flex items-center justify-center border border-primary/30 shadow-lg shadow-primary/10">
              <SparklesIcon className="size-5 text-primary" />
            </div>
            <span className="font-heading text-xl sm:text-2xl font-black tracking-tighter gradient-text hidden xs:inline-block">
              Connectra
            </span>
          </Link>

          {isSignedIn && (
            <nav className="flex items-center gap-1 sm:gap-2 absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0">
              <Link href="/dashboard">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`h-9 px-2 sm:px-4 rounded-lg font-bold transition-all ${
                    pathname === "/dashboard" 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/10" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <LayoutDashboardIcon className="size-4 sm:mr-2" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Button>
              </Link>
              <Link href="/communities">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`h-9 px-2 sm:px-4 rounded-lg font-bold transition-all ${
                    pathname.startsWith("/communities") 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/10" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <UsersIcon className="size-4 sm:mr-2" />
                  <span className="hidden sm:inline">Communities</span>
                </Button>
              </Link>
              <Link href="/chat">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`h-9 px-2 sm:px-4 rounded-lg font-bold transition-all ${
                    pathname.startsWith("/chat") 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/10" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <MessageCircleIcon className="size-4 sm:mr-2" />
                  <span className="hidden sm:inline">Chat</span>
                </Button>
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-6">
          {isSignedIn ? (
            <div className="flex items-center gap-5">
              <div className="hidden sm:flex items-center">
                {isPro ? (
                  <Badge className="h-7 px-3 bg-primary/10 text-primary border-primary/30 shadow-sm animate-pulse" variant="outline">
                    <TrophyIcon className="size-3 mr-1.5" /> 
                    <span className="text-[10px] font-black uppercase tracking-widest">Pro Member</span>
                  </Badge>
                ) : (
                  <Link href="/">
                    <Badge variant="secondary" className="h-7 px-3 bg-muted text-muted-foreground border-border hover:bg-muted/80 transition-colors text-[10px] font-black uppercase tracking-widest">
                      Free Tier
                    </Badge>
                  </Link>
                )}
              </div>
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "size-9 ring-2 ring-primary/20 hover:ring-primary/50 transition-all shadow-lg",
                  },
                }}
              />
            </div>
          ) : (
            <div className="flex items-center gap-1 sm:gap-3">
              <Link href="/sign-in">
                <Button variant="ghost" size="sm" className="font-bold text-muted-foreground hover:text-foreground h-9 px-2 sm:px-5 text-xs sm:text-sm">
                  Log in
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button size="sm" className="hero-button-primary bg-primary text-primary-foreground font-black h-9 px-3 sm:px-6 rounded-xl shadow-xl shadow-primary/10 transition-all hover:scale-105 active:scale-95 leading-none text-xs sm:text-sm">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}