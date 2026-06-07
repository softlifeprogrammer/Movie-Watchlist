import { Link, useLocation } from "wouter";
import { Film, BarChart2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Watchlist", icon: Film },
    { href: "/recently-watched", label: "Recently Watched", icon: Clock },
    { href: "/stats", label: "Stats", icon: BarChart2 },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      <nav className="w-full md:w-64 border-b md:border-b-0 md:border-r border-border bg-card p-4 md:h-screen md:sticky md:top-0 flex flex-col">
        <div className="flex items-center gap-3 mb-8 px-2 pt-2 md:pt-4">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-serif text-xl italic">
            C
          </div>
          <span className="font-serif text-2xl tracking-wide italic">Cinema</span>
        </div>
        
        <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                data-testid={`link-nav-${item.label.toLowerCase().replace(" ", "-")}`}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md transition-all cursor-pointer whitespace-nowrap md:whitespace-normal",
                  location === item.href
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                )}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </nav>
      
      <main className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-8 lg:p-12 animate-in fade-in duration-500">
        {children}
      </main>
    </div>
  );
}
