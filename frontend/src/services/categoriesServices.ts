import { apiFetch } from "@/api/client";
import type { Category, CategorySummary, CategoryInput } from "../types/Category";
const API_URL = import.meta.env.VITE_BACKEND_URL;

export const categoriesServices = {
    getAll(): Promise<CategorySummary[]> {
        return apiFetch<CategorySummary[]>("/categories")
    },

    getByID(id: string): Promise<Category> {
        return apiFetch<Category>(`/categories/${id}`);
    },

    create(category:CategoryInput): Promise<void> {
        return apiFetch<void>("/categories", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(category)
        });
    },

    update(id: string, category: CategoryInput): Promise<void> {
        return apiFetch<void>(`/categories/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(category)
        });
    },
    
    delete(id: string): Promise<void> {
        return apiFetch<void>(`/categories/${id}`, {
            method: "DELETE"
        });
    }
}