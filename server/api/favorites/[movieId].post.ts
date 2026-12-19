export default defineEventHandler(async (event) => {
  const userId = getUserIdFromSession(event);
  if (!userId) {
    throw createError({
      statusCode: 401,
      statusMessage: "Требуется авторизация",
    });
  }

  const movieId = getRouterParam(event, "movieId");
  if (!movieId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Не указан movieId",
    });
  }

  const movie = await prisma.movie.findUnique({
    where: { id: movieId },
    select: { id: true },
  });

  if (!movie) {
    throw createError({
      statusCode: 404,
      statusMessage: "Фильм не найден",
    });
  }

  const compositeKey = {
    userId_movieId: {
      userId,
      movieId,
    },
  };

  const existing = await prisma.favorite.findUnique({
    where: compositeKey,
  });

  if (existing) {
    await prisma.favorite.delete({
      where: compositeKey,
    });
    return { favorited: false };
  }

  await prisma.favorite.create({
    data: {
      userId,
      movieId,
    },
  });

  return { favorited: true };
});
