import { PrismaClient } from "../app/generated/prisma/client.ts";

const prisma = new PrismaClient();

const genres = [
  { slug: "sci-fi", name: "Фантастика" },
  { slug: "thriller", name: "Триллер" },
  { slug: "drama", name: "Драма" },
  { slug: "action", name: "Боевик" },
];

const PICSUM_BASE = "https://picsum.photos";
const YT_EMBED_BASE = "https://youtube.com" + "/embed";


const movies = [
  {
    slug: "interstellar",
    title: "Интерстеллар",
    description:
      "Когда засуха приводит человечество к продовольственному кризису, группа исследователей отправляется через червоточину в поисках нового дома.",
    year: 2014,
    rating: 8.7,
    posterUrl: "https://picsum.photos",
    trailerUrl: "https://youtube.com",
    isFeatured: true,
    genreSlugs: ["sci-fi", "drama"],
  },
  {
    slug: "inception",
    title: "Начало",
    description:
      "Специалист по извлечению секретов из снов получает обратное задание — внедрить идею в подсознание наследника корпорации.",
    year: 2010,
    rating: 8.7,
    posterUrl: "https://picsum.photos",
    trailerUrl: "https://youtube.com",
    isFeatured: false,
    genreSlugs: ["sci-fi", "thriller", "action"],
  },
  {
    slug: "blade-runner-2049",
    title: "Бегущий по лезвию 2049",
    description:
      "Офицер полиции Лос-Анджелеса раскрывает давно похороненную тайну, способную разрушить остатки порядка в обществе будущего.",
    year: 2017,
    rating: 8.0,
    posterUrl: "https://picsum.photos",
    trailerUrl: "https://youtube.com",
    isFeatured: false,
    genreSlugs: ["sci-fi", "thriller"],
  },
];

async function main() {
  for (const genre of genres) {
    await prisma.genre.upsert({
      where: { slug: genre.slug },
      update: { name: genre.name },
      create: genre,
    });
  }

  for (const movie of movies) {
    const { genreSlugs, ...movieData } = movie;

    await prisma.movie.upsert({
      where: { slug: movieData.slug },
      update: {
        ...movieData,
        genres: {
          set: genreSlugs.map((slug) => ({ slug })),
        },
      },
      create: {
        ...movieData,
        genres: {
          connect: genreSlugs.map((slug) => ({ slug })),
        },
      },
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    throw error;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
