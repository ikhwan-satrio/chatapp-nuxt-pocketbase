<script setup lang="ts">
import { useForm } from "@tanstack/vue-form";
import { type } from "arktype";
import { toast } from "vue-sonner";
import { pb } from "~/lib/pocketbase";

definePageMeta({
  middleware: ["users"],
});

const authSchema = type({
  name: "string > 4",
  email: "string.email",
  password: "string > 8",
});

const form = useForm({
  defaultValues: {
    name: "",
    email: "",
    password: "",
  },
  validators: {
    onChange: authSchema,
    onSubmit: authSchema,
  },
  onSubmit: async ({ value }) => {
    try {
      await pb.collection("users").create({
        ...value,
        passwordConfirm: value.password,
      });
      await pb
        .collection("users")
        .authWithPassword(value.email, value.password);

      toast.success("login complete");
    } catch (e) {
      toast.error((e as Error).message);
    }
  },
});
</script>

<template>
  <main class="w-full h-screen flex justify-center items-center">
    <UiCard class="w-75">
      <UiCardHeader>
        <UiCardTitle>getting started</UiCardTitle>
      </UiCardHeader>

      <UiCardContent>
        <form
          class="flex flex-col gap-5"
          @submit="
            (e) => {
              e.preventDefault();
              e.stopPropagation();
              form.handleSubmit();
            }
          "
        >
          <div>
            <form.Field name="name">
              <template v-slot="{ field, state }">
                <UiLabel :htmlFor="field.name">Name:</UiLabel>
                <UiInput
                  :id="field.name"
                  :name="field.name"
                  :value="field.state.value"
                  @input="
                    (e: Event) =>
                      field.handleChange((e.target as HTMLInputElement).value)
                  "
                  type="text"
                  placeholder="johndoe"
                  @blur="field.handleBlur"
                />
                <template v-if="state.meta.isTouched">
                  <em v-for="error of state.meta.errors">{{ error }}</em>
                  {{ state.meta.isValidating ? "Validating..." : null }}
                </template>
              </template>
            </form.Field>
          </div>
          <div>
            <form.Field name="email">
              <template v-slot="{ field, state }">
                <UiLabel :htmlFor="field.name">Email:</UiLabel>
                <UiInput
                  :id="field.name"
                  :name="field.name"
                  :value="field.state.value"
                  @input="
                    (e: Event) =>
                      field.handleChange((e.target as HTMLInputElement).value)
                  "
                  type="email"
                  placeholder="johndoe@gmail.com"
                  @blur="field.handleBlur"
                />
                <template v-if="state.meta.isTouched">
                  <em v-for="error of state.meta.errors">{{ error }}</em>
                  {{ state.meta.isValidating ? "Validating..." : null }}
                </template>
              </template>
            </form.Field>
          </div>

          <div>
            <form.Field name="password">
              <template v-slot="{ field, state }">
                <UiLabel :htmlFor="field.name">Password:</UiLabel>
                <UiInput
                  :id="field.name"
                  :name="field.name"
                  :value="field.state.value"
                  @input="
                    (e: Event) =>
                      field.handleChange((e.target as HTMLInputElement).value)
                  "
                  type="password"
                  placeholder="********"
                  @blur="field.handleBlur"
                />
                <template v-if="state.meta.isTouched">
                  <em v-for="error of state.meta.errors">{{ error }}</em>
                  {{ state.meta.isValidating ? "Validating..." : null }}
                </template>
              </template>
            </form.Field>
          </div>

          <form.Subscribe>
            <template v-slot="{ canSubmit, isSubmitting }">
              <UiButton type="submit" :disabled="!canSubmit">
                {{ isSubmitting ? "..." : "Submit" }}
              </UiButton>
            </template>
          </form.Subscribe>
        </form>
      </UiCardContent>
    </UiCard>
  </main>
</template>
