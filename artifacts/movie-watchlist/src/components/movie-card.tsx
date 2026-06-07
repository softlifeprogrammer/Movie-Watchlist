import { useState } from "react";
import { Film, Check, Clock, Trash2, Edit } from "lucide-react";
import { Movie } from "@workspace/api-client-react/src/generated/api.schemas";
import { useDeleteMovie, useToggleWatched, useUpdateMovie, getListMoviesQueryKey, getGetStatsQueryKey, getGetRecentlyWatchedQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { RatingStars } from "./rating-stars";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";

interface MovieCardProps {
  movie: Movie;
  className?: string;
}

export function MovieCard({ movie, className }: MovieCardProps) {
  const queryClient = useQueryClient();
  const deleteMovie = useDeleteMovie();
  const toggleWatched = useToggleWatched();
  const updateMovie = useUpdateMovie();
  
  const [isDeleting, setIsDeleting] = useState(false);

  const invalidateQueries = () => {
    queryClient.invalidateQueries({ queryKey: getListMoviesQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetRecentlyWatchedQueryKey() });
  };

  const handleToggleWatched = () => {
    toggleWatched.mutate(
      { id: movie.id, data: { watched: !movie.watched } },
      {
        onSuccess: () => {
          toast.success(movie.watched ? "Marked as unwatched" : "Marked as watched");
          invalidateQueries();
        },
        onError: () => {
          toast.error("Failed to update status");
        }
      }
    );
  };

  const handleDelete = () => {
    setIsDeleting(true);
    deleteMovie.mutate(
      { id: movie.id },
      {
        onSuccess: () => {
          toast.success("Movie removed");
          invalidateQueries();
        },
        onError: () => {
          toast.error("Failed to remove movie");
          setIsDeleting(false);
        }
      }
    );
  };

  const handleRatingChange = (newRating: number) => {
    updateMovie.mutate(
      { id: movie.id, data: { rating: newRating } },
      {
        onSuccess: () => {
          toast.success("Rating updated");
          invalidateQueries();
        },
      }
    );
  };

  if (isDeleting) return null;

  return (
    <div className={cn(
      "group relative overflow-hidden rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm flex flex-col transition-all duration-300 hover:border-border hover:shadow-lg hover:shadow-black/20 hover:-translate-y-1",
      movie.watched && "opacity-80",
      className
    )} data-testid={`movie-card-${movie.id}`}>
      
      <div className="absolute top-3 right-3 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleToggleWatched}
          className={cn(
            "p-2 rounded-full backdrop-blur-md transition-colors",
            movie.watched 
              ? "bg-primary text-primary-foreground hover:bg-primary/90" 
              : "bg-black/50 text-foreground hover:bg-black/70"
          )}
          data-testid={`btn-toggle-watched-${movie.id}`}
        >
          {movie.watched ? <Check className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
        </button>
        
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button
              className="p-2 rounded-full bg-black/50 text-muted-foreground hover:text-destructive hover:bg-black/70 backdrop-blur-md transition-colors"
              data-testid={`btn-delete-${movie.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove from watchlist?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete "{movie.title}" from your watchlist.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="aspect-[2/3] w-full bg-muted/20 relative overflow-hidden flex-shrink-0">
        {movie.posterUrl ? (
          <img 
            src={movie.posterUrl} 
            alt={`Poster for ${movie.title}`}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/30">
            <Film className="w-12 h-12 mb-2" />
          </div>
        )}
        
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent pointer-events-none" />
        
        {movie.watched && (
          <div className="absolute top-3 left-3 px-2 py-1 bg-primary/90 backdrop-blur-sm text-primary-foreground text-xs font-medium rounded shadow-sm">
            Watched
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-grow -mt-12 relative z-10">
        <h3 className="font-serif text-2xl leading-tight mb-1 text-foreground shadow-black drop-shadow-md">
          {movie.title}
        </h3>
        
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground mb-3">
          {movie.year && <span>{movie.year}</span>}
          {movie.year && movie.director && <span>•</span>}
          {movie.director && <span>{movie.director}</span>}
        </div>

        {movie.genre && (
          <Badge variant="outline" className="w-fit mb-4 bg-background/50 border-border/50 text-muted-foreground text-[10px]">
            {movie.genre}
          </Badge>
        )}

        <div className="mt-auto pt-4 border-t border-border/50 flex items-center justify-between">
          <RatingStars 
            rating={movie.rating} 
            onRatingChange={handleRatingChange}
          />
        </div>
      </div>
    </div>
  );
}
