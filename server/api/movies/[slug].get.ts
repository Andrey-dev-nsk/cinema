export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, "slug");

  if (!slug) {
    throw createError({
      statusCode: 400,
      statusMessage: "Не указан slug фильма",
    });
  }

  const movie = await prisma.movie.findUnique({
    where: { slug },
    include: {
      genres: {
        select: {
          slug: true,
          name: true,
        },
      },
    },
  });

  if (!movie) {
    throw createError({
      statusCode: 404,
      statusMessage: "Фильм не найден",
    });
  }

  return movie;
});

