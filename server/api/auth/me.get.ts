export default defineEventHandler(async (event) => {
  const userId = getUserIdFromSession(event);
  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });

  if (!user) {
    clearUserSession(event);
    return null;
  }

  return user;
});
