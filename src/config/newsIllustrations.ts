export type NewsIllustration = {
  src: string;
  alt: string;
  credit: string;
  sourceUrl: string;
};

const papers: NewsIllustration = {
  src: "/images/news/forms.webp",
  alt: "A stack of papers",
  credit: "Camilo Rueda López / Unsplash",
  sourceUrl: "https://unsplash.com/photos/3CLPBgNuX40",
};

const illustrations = {
  conference: {
    src: "/images/news/conference.webp",
    alt: "An audience in a conference hall",
    credit: "Headway / Unsplash",
    sourceUrl: "https://unsplash.com/photos/F2KRf_QfCqw",
  },
  books: {
    src: "/images/news/books.webp",
    alt: "Books in a library",
    credit: "Jaredd Craig / Unsplash",
    sourceUrl: "https://unsplash.com/photos/HH4WBGNyltc",
  },
  water: {
    src: "/images/news/water.webp",
    alt: "Water flowing over hands",
    credit: "mrjn Photography / Unsplash",
    sourceUrl: "https://unsplash.com/photos/YpZ2cj4s0oo",
  },
  road: {
    src: "/images/news/uttar-kanya-more-collision.webp",
    alt: "Light trails on a highway at night",
    credit: "Benjamin Chambon / Unsplash",
    sourceUrl: "https://unsplash.com/photos/light-trails-on-a-highway-at-night-in-a-city-weudSNqEzGI",
  },
};

export function getNewsIllustration(title: string): NewsIllustration {
  const headline = title.toLowerCase();
  if (/\b(arrest|arrested|crime|criminal|police|theft|stealing|murder|assault|fraud|accused|alleged|illegal)\b/.test(headline)) return papers;
  if (/\b(conference|summit|seminar)\b/.test(headline)) return illustrations.conference;
  if (/\b(book|books|library|libraries)\b/.test(headline)) return illustrations.books;
  if (/\b(water|river|lake)\b/.test(headline)) return illustrations.water;
  if (/\b(road|roads|highway|traffic)\b/.test(headline)) return illustrations.road;
  return papers;
}
