import { useGetRecentlyWatched, getGetRecentlyWatchedQueryKey } from "@workspace/api-client-react";
import { MovieCard } from "@/components/movie-card";
import { Skeleton } from "@/components/ui/skeleton";
import { History, Film } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function RecentlyWatched() {
  const { data: movies, isLoading } = useGetRecentlyWatched({ query: { queryKey: getGetRecentlyWatchedQueryKey() } });

  return (
    <div className="space-y-8 pb-24">
      <header className="border-b border-border/40 pb-6 flex items-center gap-4">
        <div className="p-3 bg-primary/10 rounded-full text-primary">
          <History className="w-8 h-8" />
        </div>
        <div>
          <h1 className="font-serif text-4xl md:text-5xl tracking-tight text-foreground">Recently Watched</h1>
          <p className="text-muted-foreground mt-2">Your latest cinematic journeys.</p>
        </div>
      </header>

      {isLoading ? (
        <div className="space-y-8">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-6">
              <Skeleton className="w-1/4 max-w-[200px] aspect-[2/3] rounded-xl" />
              <div className="flex-1 space-y-4 py-4">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-24 w-full mt-8" />
              </div>
            </div>
          ))}
        </div>
      ) : movies?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-center border border-dashed border-border/50 rounded-xl bg-card/10">
          <div className="w-16 h-16 rounded-full bg-muted/20 flex items-center justify-center mb-4 text-muted-foreground">
            <Film className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-2xl mb-2">Nothing watched yet</h3>
          <p className="text-muted-foreground max-w-md">
            Mark films as watched in your watchlist and they will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-12">
          {movies?.map((movie, i) => (
            <div 
              key={movie.id} 
              className="flex flex-col sm:flex-row gap-6 md:gap-10 animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-backwards"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="w-[160px] sm:w-[200px] flex-shrink-0">
                <MovieCard movie={movie} />
              </div>
              <div className="flex-1 flex flex-col py-2 sm:py-6">
                <div className="flex items-center gap-3 text-sm text-primary mb-3 font-medium tracking-wide">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  Watched {movie.watchedAt ? formatDistanceToNow(new Date(movie.watchedAt), { addSuffix: true }) : 'recently'}
                </div>
                
                <h2 className="text-3xl font-serif mb-2">{movie.title}</h2>
                <div className="text-muted-foreground flex gap-3 text-sm mb-6">
                  {movie.year && <span>{movie.year}</span>}
                  {movie.director && <span>•</span>}
                  {movie.director && <span>Dir. {movie.director}</span>}
                </div>

                {movie.notes && (
                  <div className="bg-card/30 border border-border/50 rounded-lg p-5 mt-auto">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Personal Notes</div>
                    <p className="text-foreground/90 italic border-l-2 border-primary/50 pl-4">{movie.notes}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
