<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { categoriesServices } from '../../services/categoriesServices';
import type { CategorySummary } from '../../types/Category';

const categories = ref<CategorySummary[]>([]);
const loading = ref(false);
const error = ref("");
const emit = defineEmits<{
    select: [id:string]
}>();

async function loadCategories() {
    loading.value = true;
    error.value = "";

    try {
        categories.value = await categoriesServices.getAll();
    } catch (err) {
        error.value = "Cannot load categories, womp womp :c";
        console.log(err);
    } finally {
        loading.value = false;
    }
}

onMounted(loadCategories);
</script>

<template>
    <section>
        <!--Html-i ja vue süntaks segamisi-->
        <h2>Categories</h2>
        <button @click="loadCategories" class="btn btn-info">Refresh</button>
         <p v-if="loading">Loading categories...</p> <!-- here we go again, v for vue -->
         <p v-else-if="error">{{ error }}</p>
         <p v-else-if="categories.length === 0">No categories found</p>
         <ul v-else> 
            <li v-for="category in categories" :key="category.id">
                <button :id="category.id" @click="emit('select', category.id) " class="btn btn-info">{{ category.CategoryName }}</button> ( {{ category.id }} )
                <!-- hooh -->
            </li>
         </ul>
    </section>
</template>
