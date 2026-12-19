<script setup lang="ts">
interface SessionUser {
  id: string
  name: string
  email: string
  createdAt: string
}

const { data: user, refresh: refreshUser } = await useFetch<SessionUser | null>('/api/auth/me', {
  key: 'session-user'
})

async function handleLogout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await refreshUser()
  await navigateTo('/')
}
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="border-b border-default sticky top-0 z-30 bg-default/90 backdrop-blur">
      <UContainer class="h-16 flex items-center justify-between gap-4">
        <div class="flex items-center gap-6">
          <NuxtLink to="/" class="text-lg font-bold tracking-tight">
            Cinema
          </NuxtLink>

          <nav class="flex items-center gap-4 text-sm">
  <NuxtLink
    to="/"
    exact-active-class="text-primary font-medium"
    class="hover:opacity-80"
  >
    Каталог
  </NuxtLink>
  <NuxtLink
    to="/genres"
    active-class="text-primary font-medium"
    class="hover:opacity-80"
  >
    Жанры
  </NuxtLink>
  <NuxtLink
    to="/favorites"
    active-class="text-primary font-medium"
    class="hover:opacity-80"
  >
    Избранное
  </NuxtLink>
  <NuxtLink
    v-if="user"
    to="/admin"
    active-class="text-primary font-medium"
    class="hover:opacity-80"
  >
    Добавить
  </NuxtLink>
      </nav>

        </div>

        <div class="flex items-center gap-3">
          <template v-if="user">
            <span class="text-sm text-muted hidden sm:inline">
              {{ user.name }}
            </span>
            <UButton size="sm" variant="soft" color="neutral" @click="handleLogout">
              Выйти
            </UButton>
          </template>
          <UButton v-else size="sm" to="/login">
            Войти
          </UButton>
        </div>
      </UContainer>
    </header>

    <main class="flex-1 py-8">
      <UContainer>
        <slot />
      </UContainer>
    </main>
  </div>
</template>
