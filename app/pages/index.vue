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
  trailerUrl: string
  isFeatured: boolean
  genres: GenreItem[]
}

const route = useRoute()
const selectedGenre = ref(typeof route.query.genre === 'string' ? route.query.genre : '')

watch(
  () => route.query.genre,
  (nextGenre) => {
    selectedGenre.value = typeof nextGenre === 'string' ? nextGenre : ''
  }
)

const searchQuery = ref('')

const { data: genres } = await useFetch<GenreItem[]>('/api/genres')

const { data: movies, pending } = await useFetch<MovieItem[]>('/api/movies', {
  query: {
    genre: selectedGenre,
    search: searchQuery
  }
})

const featuredMovie = computed(() => {
  if (selectedGenre.value || searchQuery.value.trim()) {
    return null
  }
  return movies.value?.find((item) => item.isFeatured) ?? null
})
</script>

<template>
  <div class="space-y-8">
    <section
      v-if="featuredMovie"
      class="rounded-2xl border border-default p-6 sm:p-8 grid gap-6 md:grid-cols-[1fr_240px] items-center bg-elevated"
    >
      <div class="space-y-4">
        <div class="flex flex-wrap items-center gap-2 text-xs text-muted">
          <UBadge variant="soft">
            Фильм дня
          </UBadge>
          <span>{{ featuredMovie.year }}</span>
          <span>•</span>
          <span>Рейтинг {{ featuredMovie.rating }}</span>
        </div>

        <h1 class="text-3xl sm:text-4xl font-bold tracking-tight">
          {{ featuredMovie.title }}
        </h1>

        <p class="text-muted max-w-2xl">
          {{ featuredMovie.description }}
        </p>

        <div class="flex flex-wrap gap-2">
          <UBadge
            v-for="genre in featuredMovie.genres"
            :key="genre.slug"
            color="neutral"
            variant="outline"
          >
            {{ genre.name }}
          </UBadge>
        </div>

        <div class="pt-2">
          <UButton :to="`/movies/${featuredMovie.slug}`">
            Смотреть трейлер
          </UButton>
        </div>
      </div>

      <img
        :src="featuredMovie.posterUrl"
        :alt="featuredMovie.title"
        class="w-full aspect-2/3 object-cover rounded-xl border border-default hidden md:block"
      >
    </section>

    <section class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="flex flex-wrap items-center gap-2">
        <UButton
          size="sm"
          :variant="selectedGenre === '' ? 'solid' : 'soft'"
          :color="selectedGenre === '' ? 'primary' : 'neutral'"
          @click="selectedGenre = ''"
        >
          Все жанры
        </UButton>

        <UButton
          v-for="genre in genres"
          :key="genre.slug"
          size="sm"
          :variant="selectedGenre === genre.slug ? 'solid' : 'soft'"
          :color="selectedGenre === genre.slug ? 'primary' : 'neutral'"
          @click="selectedGenre = genre.slug"
        >
          {{ genre.name }}
        </UButton>
      </div>

      <UInput
        v-model="searchQuery"
        placeholder="Поиск по названию..."
        class="w-full sm:w-64"
      />
    </section>

    <section v-if="pending" class="text-sm text-muted">
      Загрузка каталога...
    </section>

    <section
      v-else-if="movies && movies.length > 0"
      class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
            <MovieCard
        v-for="movie in movies"
        :key="movie.id"
        :movie="movie"
      />

    </section>

    <section v-else class="text-sm text-muted py-8">
      По текущему фильтру фильмы не найдены.
    </section>
  </div>
</template>
