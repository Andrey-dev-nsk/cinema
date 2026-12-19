<script setup lang="ts">
interface GenreItem {
  slug: string
  name: string
}

const { data: genres, pending } = await useFetch<GenreItem[]>('/api/genres')
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-2xl sm:text-3xl font-bold tracking-tight">
      Жанры
    </h1>

    <section v-if="pending" class="text-sm text-muted">
      Загрузка жанров...
    </section>

    <section
      v-else-if="genres && genres.length > 0"
      class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <NuxtLink
        v-for="genre in genres"
        :key="genre.slug"
        :to="{ path: '/', query: { genre: genre.slug } }"
        class="rounded-xl border border-default bg-elevated p-5 flex items-center justify-between transition hover:border-primary"
      >
        <span class="font-semibold">{{ genre.name }}</span>
        <span class="text-sm text-muted">→</span>
      </NuxtLink>
    </section>

    <section v-else class="text-sm text-muted">
      Жанры пока не добавлены.
    </section>
  </div>
</template>
