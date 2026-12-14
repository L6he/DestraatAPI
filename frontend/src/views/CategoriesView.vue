<script setup lang="ts">
import { ref } from "vue";
import CategoriesList from '../components/category/CategoriesList.vue';
import CategoryDetails from '../components/category/CategoryDetails.vue';
import CategoryForm from "../components/category/CategoryForm.vue";
import { categoriesServices } from "../services/categoriesServices.ts";
import { useAuth } from "@/composables/useAuth.ts";
import '../styles/style.css';

const { isAdmin } = useAuth();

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
  if (!isAdmin.value) return;
  selectedCategoryId.value = null
  editing.value = true
}

function startEditingCategory() {
  if (!isAdmin.value) return;
  editing.value = true;
}

function categorySaved() {
  editing.value = false
  listVersion.value++
  detailsVersion.value++
}

async function deleteCategory() {
  if (!selectedCategoryId.value) return
  if (!isAdmin.value) return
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
    <main class="container py-5">
      <div class="resource-panel mx-auto p-4">
      <h1 class="text-center text-danger mb-4">Categories</h1>
      <div v-if="isAdmin" class="text-center mb-4">
        <button @click="createCategory" id="createCategory">Add category</button>
      </div>
      <p v-if="error">{{ error }}</p>
      <p>
        <div class="d-flex justify-content-center">

          <div class="mx-auto" style="max-width: 800px;">
            <CategoriesList
              :key="listVersion" 
              @select="selectCategory" />

              <section v-if="selectedCategoryId && !editing" class="resource-details mt-4 p-4 text-center">
                <CategoryDetails 
                :key="`${selectedCategoryId}-${detailsVersion}`" 
                :category-id="selectedCategoryId"/>

                <div v-if="isAdmin" class="mt-3">
                  <button @click="startEditingCategory">Edit</button>
                  <button @click="deleteCategory">Delete</button>
                </div>
              </section>
              <section v-if="editing && isAdmin">
                <button @click="editing = false">Cancel edit</button>
                <CategoryForm
                :category-id="selectedCategoryId"
                @saved="categorySaved"/>
              </section>
          </div>    
        </div>
      </p>
      
      <footer class="container text-center py-4 mt-4 border-top">
      <p class="fg-secondary">Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the documentation</p> 
      </footer>
      </div>
    </main>
  </template>