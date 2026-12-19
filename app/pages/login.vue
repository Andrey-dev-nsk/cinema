<script setup lang="ts">
const mode = ref<'login' | 'register'>('login')
const name = ref('')
const email = ref('')
const password = ref('')
const errorMessage = ref('')
const isSubmitting = ref(false)

function switchMode(nextMode: 'login' | 'register') {
  mode.value = nextMode
  errorMessage.value = ''
}

async function handleSubmit() {
  errorMessage.value = ''
  isSubmitting.value = true

  try {
    if (mode.value === 'register') {
      await $fetch('/api/auth/register', {
        method: 'POST',
        body: {
          name: name.value,
          email: email.value,
          password: password.value
        }
      })
    } else {
      await $fetch('/api/auth/login', {
        method: 'POST',
        body: {
          email: email.value,
          password: password.value
        }
      })
    }

    await refreshNuxtData('session-user')
    await navigateTo('/')
  } catch (err: unknown) {
    const fetchError = err as { data?: { statusMessage?: string }; statusMessage?: string }
    errorMessage.value =
      fetchError?.data?.statusMessage ||
      fetchError?.statusMessage ||
      'Не удалось выполнить запрос'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto py-8" style="max-width: 400px">
    <div class="rounded-2xl border border-default bg-elevated p-6 space-y-4">
      <div class="flex gap-2">
        <UButton
          size="sm"
          class="flex-1 justify-center"
          :variant="mode === 'login' ? 'solid' : 'soft'"
          :color="mode === 'login' ? 'primary' : 'neutral'"
          @click="switchMode('login')"
        >
          Вход
        </UButton>
        <UButton
          size="sm"
          class="flex-1 justify-center"
          :variant="mode === 'register' ? 'solid' : 'soft'"
          :color="mode === 'register' ? 'primary' : 'neutral'"
          @click="switchMode('register')"
        >
          Регистрация
        </UButton>
      </div>

      <form class="space-y-3" @submit.prevent="handleSubmit">
        <div v-if="mode === 'register'" class="space-y-1">
          <label class="text-xs font-medium text-muted block">Имя</label>
          <UInput
            v-model="name"
            size="sm"
            placeholder="Андрей"
            class="w-full"
            required
          />
        </div>

        <div class="space-y-1">
          <label class="text-xs font-medium text-muted block">Email</label>
          <UInput
            v-model="email"
            size="sm"
            type="email"
            placeholder="name@example.com"
            class="w-full"
            required
          />
        </div>

        <div class="space-y-1">
          <label class="text-xs font-medium text-muted block">Пароль</label>
          <UInput
            v-model="password"
            size="sm"
            type="password"
            placeholder="Минимум 8 символов"
            class="w-full"
            required
          />
        </div>

        <p v-if="errorMessage" class="text-xs text-error">
          {{ errorMessage }}
        </p>

        <UButton
          type="submit"
          size="sm"
          class="w-full justify-center"
          :loading="isSubmitting"
        >
          {{ mode === 'register' ? 'Создать аккаунт' : 'Войти' }}
        </UButton>
      </form>
    </div>
  </div>
</template>
