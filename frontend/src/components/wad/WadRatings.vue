<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { ratingsServices } from "@/services/ratingsServices";
import { useAuth } from "@/composables/useAuth";
import type { Rating, RatingAverage } from "@/types/Rating";

const props = defineProps<{
  wadId: string;
}>();

const { user } = useAuth();

const ratings = ref<Rating[]>([]);
const average = ref<RatingAverage>({
  WadID: props.wadId,
  averageRating: 0,
  ratingCount: 0,
});
const selectedRating = ref<number>(5);
const loading = ref(false);
const saving = ref(false);
const error = ref("");
const validationError = ref("");

const userExistingRating = computed(() => {
  if (!user.value) return null;
  return ratings.value.find((r) => r.UserID === user.value!.id) ?? null;
});

function renderStars(value: number): string {
  const rounded = Math.round(value);
  return "★".repeat(rounded) + "☆".repeat(5 - rounded);
}

async function loadRatings() {
  loading.value = true;
  error.value = "";
  try {
    const [listData, avgData] = await Promise.all([
      ratingsServices.getByWadId(props.wadId),
      ratingsServices.getAverageByWadId(props.wadId),
    ]);
    ratings.value = listData;
    average.value = avgData;

    if (userExistingRating.value) {
      selectedRating.value = userExistingRating.value.RatingValue;
    } else {
      selectedRating.value = 5;
    }
  } catch (err: any) {
    error.value = err?.message || "Failed to load ratings.";
  } finally {
    loading.value = false;
  }
}

async function handleSubmit() {
  validationError.value = "";
  error.value = "";

  if (!user.value) {
    validationError.value = "You must be logged in to rate this WAD.";
    return;
  }

  const numericRating = Number(selectedRating.value);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    validationError.value = "Please select a rating between 1 and 5 stars.";
    return;
  }

  saving.value = true;
  try {
    if (userExistingRating.value) {
      await ratingsServices.update(userExistingRating.value.id, numericRating);
    } else {
      await ratingsServices.create({
        RatingValue: numericRating,
        UserID: user.value.id,
        WadID: props.wadId,
      });
    }
    await loadRatings();
  } catch (err: any) {
    error.value = err?.message || "Failed to submit rating.";
  } finally {
    saving.value = false;
  }
}

async function handleDelete(ratingId: string) {
  if (!confirm("Remove this rating?")) return;

  saving.value = true;
  error.value = "";
  try {
    await ratingsServices.delete(ratingId);
    await loadRatings();
  } catch (err: any) {
    error.value = err?.message || "Failed to delete rating.";
  } finally {
    saving.value = false;
  }
}

function canDelete(rating: Rating): boolean {
  if (!user.value) return false;
  return rating.UserID === user.value.id || user.value.UserStatus === "Admin";
}

watch(() => props.wadId, loadRatings, { immediate: true });
</script>

<template>
  <section class="mt-4 pt-3 border-top">
    <h4>Ratings</h4>

    <!-- Average Rating Summary -->
    <div class="mb-3">
      <p v-if="average.ratingCount > 0" class="mb-1">
        <strong>{{ renderStars(average.averageRating) }}</strong>
        {{ average.averageRating.toFixed(1) }} / 5
        ({{ average.ratingCount }} {{ average.ratingCount === 1 ? "rating" : "ratings" }})
      </p>
      <p v-else class="text-muted mb-1">No ratings yet. Be the first to rate this WAD!</p>
    </div>

    <!-- Rating Form (Logged-in users only) -->
    <form v-if="user" @submit.prevent="handleSubmit" class="mb-4">
      <label class="form-label d-block mb-1">
        {{ userExistingRating ? "Update your rating:" : "Rate this WAD:" }}
      </label>

      <div class="d-flex align-items-center gap-2 mb-2">
        <button
          v-for="star in 5"
          :key="star"
          type="button"
          class="btn btn-sm"
          :class="star <= selectedRating ? 'btn-warning' : 'btn-outline-secondary'"
          :disabled="saving"
          @click="selectedRating = star"
        >
          {{ star }} ★
        </button>

        <button type="submit" :disabled="saving">
          {{ saving ? "Saving..." : userExistingRating ? "Update Rating" : "Submit Rating" }}
        </button>

        <button
          v-if="userExistingRating"
          type="button"
          class="btn btn-sm btn-outline-danger"
          :disabled="saving"
          @click="handleDelete(userExistingRating.id)"
        >
          Remove
        </button>
      </div>

      <small v-if="validationError" class="text-danger d-block">{{ validationError }}</small>
    </form>

    <!-- Guest Prompt -->
    <p v-else class="text-muted">
      <RouterLink to="/login">Sign in</RouterLink> to rate this WAD.
    </p>

    <!-- API Error & Loading States -->
    <p v-if="error" class="text-danger">{{ error }}</p>
    <p v-if="loading">Loading ratings...</p>

    <!-- Individual Ratings List -->
    <div v-else-if="ratings.length > 0">
      <div
        v-for="rating in ratings"
        :key="rating.id"
        class="p-2 mb-2 border rounded d-flex justify-content-between align-items-center"
      >
        <span>
          <strong>{{ renderStars(rating.RatingValue) }}</strong>
          ({{ rating.RatingValue }}/5)
          <small v-if="user && rating.UserID === user.id" class="text-muted ms-2">(You)</small>
        </span>

        <button
          v-if="canDelete(rating)"
          type="button"
          class="btn btn-sm btn-outline-danger"
          :disabled="saving"
          @click="handleDelete(rating.id)"
        >
          Delete
        </button>
      </div>
    </div>
  </section>
</template>