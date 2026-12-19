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

const { data: user } = useNuxtData<SessionUser | null>('session-user')

const { data: movies, pending, refresh } = await useFetch<MovieItem[]>(
  '/api/favorites',
  {
    immediate: Boolean(user.value),
    default: () => []
  }
)

watch(user, (currentUser) => {
  if (currentUser) {
    refresh()
  } else {
    movies.value = []
  }
})
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-2xl sm:text-3xl font-bold tracking-tight">
      Избранное
    </h1>

    <section
      v-if="!user"
      class="rounded-xl border border-default bg-elevated p-6 space-y-4"
      style="max-width: 440px"
    >
      <p class="text-sm text-muted">
        Войдите или зарегистрируйтесь, чтобы сохранять фильмы в личный список.
      </p>
      <UButton size="sm" to="/login">
        Перейти ко входу
      </UButton>
    </section>

    <section v-else-if="pending" class="text-sm text-muted">
      Загрузка списка...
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

    <section v-else class="space-y-3 text-sm text-muted">
      <p>В избранном пока пусто.</p>
      <UButton size="sm" variant="soft" color="neutral" to="/">
        Выбрать фильм в каталоге
      </UButton>
    </section>
  </div>
</template>
