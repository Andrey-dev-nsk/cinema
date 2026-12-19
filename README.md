# Cinema — fullstack-каталог фильмов и трейлеров

Веб-приложение онлайн-кинотеатра с фильтрацией по жанрам, поиском, встроенными трейлерами, авторизацией, личным списком избранного и формой добавления фильмов.

## Стек

- **Frontend:** Nuxt 4, Vue 3, Nuxt UI, Tailwind CSS, TypeScript
- **Backend:** Nitro server routes (`server/api`), подписанные `httpOnly`-сессии (`HMAC-SHA256`), хеширование паролей (`scrypt` + случайная соль через `node:crypto`)
- **База данных:** PostgreSQL, Prisma 6 (`User`, `Movie`, `Genre`, `Favorite`)

## Основной функционал

- Каталог фильмов с баннером фильма дня (`isFeatured`), поиском и фильтрацией по жанрам (`GET /api/movies`, `GET /api/genres`)
- Детальная страница фильма (`/movies/[slug]`) со встроенным `<iframe>`-плеером и нормализацией ссылок Rutube / VK Видео / YouTube (`server/utils/trailer.ts`)
- Регистрация, вход, выход и проверка сессии (`POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`)
- Избранное на составном первичном ключе `@@id([userId, movieId])` (`GET /api/favorites`, `POST /api/favorites/[movieId]`)
- Добавление фильмов в транзакции со сменой фильма дня (`POST /api/movies`, страница `/admin`) и обновление постера/трейлера (`PATCH /api/movies/[slug]`)

## Локальный запуск

1. Установить зависимости:

   ```bash
   npm install
   ```

2. Создать `.env` в корне проекта:

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/cinema?schema=public"
   SESSION_SECRET="длинная_случайная_строка_минимум_32_символа"
   ```

3. Применить миграции, сгенерировать клиент Prisma и заполнить базу:

   ```bash
   npx prisma migrate dev
   npx prisma generate
   npx tsx --env-file=.env prisma/seed.ts
   ```

4. Запустить dev-сервер:

   ```bash
   npm run dev
   ```
