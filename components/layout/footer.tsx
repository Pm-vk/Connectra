import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-primary/5 bg-background/50 backdrop-blur-sm py-16">
      <div className="section-container">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
          <div className="flex flex-col items-center gap-2 md:items-start">
            <span className="font-heading text-xl font-bold tracking-tight text-foreground/80">
              Connectra
            </span>
            <p className="text-sm text-muted-foreground/60 max-w-[240px] text-center md:text-left">
              The intelligent hub for collaborative learning and global synthesis.
            </p>
          </div>
          
          <div className="flex gap-8 text-xs font-semibold tracking-widest text-muted-foreground/40 uppercase">
             <Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
             <Link href="/terms" className="hover:text-primary transition-colors">Terms</Link>
             <Link href="/support" className="hover:text-primary transition-colors">Support</Link>
          </div>

          <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground/30">
            &copy; {new Date().getFullYear()} Connectra System. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}