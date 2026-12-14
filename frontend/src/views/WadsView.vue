<script setup lang="ts">
import { ref, computed } from "vue";
import WadsList from '../components/wad/WadsList.vue';
import WadDetails from '../components/wad/WadDetails.vue';
import WadForm from "../components/wad/WadForm.vue";
import { wadsServices } from "../services/wadsServices.ts";
import { useAuth } from "@/composables/useAuth.ts";
import type { Wad } from "@/types/Wad.ts";
import '../styles/style.css';

const { user, canManageWad } = useAuth();

const selectedWadId = ref<string | null>(null);
const selectedWad = ref<Wad | null>(null);
const editing = ref(false);
const listVersion = ref(0);
const detailsVersion = ref(0);
const error = ref("");

const canEditOrDeleteSelectedWad = computed(() => canManageWad(selectedWad.value?.UserID));

function selectWad(id: string) {
  selectedWadId.value = id;
  selectedWad.value = null;
  editing.value = false;
}
function createWad() {
  if (!user.value) return;
  selectedWadId.value = null
  selectedWad.value = null
  editing.value = true
}

function startEditingSelectedWad() {
  if (!canEditOrDeleteSelectedWad.value) return;
  editing.value = true;
}

function handleWadLoaded(wadData: Wad) {
  console.log("loaded wad:", wadData, "current user:", user.value);
  selectedWad.value = wadData;
}

function wadSaved() {
  editing.value = false
  listVersion.value++
  detailsVersion.value++
}

async function deleteWad() {
  if (!selectedWadId.value) return
  if (!canEditOrDeleteSelectedWad.value) return
  if (!confirm("Delete this game?")) return

  error.value = ""

  try {
    await wadsServices.delete(selectedWadId.value)
    selectedWadId.value = null
    selectedWad.value = null
    editing.value = false
    listVersion.value++
  } catch (err) {
    error.value = "Cannot delete this wad."
    console.error(err)
  }
}
</script>

<template>
    <main>
      <h1>Waddle dee!</h1>
      <button v-if="user" @click="createWad" id="createWad">Add Wad</button>
      <p v-if="error">{{ error }}</p>
      <p>
        <WadsList
          :key="listVersion" 
          @select="selectWad" />

          <section v-if="selectedWadId && !editing">
            <WadDetails 
            :key="`${selectedWadId}-${detailsVersion}`" 
            :wad-id="selectedWadId"
            @loaded="handleWadLoaded"/>
            <button v-if="canEditOrDeleteSelectedWad" id="EditWad" @click="startEditingSelectedWad">Edit</button>
            <button v-if="canEditOrDeleteSelectedWad" id="DeleteWad" @click="deleteWad">Delete</button>
          </section>
          <section v-if="editing">
            <button @click="editing = false">Cancel edit</button>
            <WadForm
            :wad-id="selectedWadId"
            @saved="wadSaved"/>
          </section>
      </p>
      <footer class="d-flex flex-wrap justify-content-between align-items-center py-3 my-4 border-top">
      <p class="fg-secondary">Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the documentation</p> 
      </footer>
    </main>
  </template>