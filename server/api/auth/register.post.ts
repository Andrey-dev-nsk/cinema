export default defineEventHandler(async (event) => {
  const body = await readBody<{
    name?: unknown;
    email?: unknown;
    password?: unknown;
  }>(event);

  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (name.length < 2) {
    throw createError({
      statusCode: 400,
      statusMessage: "Имя должно быть не короче 2 символов",
    });
  }

  if (!email.includes("@") || !email.includes(".")) {
    throw createError({
      statusCode: 400,
      statusMessage: "Укажите корректный email",
    });
  }

  if (password.length < 8) {
    throw createError({
      statusCode: 400,
      statusMessage: "Пароль должен быть не короче 8 символов",
    });
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    throw createError({
      statusCode: 409,
      statusMessage: "Пользователь с таким email уже зарегистрирован",
    });
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: hashPassword(password),
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });

  setUserSession(event, user.id);
  setResponseStatus(event, 201);

  return user;
});

