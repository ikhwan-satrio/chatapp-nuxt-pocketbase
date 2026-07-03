import PocketBase from 'pocketbase'

export default defineNuxtPlugin(async (nuxtApp) => {
  const pb = new PocketBase('http://127.0.0.1:8090')

  if (import.meta.server) {
    const cookie = useRequestHeaders(['cookie'])?.cookie || ''
    pb.authStore.loadFromCookie(cookie)
  }

  pb.authStore.onChange(() => {
    if (import.meta.client) {
      document.cookie = pb.authStore.exportToCookie({ httpOnly: false })
    }
  })

  if (import.meta.server) {
    nuxtApp.hook('app:rendered', () => {
      useRequestEvent()?.node.res.setHeader(
        'set-cookie',
        pb.authStore.exportToCookie({ httpOnly: false })
      )
    })
  }

  return { provide: { pb } }
})
