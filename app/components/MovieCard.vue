<script setup lang="ts">
interface GenreItem {
  slug: string
  name: string
}

interface MovieItem {
  id: string
  slug: string
  title: string
  description: string
  year: number
  rating: number
  posterUrl: string
  genres: GenreItem[]
}

defineProps<{
  movie: MovieItem
}>()
</script>

<template>
  <NuxtLink
    :to="`/movies/${movie.slug}`"
    class="group rounded-xl border border-default overflow-hidden flex flex-col bg-elevated transition hover:border-primary"
  >
    <img
      :src="movie.posterUrl"
      :alt="movie.title"
      class="w-full aspect-2/3 object-cover"
    >

    <div class="p-4 flex-1 flex flex-col gap-2">
      <div class="flex items-start justify-between gap-2">
        <h2 class="font-semibold group-hover:text-primary transition">
          {{ movie.title }}
        </h2>
        <span class="text-sm font-medium shrink-0">
          {{ movie.rating }}
        </span>
      </div>

      <p class="text-xs text-muted">
        {{ movie.year }} • {{ movie.genres.map((g) => g.name).join(', ') }}
      </p>

      <p class="text-sm text-muted line-clamp-2">
        {{ movie.description }}
      </p>
    </div>
  </NuxtLink>
</template>
