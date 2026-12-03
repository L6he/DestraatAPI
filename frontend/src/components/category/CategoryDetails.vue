<script setup lang="ts">
import {ref, watch} from "vue";
import { categoriesServices } from "@/services/categoriesServices";
import type { Category } from "../../types/Category";
const props = defineProps<{
    CategoryID: string
}>()

const category = ref<Category | null>(null)
const error = ref("")
const loading = ref(false)

async function loadCategory(id: string) {
    category.value = null
    loading.value = true
    error.value = ""

    try {
        category.value = await categoriesServices.getByID(id);
    } catch (err) {
        error.value = "Cannot get category.";
        console.error(err);
    } finally {
        loading.value = false;
    }
}

watch( () => props.categoryId, loadCategory, {immediate: true});
</script>

<template>
    <section>
        <h2>Category Details</h2>
            <hr>
        <p v-if="loading">Loading category info...</p>
        <p v-else-if="error">{{ error }}</p>
        <div v-else-if="category">
            <h3 id="categoryNameDetail">{{ category.CategoryName }}</h3>
            <p id="categoryDescriptionDetail">{{ category.CategoryDescription }}</p>
            <!-- <p><img src="{{ category.imageURL }}" alt=""></p> -->
        </div>
    </section>
</template>