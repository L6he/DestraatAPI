<script setup lang="ts">
import { ref, watch } from "vue";
import { wadsServices } from "@/services/wadsServices";
import type { Wad } from "../../types/Wad";
import WadRatings from "./WadRatings.vue";
import WadComments from "./WadComments.vue";

const props = defineProps<{
  wadId: string;
}>();

const emit = defineEmits<{
  loaded: [wad: Wad];
}>();

const wad = ref<Wad | null>(null);
const error = ref("");
const loading = ref(false);

async function loadWad(id: string) {
  wad.value = null;
  loading.value = true;
  error.value = "";

  try {
    const loadedWad = await wadsServices.getByID(id);
    wad.value = loadedWad;
    emit("loaded", loadedWad);
  } catch (err) {
    error.value = "Cannot get wad.";
    console.error(err);
  } finally {
    loading.value = false;
  }
}

watch(() => props.wadId, loadWad, { immediate: true });
</script>

<template>
  <section>
    <h2>Wad Details</h2>
    <hr />
    <p v-if="loading">Loading wad info...</p>
    <p v-else-if="error">{{ error }}</p>
    <div v-else-if="wad">
      <h3 id="wadNameDetail">{{ wad.WadName }}</h3>
      <p id="wadDescriptionDetail">{{ wad.WadDescription }}</p>
      <p id="wadReleaseDateDetail">Released {{ wad.ReleaseDate }}</p>
      <!-- <p><img src="{{ wad.imageURL }}" alt=""></p> -->
      <p id="wadCategoryDetail">Category {{ wad.CategoryID }}</p>
      <p id="wadDownloadDetail">{{ wad.Downloads }} downloads</p>

      <WadRatings :wad-id="wadId" />
      <WadComments :wad-id="wadId" />
    </div>
  </section>
</template>