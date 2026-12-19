export default defineEventHandler(async (event) => {
  const body = await readBody<{
    email?: unknown;
    password?: unknown;
  }>(event);

  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    throw createError({
      statusCode: 400,
      statusMessage: "Укажите email и пароль",
    });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
      createdAt: true,
    },
  });

  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw createError({
      statusCode: 401,
      statusMessage: "Неверный email или пароль",
    });
  }

  setUserSession(event, user.id);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
});

