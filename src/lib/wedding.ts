import manifest from "./wedding-photos.json";

export interface Photo {
  id: string;
  w: number;
  h: number;
  people: number[];
}

export interface Person {
  name: string;
  slug: string;
}

export interface Section {
  slug: string;
  title: string;
  photos: number[];
}

export const photos: Photo[] = manifest.photos;
export const people: Person[] = manifest.people;
export const sections: Section[] = manifest.sections;

export const photosOf: number[][] = people.map(() => []);
photos.forEach((photo, n) => photo.people.forEach((p) => photosOf[p].push(n)));

export const fullSrc = (photo: Photo) => `/wedding/full/${photo.id}.jpg`;
export const thumbSrc = (photo: Photo) => `/wedding/thumb/${photo.id}.webp`;
export const avatarSrc = (person: Person) => `/wedding/people/${person.slug}.webp`;

const fold = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const tokens = people.map((p) => fold(p.name).split(/[^a-z0-9]+/).filter(Boolean));

function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

// Guests spell names their own way, so fall back from prefixes to substrings
// to near misses rather than showing nothing.
export function searchPeople(query: string): number[] {
  const words = fold(query).split(/[^a-z0-9]+/).filter(Boolean);
  if (words.length === 0) return [];

  const all = people.map((_, i) => i);
  const byPrefix = all.filter((i) => words.every((w) => tokens[i].some((t) => t.startsWith(w))));
  if (byPrefix.length > 0) return byPrefix;

  const bySubstring = all.filter((i) => words.every((w) => tokens[i].some((t) => t.includes(w))));
  if (bySubstring.length > 0 || words[0].length < 4) return bySubstring;

  return all.filter((i) => tokens[i].some((t) => editDistance(words[0], t) <= 2));
}
