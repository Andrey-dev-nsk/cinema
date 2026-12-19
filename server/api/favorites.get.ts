export default defineEventHandler(async (event) => {
  const userId = getUserIdFromSession(event);
  if (!userId) {
    throw createError({
      statusCode: 401,
      statusMessage: "Требуется авторизация",
    });
  }

  const rows = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      movie: {
        include: {
          genres: {
            select: {
              slug: true,
              name: true,
            },
          },
        },
      },
    },
  });

  return rows.map((row) => row.movie);
});
