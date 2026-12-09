<script setup lang="ts">
import { ref, watch } from "vue";
import { categoriesServices } from "../../services/categoriesServices";
import type { CategoryInput } from "../../types/Category";

const props = defineProps<{
  categoryId?: string | null;
}>();

const emit = defineEmits<{
  saved: [];
}>();

const error = ref("");
const saving = ref(false);

function emptyCategory(): CategoryInput {
  return {
    CategoryName: "",
    CategoryDescription: "",
  };
}

const form = ref<CategoryInput>(emptyCategory());

async function loadCategory() {
  error.value = "";
  if (!props.categoryId) {
    form.value = emptyCategory();
    return;
  }

  try {
    const category = await categoriesServices.getByID(props.categoryId);
    form.value = {
      CategoryName: category.CategoryName,
      CategoryDescription: category.CategoryDescription,
    };
  } catch (err) {
    error.value = "Cannot load this category.";
    console.error(err);
  }
}

async function saveCategory() {
  saving.value = true;
  error.value = "";

  try {
    if (props.categoryId) {
      await categoriesServices.update(props.categoryId, form.value);
    } else {
      await categoriesServices.create(form.value);
      form.value = emptyCategory();
    }

    emit("saved");
  } catch (err) {
    error.value = "Saving failed.";
    console.error(err instanceof Error ? err.message : err);
  } finally {
    saving.value = false;
  }
}

watch(() => props.categoryId, loadCategory, { immediate: true });
</script>

<template>
  <section class="category-form">
    <h2>{{ categoryId ? "Edit Category" : "Create Category" }}</h2>

    <form @submit.prevent="saveCategory">
      <div class="field">
        <label for="categoryName">Category Name</label>
        <input id="categoryName" v-model.trim="form.CategoryName" required />
      </div>

      <div class="field">
        <label for="categoryDescription">Category Description</label>
        <textarea
          id="categoryDescription"
          v-model.trim="form.CategoryDescription"
          rows="4"
          required
        />
      </div>

      <p v-if="error" class="error">{{ error }}</p>

      <button id="saveCategory" type="submit" :disabled="saving">
        {{ saving ? "Saving category..." : "Save Category" }}
      </button>
    </form>
  </section>
</template>

<style scoped>
.category-form {
  max-width: 480px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 1rem;
}

.error {
  color: #e53e3e;
  margin-bottom: 0.75rem;
}
</style>