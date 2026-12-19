export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const genre = typeof query.genre === "string" ? query.genre.trim() : "";
  const search = typeof query.search === "string" ? query.search.trim() : "";

  return prisma.movie.findMany({
    where: {
      ...(genre
        ? {
            genres: {
              some: {
                slug: genre,
              },
            },
          }
        : {}),
      ...(search
        ? {
            title: {
              contains: search,
              mode: "insensitive",
            },
          }
        : {}),
    },
    include: {
      genres: {
        select: {
          slug: true,
          name: true,
        },
      },
    },
    orderBy: [{ isFeatured: "desc" }, { rating: "desc" }],
  });
});
