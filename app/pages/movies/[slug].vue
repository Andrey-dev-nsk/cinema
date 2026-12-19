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

interface SessionUser {
  id: string
  name: string
  email: string
}

const route = useRoute()
const slug = computed(() => String(route.params.slug))

const { data: movie, error } = await useFetch<MovieItem>(() => `/api/movies/${slug.value}`)

if (error.value || !movie.value) {
  throw createError({
    statusCode: error.value?.statusCode ?? 404,
    statusMessage: 'Фильм не найден'
  })
}

const { data: user } = useNuxtData<SessionUser | null>('session-user')

const { data: favorites, refresh: refreshFavorites } = await useFetch<MovieItem[]>(
  '/api/favorites',
  {
    immediate: Boolean(user.value),
    default: () => []
  }
)

watch(user, (currentUser) => {
  if (currentUser) {
    refreshFavorites()
  } else {
    favorites.value = []
  }
})

const isFavorited = computed(() => {
  if (!movie.value || !favorites.value) {
    return false
  }
  return favorites.value.some((item) => item.id === movie.value?.id)
})

const isToggling = ref(false)

async function toggleFavorite() {
  if (!movie.value) {
    return
  }

  if (!user.value) {
    await navigateTo('/login')
    return
  }

  isToggling.value = true
  try {
    await $fetch(`/api/favorites/${movie.value.id}`, {
      method: 'POST'
    })
    await refreshFavorites()
  } finally {
    isToggling.value = false
  }
}
</script>

<template>
  <div v-if="movie" class="space-y-8">
    <div>
      <UButton to="/" variant="ghost" color="neutral" size="sm">
        ← Назад в каталог
      </UButton>
    </div>

        <div class="flex flex-col md:flex-row gap-8 items-start">
      <img
        :src="movie.posterUrl"
        :alt="movie.title"
        class="w-56 sm:w-64 shrink-0 aspect-2/3 object-cover rounded-xl border border-default"
      >

      <div class="flex-1 min-w-0 space-y-4">

        <div class="flex flex-wrap items-center gap-3 text-sm text-muted">
          <span>{{ movie.year }}</span>
          <span>•</span>
          <span>Рейтинг {{ movie.rating }}</span>
        </div>

        <h1 class="text-3xl sm:text-4xl font-bold tracking-tight">
          {{ movie.title }}
        </h1>

        <div class="flex flex-wrap gap-2">
          <UBadge
            v-for="genre in movie.genres"
            :key="genre.slug"
            variant="soft"
            color="neutral"
          >
            {{ genre.name }}
          </UBadge>
        </div>

        <p class="text-muted max-w-2xl leading-relaxed">
          {{ movie.description }}
        </p>

        <div class="pt-2">
          <UButton
            :loading="isToggling"
            :variant="isFavorited ? 'soft' : 'solid'"
            :color="isFavorited ? 'neutral' : 'primary'"
            @click="toggleFavorite"
          >
            {{ isFavorited ? 'В избранном' : 'Добавить в избранное' }}
          </UButton>
        </div>
      </div>
    </div>

    <section class="space-y-3">
      <h2 class="text-xl font-semibold">
        Трейлер
      </h2>

      <div class="aspect-video w-full rounded-xl overflow-hidden border border-default bg-elevated">
        <iframe
          :src="movie.trailerUrl"
          :title="`Трейлер: ${movie.title}`"
          class="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        />
      </div>
    </section>
  </div>
</template>
