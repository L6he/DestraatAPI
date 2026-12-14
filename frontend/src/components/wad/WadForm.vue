<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { wadsServices } from "../../services/wadsServices";
import { categoriesServices } from "../../services/categoriesServices";
import { useAuth } from "@/composables/useAuth";
import type { WadInput } from "../../types/Wad";
import type { CategorySummary } from "../../types/Category";

const props = defineProps<{
  wadId?: string | null;
}>();

const emit = defineEmits<{
  saved: [];
}>();

const { user } = useAuth();

const categories = ref<CategorySummary[]>([]);
const error = ref("");
const saving = ref(false);

function emptyWad(): WadInput {
  return {
    WadName: "",
    WadDescription: "",
    ReleaseDate: "",
    CategoryID: "",
    ImageURL: null,
  };
}

const form = ref<WadInput>(emptyWad());

async function loadCategories() {
  try {
    categories.value = await categoriesServices.getAll();
  } catch (err) {
    console.error("Failed to load categories:", err);
  }
}

async function loadWad() {
  error.value = "";
  if (!props.wadId) {
    form.value = emptyWad();
    return;
  }

  try {
    const wad = await wadsServices.getByID(props.wadId);
    form.value = {
      WadName: wad.WadName,
      WadDescription: wad.WadDescription,
      ReleaseDate: wad.ReleaseDate ? String(wad.ReleaseDate).slice(0, 10) : "",
      CategoryID: wad.CategoryID,
      ImageURL: wad.ImageURL,
    };
  } catch (err) {
    error.value = "Cannot load this WAD.";
    console.error(err);
  }
}

async function saveWad() {
  saving.value = true;
  error.value = "";

  try {
    if (props.wadId) {
      await wadsServices.update(props.wadId, form.value);
    } else {
      const payload: WadInput = {
        ...form.value,
        ...(user.value?.id ? { UserID: user.value.id } : {}),
      };
      await wadsServices.create(payload);
      form.value = emptyWad();
    }

    emit("saved");
  } catch (err) {
    error.value = "Saving failed.";
    console.error(err instanceof Error ? err.message : err);
  } finally {
    saving.value = false;
  }
}

onMounted(loadCategories);

watch(() => props.wadId, loadWad, { immediate: true });
</script>

<template>
  <section class="wad-form">
    <h2>{{ wadId ? "Edit WAD" : "Create WAD" }}</h2>

    <form @submit.prevent="saveWad">
      <div class="field">
        <label for="wadName">WAD Name</label>
        <input id="wadName" v-model.trim="form.WadName" required />
      </div>

      <div class="field">
        <label for="wadDescription">WAD Description</label>
        <textarea id="wadDescription" v-model.trim="form.WadDescription" rows="4" required />
      </div>

      <div class="field">
        <label for="releaseDate">Release Date</label>
        <input id="releaseDate" type="date" v-model="form.ReleaseDate" required />
      </div>

      <div class="field">
        <label for="category">Category</label>
        <select id="category" v-model="form.CategoryID" required>
          <option value="" disabled>Select a category</option>
          <option
            v-for="cat in categories"
            :key="cat.id"
            :value="cat.id"
          >
            {{ cat.CategoryName }}
          </option>
        </select>
      </div>

      <div class="field">
        <label for="imageUrl">Image URL</label>
        <input id="imageUrl" type="url" v-model="form.ImageURL" placeholder="https://..." />
      </div>

      <p v-if="error" class="error">{{ error }}</p>

      <button id="saveWad" type="submit" :disabled="saving">
        {{ saving ? "Saving WAD..." : "Save WAD" }}
      </button>
    </form>
  </section>
</template>

<style scoped>
.wad-form {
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