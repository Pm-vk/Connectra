"use client";
import { Button } from "@/components/ui/button";
import { UserButton, useUser } from "@clerk/nextjs";
import { MessageCircleIcon, TrophyIcon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "../ui/badge";

export default function Header({ isPro }: { isPro: boolean }) {
  const { isSignedIn } = useUser();

  return (
    <header className="fixed top-0 flex w-full justify-center">
      <div className="layout-container w-full max-w-7xl">
        <div className="flex items-center gap-8">
          <Link href="/" className="group flex items-center gap-2 transition-opacity hover:opacity-90">
            <span className="font-heading text-2xl font-bold tracking-tight text-foreground">
              Connectra
            </span>
          </Link>

          {isSignedIn && (
            <nav className="hidden md:flex items-center gap-1">
              <Link href="/dashboard">
                <Button variant={"ghost"} size={"sm"} className="text-muted-foreground hover:text-foreground">
                  Dashboard
                </Button>
              </Link>
              <Link href="/communities">
                <Button variant={"ghost"} size={"sm"} className="text-muted-foreground hover:text-foreground gap-2">
                  <UsersIcon className="size-4 text-primary/70" />
                  Communities
                </Button>
              </Link>
              <Link href="/chat">
                <Button variant={"ghost"} size={"sm"} className="text-muted-foreground hover:text-foreground gap-2">
                  <MessageCircleIcon className="size-4 text-primary/70" />
                  Chat
                </Button>
              </Link>
            </nav>
          )}
        </div>
        <div className="flex items-center gap-4">
          {isSignedIn ? (
            <div className="flex items-center gap-4">
              {isPro ? (
                <Badge className="flex items-center gap-1.5 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20" variant="outline">
                  <TrophyIcon className="size-3" /> <span className="text-[11px] font-bold uppercase tracking-wider">Pro Member</span>
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-muted/50 text-[10px] font-bold uppercase tracking-wider">Free Tier</Badge>
              )}
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "size-9 ring-2 ring-primary/10 hover:ring-primary/30 transition-all",
                  },
                }}
              />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/sign-in">
                <Button variant="ghost" size={"sm"} className="font-medium">
                  Log in
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button size="sm" className="font-semibold shadow-sm hover:shadow-md transition-all">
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