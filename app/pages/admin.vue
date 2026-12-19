<script setup lang="ts">
interface GenreItem {
  slug: string
  name: string
}

interface SessionUser {
  id: string
  name: string
  email: string
}

const { data: user } = useNuxtData<SessionUser | null>('session-user')
const { data: genres } = await useFetch<GenreItem[]>('/api/genres')

const title = ref('')
const slug = ref('')
const description = ref('')
const year = ref(2025)
const rating = ref(8.0)
const posterUrl = ref('/posters/interstellar.svg')
const trailerUrl = ref('')
const selectedGenres = ref<string[]>([])
const isFeatured = ref(false)
const errorMessage = ref('')
const isSubmitting = ref(false)

function toggleGenre(genreSlug: string) {
  if (selectedGenres.value.includes(genreSlug)) {
    selectedGenres.value = selectedGenres.value.filter((item) => item !== genreSlug)
  } else {
    selectedGenres.value = [...selectedGenres.value, genreSlug]
  }
}

async function handleSubmit() {
  errorMessage.value = ''
  isSubmitting.value = true

  try {
    const created = await $fetch<{ slug: string }>('/api/movies', {
      method: 'POST',
      body: {
        title: title.value,
        slug: slug.value,
        description: description.value,
        year: year.value,
        rating: rating.value,
        posterUrl: posterUrl.value,
        trailerUrl: trailerUrl.value,
        isFeatured: isFeatured.value,
        genreSlugs: selectedGenres.value
      }
    })

    await navigateTo(`/movies/${created.slug}`)
  } catch (err: unknown) {
    const fetchError = err as { data?: { statusMessage?: string }; statusMessage?: string }
    errorMessage.value =
      fetchError?.data?.statusMessage ||
      fetchError?.statusMessage ||
      'Не удалось добавить фильм'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto py-4 space-y-6" style="max-width: 560px">
    <h1 class="text-2xl font-bold tracking-tight">
      Добавить фильм
    </h1>

    <section
      v-if="!user"
      class="rounded-xl border border-default bg-elevated p-6 space-y-4"
    >
      <p class="text-sm text-muted">
        Войдите в аккаунт, чтобы добавлять фильмы в каталог.
      </p>
      <UButton size="sm" to="/login">
        Перейти ко входу
      </UButton>
    </section>

    <form
      v-else
      class="rounded-2xl border border-default bg-elevated p-6 space-y-4"
      @submit.prevent="handleSubmit"
    >
      <div class="space-y-1">
        <label class="text-xs font-medium text-muted block">Название</label>
        <UInput v-model="title" size="sm" placeholder="Дюна: Часть вторая" class="w-full" required />
      </div>

      <div class="space-y-1">
        <label class="text-xs font-medium text-muted block">Slug (латиница, цифры, дефис)</label>
        <UInput v-model="slug" size="sm" placeholder="dune-part-two" class="w-full" required />
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="space-y-1">
          <label class="text-xs font-medium text-muted block">Год</label>
          <UInput v-model.number="year" size="sm" type="number" class="w-full" required />
        </div>

        <div class="space-y-1">
          <label class="text-xs font-medium text-muted block">Рейтинг (0–10)</label>
          <UInput v-model.number="rating" size="sm" type="number" step="0.1" class="w-full" required />
        </div>
      </div>

      <div class="space-y-1">
        <label class="text-xs font-medium text-muted block">Ссылка на постер</label>
        <UInput v-model="posterUrl" size="sm" class="w-full" required />
      </div>

      <div class="space-y-1">
        <label class="text-xs font-medium text-muted block">Embed-ссылка на трейлер</label>
        <UInput v-model="trailerUrl" size="sm" placeholder="https://vkvideo.ru?..." class="w-full" required />
      </div>

      <div class="space-y-1.5">
        <span class="text-xs font-medium text-muted block">Жанры</span>
        <div class="flex flex-wrap gap-2">
          <UButton
            v-for="genre in genres"
            :key="genre.slug"
            type="button"
            size="xs"
            :variant="selectedGenres.includes(genre.slug) ? 'solid' : 'soft'"
            :color="selectedGenres.includes(genre.slug) ? 'primary' : 'neutral'"
            @click="toggleGenre(genre.slug)"
          >
            {{ genre.name }}
          </UButton>
        </div>
      </div>

      <div class="space-y-1">
        <label class="text-xs font-medium text-muted block">Описание</label>
        <UTextarea v-model="description" :rows="3" placeholder="Короткий синопсис..." class="w-full" required />
      </div>

      <label class="flex items-center gap-2 text-sm cursor-pointer">
        <input v-model="isFeatured" type="checkbox">
        <span>Сделать фильмом дня на главной</span>
      </label>

      <p v-if="errorMessage" class="text-xs text-error">
        {{ errorMessage }}
      </p>

      <UButton type="submit" size="sm" class="w-full justify-center" :loading="isSubmitting">
        Сохранить фильм
      </UButton>
    </form>
  </div>
</template>
