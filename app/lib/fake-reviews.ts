const FIRST_NAMES = [
  "Ayesha",
  "Fatima",
  "Hira",
  "Sana",
  "Mahnoor",
  "Laiba",
  "Iqra",
  "Maryam",
  "Noor",
  "Areeba",
  "Alishba",
  "Hania",
  "Sadia",
  "Nimra",
  "Emaan",
  "Rida",
  "Bisma",
  "Anum",
  "Kinza",
  "Wania",
  "Hareem",
  "Dua",
  "Zara",
  "Saima",
  "Nida",
  "Amna",
  "Maira",
  "Aleena",
  "Fiza",
  "Komal",
  "Hina",
  "Maham",
  "Aiman",
  "Anaya",
  "Inaya",
  "Zoya",
  "Mehak",
  "Sadaf",
  "Bushra",
  "Tehreem",
  "Hoorain",
  "Rabia",
  "Khadija",
  "Amina",
  "Uzma",
  "Sehrish",
  "Palwasha",
  "Naima",
  "Asma",
  "Esha",
];

const LAST_INITIALS = [
  "A",
  "B",
  "F",
  "H",
  "K",
  "M",
  "N",
  "R",
  "S",
  "T",
  "Z",
];

const COMMENTS = [
  "Fit is perfect",
  "Color matches the picture",
  "Fabric feels soft",
  "Size is right",
  "Good quality for the price",
  "Nice for everyday wear",
  "Came on time",
  "Packing was neat",
  "First order, liked it",
  "Stretch is good",
  "Will order again",
  "Cup size matched",
  "Comfortable all day",
  "A bit darker than the photo, still nice",
  "Bought it as a gift, she liked it",
  "Held up after washing",
  "Arrived on time",
  "Fit is good",
  "Soft, does not itch",
  "Looks like the picture",
  "Followed the size chart, perfect",
  "Worth the money",
  "Simple and comfortable",
  "Straps are not tight",
  "Color is nice",
  "Better quality than I expected",
  "Felt tight at first, then settled",
  "Very comfortable",
  "Second order, first one was good too",
  "Nice finishing",
  "Hooks feel strong",
  "Fine in warm weather",
  "Color did not fade",
  "Packed well",
  "Size is exact",
  "Good for daily wear",
  "Liked it",
  "Thanks, it is good",
  "Worth it",
  "Soft material",
  "Looks pretty too",
  "Not tight, comfortable",
  "Size M was perfect",
  "36B fit well",
  "Cute pink shade",
  "Love the net detail",
  "Lace finishing is neat",
  "Good support",
  "Light and comfortable",
  "Got it for daily use",
];

function shuffle<T>(list: T[]) {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function reviewRating(average: number, index: number, total: number) {
  const base = Math.min(5, Math.max(3, Math.round(average || 5)));
  if (total <= 2) return base;
  if (index === total - 1 && base === 5) return 4;
  if (index % 7 === 3 && base >= 4) return 4;
  return base;
}

export function generateFakeReviews(opts: {
  count: number;
  rating?: number;
}) {
  const count = Math.min(25, Math.max(0, Math.floor(opts.count)));
  if (!count) return [];

  const names = shuffle(FIRST_NAMES);
  const comments = shuffle(COMMENTS);
  const average = Number(opts.rating || 5);

  return Array.from({ length: count }, (_, index) => {
    const first = names[index % names.length];
    const name =
      index % 3 === 0
        ? first
        : `${first} ${LAST_INITIALS[index % LAST_INITIALS.length]}.`;

    return {
      name,
      rating: reviewRating(average, index, count),
      comment: comments[index % comments.length],
    };
  });
}
