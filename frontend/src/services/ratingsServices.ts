import { apiFetch } from "@/api/client";
import type { Rating, RatingAverage, RatingInput } from "@/types/Rating";

export const ratingsServices = {
  getByWadId(wadId: string): Promise<Rating[]> {
    return apiFetch<Rating[]>(`/ratings/wad/${wadId}`);
  },

  getAverageByWadId(wadId: string): Promise<RatingAverage> {
    return apiFetch<RatingAverage>(`/ratings/wad/${wadId}/average`);
  },

  create(payload: RatingInput): Promise<void> {
    return apiFetch<void>("/ratings", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  update(id: string, RatingValue: number): Promise<Rating> {
    return apiFetch<Rating>(`/ratings/${id}`, {
      method: "PUT",
      body: JSON.stringify({ RatingValue }),
    });
  },

  delete(id: string): Promise<void> {
    return apiFetch<void>(`/ratings/${id}`, {
      method: "DELETE",
    });
  },
};