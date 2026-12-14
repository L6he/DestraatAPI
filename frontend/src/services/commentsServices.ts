import { apiFetch } from "@/api/client";
import type { Comment, CommentInput } from "@/types/Comment";

export const commentsServices = {
  async getByWadId(wadId: string): Promise<Comment[]> {
    const summaries = await apiFetch<Array<{ id: string; WadCommentsTitle: string }>>("/wadcomments");
    const fullComments = await Promise.all(
      summaries.map((item) => apiFetch<Comment>(`/wadcomments/${item.id}`))
    );
    return fullComments.filter((comment) => comment.WadID === wadId);
  },

  create(payload: CommentInput): Promise<void> {
    return apiFetch<void>("/wadcomments", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  delete(id: string): Promise<void> {
    return apiFetch<void>(`/wadcomments/${id}`, {
      method: "DELETE",
    });
  },
};