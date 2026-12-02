<!-- It's like createUpdate but different -->
<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { categoriesServices } from "../../services/categoriesServices";
import type { CategoryInput } from "../../types/Category";
/*, Category*/

const props = defineProps<{
    categoryId?: string | null
}>();

const emit = defineEmits<{
    saved: []
}>();

// const categories = ref<Category[]>([]);
const error = ref("");
const saving = ref(false);

function emptyCategory(): CategoryInput {
    return {
        "CategoryName": "",
        "CategoryDescription": "",
        // "ImageURL": null
    }
}

const form = ref<CategoryInput>(emptyCategory());

/*async function loadCategories() {
    try {
        categories.value = ["01a177d4-b30f-72a1-8d1c-ac44b029d847", "Döner"]; //mingi dummy väärtus
    }
}*/

async function loadCategory() {
    error.value = "";
    if (!props.categoryId) {
        form.value = emptyCategory();
        return;
    }
    try {
        const category = await categoriesServices.getByID(props.categoryId);
        form.value = {
            CategoryName: category.categoryName,
            CategoryDescription: category.CategoryDescription
            // ImageURL: category.ImageURL,
        }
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
        }

        emit("saved");

        if (props.categoryId) {form.value=emptyCategory()}
    } catch (err) {
        error.value = "Saving failed.";
        if (err instanceof Error) {
            console.error(err.message);
        } else {
            console.error('An unknown error occurred:', err);
        }
    } finally {
        saving.value = false;
    }
}

// onMounted(loadCategories);

watch( () => props.categoryId, loadCategory, {immediate: true} ); //vaata, et miski muutuks

</script>

<template>
    <section>
         <h2>{{ categoryId ? "Edit Category": "Create Category" }}</h2> <!-- ternary -->

         <form @submit.prevent="saveCategory">
            <label for="categoryName">Category Name</label><br>
            <input id="categoryName" v-model="form.CategoryName" required /><br><br>

            <label for="categoryDescription">Category Description</label><br>
            <input id="categoryDescription" v-model="form.CategoryDescription" required /><br><br>

           <!--<label for="imageUrl">Where image</label><br>
             <input id="imageUrl" type="url" v-model="form.ImageURL" /><br><br>-->

            <p v-if="error">{{ error }}</p>

            <button id="saveCategory" type="submit" :disabled="saving">
                {{ saving ? "Saving category": "Save Category" }}
            </button>
        </form>
    </section>
</template>