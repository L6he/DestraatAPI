<script setup lang="ts">
import { ref } from "vue";
import CategoriesList from '../components/category/CategoriesList.vue';
import CategoriyDetails from '../components/category/CategoryDetails.vue';
import CategoryForm from "../components/category/CategoryForm.vue";
import { categoriesServices } from "../services/categoriesServices.ts";
import '../styles/style.css';

const selectedCategoryId = ref<string | null>(null);
const editing = ref(false);
const listVersion = ref(0);
const detailsVersion = ref(0);
const error = ref("");

function selectCategory(id: string) {
  selectedCategoryId.value = id;
  editing.value = false;
}
function createCategory() {
  selectedCategoryId.value = null
  editing.value = true
}

function categorySaved() {
  editing.value = false
  listVersion.value++
  detailsVersion.value++
}

async function deleteCategory() {
  if (!selectedCategoryId.value) return
  if (!confirm("Remove this Category?")) return

  error.value = ""

  try {
    await categoriesServices.delete(selectedCategoryId.value)
    selectedCategoryId.value = null
    editing.value = false
    listVersion.value++
  } catch (err) {
    error.value = "Cannot remove this category."
    console.error(err)
  }
}
</script>

<template>
    <main>
      <h1>Categories</h1>
      <button @click="createCategory" id="createCategory">Add category</button>
      <p v-if="error">{{ error }}</p>
      <p>
        <CategoriesList
          :key="listVersion" 
          @select="selectCategory" />

          <section v-if="selectedCategoryId && !editing">
            <CategoryDetails 
            :key="`${selectedCategoryId}-${detailsVersion}`" 
            :category-id="selectedCategoryId"/>
            <button @click="editing = true">Edit</button>
            <button @click="deleteCategory">Delete</button>
          </section>
          <section v-if="editing">
            <button @click="editing = false">Cancel edit</button>
            <CategoryForm
            :category-id="selectedCategoryId"
            @saved="categorySaved"/>
          </section>
      </p>
      <footer class="d-flex flex-wrap justify-content-between align-items-center py-3 my-4 border-top">
      <p class="fg-secondary">Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the documentation</p> 
      </footer>
    </main>
  </template>