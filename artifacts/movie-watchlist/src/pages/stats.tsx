import { useGetStats, getGetStatsQueryKey } from "@workspace/api-client-react";
import { Film, CheckCircle, Clock, Star, PieChart, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Stats() {
  const { data: stats, isLoading } = useGetStats({ query: { queryKey: getGetStatsQueryKey() } });

  if (isLoading) {
    return (
      <div className="space-y-8">
        <header className="border-b border-border/40 pb-6">
          <Skeleton className="h-12 w-48 mb-2" />
          <Skeleton className="h-5 w-64" />
        </header>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!stats) return null;

  const statCards = [
    { label: "Total Films", value: stats.total, icon: Film, color: "text-foreground" },
    { label: "Watched", value: stats.watched, icon: CheckCircle, color: "text-primary" },
    { label: "To Watch", value: stats.unwatched, icon: Clock, color: "text-muted-foreground" },
    { label: "Avg Rating", value: stats.averageRating?.toFixed(1) || "-", icon: Star, color: "text-yellow-500" },
  ];

  return (
    <div className="space-y-12 pb-24">
      <header className="border-b border-border/40 pb-6">
        <h1 className="font-serif text-4xl md:text-5xl tracking-tight text-foreground">Statistics</h1>
        <p className="text-muted-foreground mt-2">Insights into your viewing habits.</p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {statCards.map((stat, i) => (
          <div 
            key={i} 
            className="p-6 rounded-xl border border-border/50 bg-card/30 backdrop-blur flex flex-col items-center text-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-500"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="p-3 rounded-full bg-background border border-border/50">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div>
              <div className="text-3xl font-serif text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {stats.byGenre && stats.byGenre.length > 0 && (
        <section className="space-y-6 animate-in fade-in duration-700 delay-300 fill-mode-both">
          <div className="flex items-center gap-3 border-b border-border/40 pb-4">
            <PieChart className="w-5 h-5 text-primary" />
            <h2 className="font-serif text-2xl">Genre Breakdown</h2>
          </div>
          
          <div className="grid gap-4">
            {stats.byGenre.map((g, i) => {
              const percentage = (g.count / stats.total) * 100;
              return (
                <div key={g.genre} className="flex items-center gap-4">
                  <div className="w-32 text-sm font-medium">{g.genre}</div>
                  <div className="flex-1 h-3 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-1000 ease-out" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="w-12 text-right text-sm text-muted-foreground">{g.count}</div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {stats.total === 0 && (
        <div className="py-20 text-center text-muted-foreground flex flex-col items-center">
          <TrendingUp className="w-12 h-12 mb-4 opacity-20" />
          <p>Add some films to your watchlist to see your viewing stats.</p>
        </div>
      )}
    </div>
  );
}
