import { normalizeTrailerUrl } from "../utils/trailer";

export default defineEventHandler(async (event) => {
  const userId = getUserIdFromSession(event);
  if (!userId) {
    throw createError({
      statusCode: 401,
      statusMessage: "Требуется авторизация",
    });
  }

  const body = await readBody<{
    title?: unknown;
    slug?: unknown;
    description?: unknown;
    year?: unknown;
    rating?: unknown;
    posterUrl?: unknown;
    trailerUrl?: unknown;
    isFeatured?: unknown;
    genreSlugs?: unknown;
  }>(event);

  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const slug =
    typeof body?.slug === "string" ? body.slug.trim().toLowerCase() : "";
  const description =
    typeof body?.description === "string" ? body.description.trim() : "";
  const posterUrl =
    typeof body?.posterUrl === "string" ? body.posterUrl.trim() : "";
  const trailerUrl =
    typeof body?.trailerUrl === "string"
      ? normalizeTrailerUrl(body.trailerUrl)
      : "";

  const year = Number(body?.year);
  const rating = Number(body?.rating ?? 0);
  const isFeatured = Boolean(body?.isFeatured);
  const genreSlugs = Array.isArray(body?.genreSlugs)
    ? body.genreSlugs.filter(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0,
      )
    : [];

  if (title.length < 2) {
    throw createError({
      statusCode: 400,
      statusMessage: "Название должно быть не короче 2 символов",
    });
  }

  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw createError({
      statusCode: 400,
      statusMessage:
        "Slug может содержать только латинские буквы, цифры и дефис",
    });
  }

  if (description.length < 10) {
    throw createError({
      statusCode: 400,
      statusMessage: "Описание должно быть не короче 10 символов",
    });
  }

  if (!Number.isInteger(year) || year < 1900 || year > 2100) {
    throw createError({
      statusCode: 400,
      statusMessage: "Укажите корректный год выпуска",
    });
  }

  if (Number.isNaN(rating) || rating < 0 || rating > 10) {
    throw createError({
      statusCode: 400,
      statusMessage: "Рейтинг должен быть от 0 до 10",
    });
  }

  if (!posterUrl || !trailerUrl) {
    throw createError({
      statusCode: 400,
      statusMessage: "Укажите ссылки на постер и трейлер",
    });
  }

  const existing = await prisma.movie.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (existing) {
    throw createError({
      statusCode: 409,
      statusMessage: "Фильм с таким slug уже существует",
    });
  }

  const movie = await prisma.$transaction(async (tx) => {
    if (isFeatured) {
      await tx.movie.updateMany({
        where: { isFeatured: true },
        data: { isFeatured: false },
      });
    }

    return tx.movie.create({
      data: {
        title,
        slug,
        description,
        year,
        rating,
        posterUrl,
        trailerUrl,
        isFeatured,
        genres: {
          connect: genreSlugs.map((genreSlug) => ({ slug: genreSlug })),
        },
      },
      include: {
        genres: {
          select: {
            slug: true,
            name: true,
          },
        },
      },
    });
  });

  setResponseStatus(event, 201);
  return movie;
});
