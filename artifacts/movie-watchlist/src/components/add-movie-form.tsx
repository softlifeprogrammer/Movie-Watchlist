import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAddMovie, getListMoviesQueryKey, getGetStatsQueryKey, useListGenres } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useState } from "react";
import { RatingStars } from "./rating-stars";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  year: z.coerce.number().min(1888).max(2100).optional().or(z.literal("").transform(() => undefined)),
  genre: z.string().optional(),
  director: z.string().optional(),
  posterUrl: z.string().url("Must be a valid URL").optional().or(z.literal("").transform(() => undefined)),
  rating: z.number().min(1).max(5).optional(),
  notes: z.string().optional(),
  watched: z.boolean().default(false),
});

type FormValues = z.infer<typeof formSchema>;

export function AddMovieForm({ onSuccess }: { onSuccess?: () => void }) {
  const queryClient = useQueryClient();
  const addMovie = useAddMovie();
  const { data: genres } = useListGenres();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      year: undefined,
      genre: "",
      director: "",
      posterUrl: undefined,
      notes: "",
      watched: false,
    },
  });

  const onSubmit = (data: FormValues) => {
    addMovie.mutate(
      { data: {
        ...data,
        year: data.year ? Number(data.year) : null,
      } as any },
      {
        onSuccess: () => {
          toast.success("Movie added to watchlist");
          queryClient.invalidateQueries({ queryKey: getListMoviesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
          form.reset();
          if (onSuccess) onSuccess();
        },
        onError: () => {
          toast.error("Failed to add movie");
        }
      }
    );
  };

  return (
    <div className="space-y-6">
      <DialogHeader>
        <DialogTitle className="font-serif text-2xl">Add Movie</DialogTitle>
        <DialogDescription>
          Add a new film to your personal watchlist.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input placeholder="In the Mood for Love" {...field} className="bg-background" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="director"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Director</FormLabel>
                  <FormControl>
                    <Input placeholder="Wong Kar-wai" {...field} value={field.value || ""} className="bg-background" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="year"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Year</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="2000" {...field} value={field.value || ""} className="bg-background" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="genre"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Genre</FormLabel>
                <FormControl>
                  <Input placeholder="Romance / Drama" {...field} value={field.value || ""} list="genres" className="bg-background" />
                </FormControl>
                <datalist id="genres">
                  {genres?.map(g => <option key={g} value={g} />)}
                </datalist>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="posterUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Poster URL</FormLabel>
                <FormControl>
                  <Input type="url" placeholder="https://..." {...field} value={field.value || ""} className="bg-background" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="watched"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-border/50 p-4 bg-background/50">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>I have watched this</FormLabel>
                </div>
              </FormItem>
            )}
          />

          {form.watch("watched") && (
            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rating</FormLabel>
                  <FormControl>
                    <div className="py-2">
                      <RatingStars 
                        rating={field.value} 
                        onRatingChange={field.onChange} 
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Personal Notes</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Brilliant cinematography..." 
                    className="resize-none bg-background h-24" 
                    {...field} 
                    value={field.value || ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" disabled={addMovie.isPending}>
            {addMovie.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Add to Watchlist
          </Button>
        </form>
      </Form>
    </div>
  );
}
