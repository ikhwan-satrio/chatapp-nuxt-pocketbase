<script setup lang="ts">
import { useForm } from "@tanstack/vue-form";
import { toast } from "vue-sonner";

// definePageMeta({
//   middleware: ["auth"],
// });

const { $pb } = useNuxtApp();

const { data: chats } = await useAsyncData("messages", async () => {
  return $pb.collection("messages").getFullList({
    sort: "created",
    expand: "users",
  });
});

const scrollEl = ref<HTMLElement | null>(null);
const currentUserId = computed(() => $pb.authStore.record?.id);

function scrollToBottom() {
  nextTick(() => {
    if (scrollEl.value) {
      scrollEl.value.scrollTop = scrollEl.value.scrollHeight;
    }
  });
}

function initials(name?: string) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatTime(dateStr?: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

const form = useForm({
  defaultValues: {
    content: "",
  },
  onSubmit: async ({ value, formApi }) => {
    try {
      await $pb.collection("messages").create({
        users: $pb.authStore.record?.id,
        content: value.content,
      });
      formApi.reset();
    } catch (e) {
      toast.error((e as Error).message);
    }
  },
});

onMounted(() => {
  scrollToBottom();

  $pb.collection("messages").subscribe("*", () => {
    refreshNuxtData("messages").then(scrollToBottom);
  });
});

onBeforeUnmount(() => {
  $pb.collection("messages").unsubscribe("*");
});
</script>

<template>
  <main
    class="w-full h-screen flex flex-col justify-center items-center px-4 bg-[#14171F] font-sans"
  >
    <div class="w-full max-w-[460px] h-[85%] flex flex-col">
      <UiCard
        class="flex-1 flex flex-col overflow-hidden p-0 gap-0 bg-[#1B1F29] border border-[#2C3140] rounded-[10px] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)]"
      >
        <!-- Header -->
        <UiCardHeader
          class="shrink-0 px-5 py-4 border-b border-[#2C3140] bg-[#20242F]"
        >
          <div class="flex items-center justify-between">
            <div>
              <p
                class="font-mono text-[10px] tracking-[0.18em] text-[#E0A458] mb-0.5"
              >
                LOG
              </p>
              <UiCardTitle
                class="font-semibold text-lg tracking-tight text-[#E9E6DC]"
              >
                Correspondence
              </UiCardTitle>
            </div>
            <span
              class="w-2 h-2 rounded-full bg-[#E0A458] motion-safe:animate-ping-slow"
              aria-hidden="true"
            ></span>
          </div>
        </UiCardHeader>

        <!-- Message list -->
        <UiCardContent class="flex-1 overflow-hidden p-0">
          <div
            ref="scrollEl"
            class="h-full overflow-y-auto px-4 py-5 flex flex-col gap-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-[#2C3140] [&::-webkit-scrollbar-thumb]:rounded-full"
          >
            <template v-if="chats && chats.length">
              <div
                v-for="msg in chats"
                :key="msg.id"
                class="flex items-end gap-2 max-w-[85%]"
                :class="
                  msg.users === currentUserId
                    ? 'self-end flex-row-reverse'
                    : 'self-start'
                "
              >
                <div
                  class="shrink-0 w-[26px] h-[26px] rounded-full flex items-center justify-center font-mono text-[10px] text-[#E9E6DC] bg-[#20242F] border border-[#2C3140]"
                  aria-hidden="true"
                >
                  {{ initials(msg.expand?.users?.name) }}
                </div>
                <div
                  class="rounded-xl border px-3 pt-2 pb-1.5 min-w-[60px]"
                  :class="
                    msg.users === currentUserId
                      ? 'bg-[#E0A458]/[0.14] border-[#E0A458]/35 rounded-br-[3px]'
                      : 'bg-[#20242F] border-[#2C3140] rounded-bl-[3px]'
                  "
                >
                  <p
                    class="text-sm leading-snug text-[#E9E6DC] m-0 break-words"
                  >
                    {{ msg.content }}
                  </p>
                  <span
                    class="block mt-0.5 font-mono text-[10px] text-[#9BA0AD] text-right"
                  >
                    {{ formatTime(msg.created) }}
                  </span>
                </div>
              </div>
            </template>

            <div
              v-else
              class="h-full flex flex-col items-center justify-center text-center gap-1"
            >
              <p class="text-[15px] text-[#E9E6DC] m-0">No entries yet</p>
              <p class="text-[13px] text-[#9BA0AD] m-0">
                Write the first line below.
              </p>
            </div>
          </div>
        </UiCardContent>

        <!-- Composer -->
        <div class="shrink-0 border-t border-[#2C3140] bg-[#20242F] px-3 py-3">
          <form
            class="flex gap-2 items-start"
            @submit.prevent="form.handleSubmit"
          >
            <form.Field name="content">
              <template v-slot="{ field, state }">
                <div class="flex-1">
                  <UiInput
                    :id="field.name"
                    :name="field.name"
                    :value="field.state.value"
                    class="bg-[#14171F] border-[#2C3140] text-[#E9E6DC] placeholder:text-[#9BA0AD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#E0A458]"
                    autocomplete="off"
                    @input="
                      (e: Event) =>
                        field.handleChange((e.target as HTMLInputElement).value)
                    "
                    type="text"
                    placeholder="Say something…"
                    @blur="field.handleBlur"
                  />
                  <template
                    v-if="state.meta.isTouched && state.meta.errors.length"
                  >
                    <em
                      v-for="error of state.meta.errors"
                      :key="String(error)"
                      class="block text-[11px] text-[#E0776B] mt-0.5 not-italic"
                    >
                      {{ error }}
                    </em>
                  </template>
                </div>
              </template>
            </form.Field>
            <form.Subscribe>
              <template v-slot="{ isSubmitting }">
                <UiButton
                  :disabled="isSubmitting"
                  type="submit"
                  class="bg-[#E0A458] text-[#14171F] font-semibold border-none hover:bg-[#ECB26C] disabled:opacity-60"
                >
                  {{ isSubmitting ? "…" : "Send" }}
                </UiButton>
              </template>
            </form.Subscribe>
          </form>
        </div>
      </UiCard>
    </div>
  </main>
</template>
