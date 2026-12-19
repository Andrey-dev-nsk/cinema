export default defineEventHandler(async (event) => {
  const userId = getUserIdFromSession(event);
  if (!userId) {
    throw createError({
      statusCode: 401,
      statusMessage: "Требуется авторизация",
    });
  }

  const slug = getRouterParam(event, "slug");
  if (!slug) {
    throw createError({
      statusCode: 400,
      statusMessage: "Не указан slug фильма",
    });
  }

  const body = await readBody<{
    trailerUrl?: unknown;
    posterUrl?: unknown;
  }>(event);

  const data: { trailerUrl?: string; posterUrl?: string } = {};

  if (typeof body?.trailerUrl === "string" && body.trailerUrl.trim()) {
    const normalized = normalizeTrailerUrl(body.trailerUrl);
    if (!normalized) {
      throw createError({
        statusCode: 400,
        statusMessage: "Некорректная ссылка на трейлер",
      });
    }
    data.trailerUrl = normalized;
  }

  if (typeof body?.posterUrl === "string" && body.posterUrl.trim()) {
    data.posterUrl = body.posterUrl.trim();
  }

  if (Object.keys(data).length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: "Нет полей для обновления",
    });
  }

  return prisma.movie.update({
    where: { slug },
    data,
  });
});

