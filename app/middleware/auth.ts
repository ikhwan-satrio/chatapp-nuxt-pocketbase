export default defineNuxtRouteMiddleware((to) => {
  const { $pb } = useNuxtApp()

  if (!$pb.authStore.isValid) {
    return navigateTo('/auth')
  }
})
