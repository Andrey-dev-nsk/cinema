export default defineEventHandler(async () => {
  return prisma.genre.findMany({
    select: {
      slug: true,
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  });
});
