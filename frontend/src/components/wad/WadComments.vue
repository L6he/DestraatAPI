<script setup lang="ts">
import { ref, watch } from "vue";
import { commentsServices } from "@/services/commentsServices";
import { useAuth } from "@/composables/useAuth";
import type { Comment } from "@/types/Comment";

const props = defineProps<{
  wadId: string;
}>();

const { user } = useAuth();

const comments = ref<Comment[]>([]);
const title = ref("");
const content = ref("");
const loading = ref(false);
const saving = ref(false);
const error = ref("");
const validationError = ref("");

async function loadComments() {
  loading.value = true;
  error.value = "";
  try {
    comments.value = await commentsServices.getByWadId(props.wadId);
  } catch (err: any) {
    error.value = err?.message || "Failed to load comments.";
  } finally {
    loading.value = false;
  }
}

async function handleSubmit() {
  validationError.value = "";
  error.value = "";

  if (!user.value) {
    validationError.value = "You must be logged in to comment.";
    return;
  }

  const trimmedTitle = title.value.trim();
  const trimmedContent = content.value.trim();

  if (!trimmedTitle || !trimmedContent) {
    validationError.value = "Both title and comment text are required.";
    return;
  }

  saving.value = true;
  try {
    await commentsServices.create({
      UserID: user.value.id,
      WadID: props.wadId,
      WadCommentsTitle: trimmedTitle,
      WadCommentsContent: trimmedContent,
    });
    title.value = "";
    content.value = "";
    await loadComments();
  } catch (err: any) {
    error.value = err?.message || "Failed to post comment.";
  } finally {
    saving.value = false;
  }
}

function canDelete(comment: Comment): boolean {
  if (!user.value) return false;
  return comment.UserID === user.value.id || user.value.UserStatus === "Admin";
}

async function handleDelete(commentId: string) {
  if (!confirm("Delete this comment?")) return;

  error.value = "";
  try {
    await commentsServices.delete(commentId);
    await loadComments();
  } catch (err: any) {
    error.value = err?.message || "Cannot delete this comment.";
  }
}

watch(() => props.wadId, loadComments, { immediate: true });
</script>

<template>
  <section class="mt-4 pt-3 border-top">
    <h4>Comments ({{ comments.length }})</h4>

    <!-- Comment Form (Logged-in users only) -->
    <form v-if="user" @submit.prevent="handleSubmit" class="mb-4">
      <div class="mb-2">
        <input
          v-model="title"
          type="text"
          class="form-control"
          placeholder="Comment title..."
          :disabled="saving"
        />
      </div>
      <div class="mb-2">
        <textarea
          v-model="content"
          rows="3"
          class="form-control"
          placeholder="Write your comment about this WAD..."
          :disabled="saving"
        ></textarea>
        <small v-if="validationError" class="text-danger">{{ validationError }}</small>
      </div>
      <button type="submit" :disabled="saving || !title.trim() || !content.trim()">
        {{ saving ? "Posting..." : "Post Comment" }}
      </button>
    </form>

    <!-- Guest Prompt -->
    <p v-else class="text-muted">
      <RouterLink to="/login">Sign in</RouterLink> to leave a comment.
    </p>

    <!-- API Error & Loading States -->
    <p v-if="error" class="text-danger">{{ error }}</p>
    <p v-if="loading">Loading comments...</p>

    <!-- Comments List -->
    <div v-else-if="comments.length > 0">
      <div
        v-for="comment in comments"
        :key="comment.id"
        class="p-3 mb-2 border rounded"
      >
        <div class="d-flex justify-content-between align-items-center mb-1">
          <strong>{{ comment.WadCommentsTitle }}</strong>
          <div>
            <small v-if="comment.createdAt" class="text-muted me-2">
              {{ new Date(comment.createdAt).toLocaleDateString() }}
            </small>
            <button
              v-if="canDelete(comment)"
              type="button"
              class="btn btn-sm btn-outline-danger"
              @click="handleDelete(comment.id)"
            >
              Delete
            </button>
          </div>
        </div>
        <p class="mb-0">{{ comment.WadCommentsContent }}</p>
      </div>
    </div>

    <p v-else class="text-muted">No comments yet. Be the first to share your thoughts!</p>
  </section>
</template>