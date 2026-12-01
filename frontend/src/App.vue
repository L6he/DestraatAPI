<script setup lang="ts">
import { ref } from "vue";
import { createRouter, createWebHistory } from "vue-router";

import WadsView from "./views/WadsView.vue";
// teiste vaadete impordid käivad siia ka

</script>

<template>
  <div>
    <header>
      
      <nav>
        <!-- validate that user is logged in here, block off any routerlinks that unlogged in user shouldn't have access to -->
        <RouterLink to="/wads">Wads</RouterLink><br>
        <RouterLink to="/users">Users</RouterLink>
      </nav>
      
      <h1 class="gradient-text">DESTRAAT</h1> <!-- moved for styling -->
    </header>

    <main>
      <RouterView />
    </main>
  </div>
</template>

<style scoped></style>
