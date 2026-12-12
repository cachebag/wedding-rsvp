import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

interface Index {
  people: { name: string; avatar: { file: string; box: [number, number, number] } }[];
  photos: Record<string, { taken: string; people: string[] }>;
}

const OUT = "public/wedding";
const MANIFEST = "src/lib/wedding-photos.json";
// Full size stays at the photographer's resolution; this only sets how hard it is recompressed.
const FULL_QUALITY = 72;
const THUMB_HEIGHT = 600;
const AVATAR = 192;

const [photosDir, indexPath] = process.argv.slice(2);
if (!photosDir || !indexPath) {
  console.error("usage: build-gallery <photos-dir> <gallery-index.json>");
  process.exit(1);
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function pool<T>(items: T[], size: number, work: (item: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: size }, async () => {
      for (let item = queue.shift(); item !== undefined; item = queue.shift()) {
        await work(item);
      }
    }),
  );
}

const index: Index = JSON.parse(await readFile(indexPath, "utf8"));

// Each subfolder is a section, in name order; a leading number only sorts it.
const folders = (await readdir(photosDir, { withFileTypes: true }))
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const found: { file: string; src: string; section: number }[] = [];
for (const [section, folder] of folders.entries()) {
  for (const file of await readdir(path.join(photosDir, folder))) {
    if (!/\.jpe?g$/i.test(file)) continue;
    if (!index.photos[file]) throw new Error(`${file} is not in the index`);
    found.push({ file, src: path.join(photosDir, folder, file), section });
  }
}
found.sort((a, b) => index.photos[a.file].taken.localeCompare(index.photos[b.file].taken));

const personIndex = new Map(index.people.map((p, i) => [p.name, i]));
const where = new Map(found.map((p) => [p.file, p.src]));

await rm(OUT, { recursive: true, force: true });
for (const dir of ["full", "thumb", "people"]) {
  await mkdir(path.join(OUT, dir), { recursive: true });
}

const photos: { id: string; w: number; h: number; people: number[] }[] = [];
await pool([...found.entries()], 8, async ([n, photo]) => {
  const id = String(n + 1).padStart(4, "0");
  const image = sharp(photo.src).autoOrient();
  const full = await image
    .clone()
    .jpeg({ quality: FULL_QUALITY, mozjpeg: true })
    .toFile(path.join(OUT, "full", `${id}.jpg`));
  await image
    .clone()
    .resize({ height: THUMB_HEIGHT })
    .webp({ quality: 72 })
    .toFile(path.join(OUT, "thumb", `${id}.webp`));
  photos[n] = {
    id,
    w: full.width,
    h: full.height,
    people: index.photos[photo.file].people.map((name) => personIndex.get(name)!),
  };
});

await pool(index.people, 8, async (person) => {
  const src = where.get(person.avatar.file);
  if (!src) throw new Error(`avatar source for ${person.name} is missing`);
  const image = sharp(src).autoOrient();
  const { width, height } = await image.metadata();
  const [x, y, side] = person.avatar.box;
  const left = Math.max(0, x);
  const top = Math.max(0, y);
  await image
    .extract({
      left,
      top,
      width: Math.min(width, x + side) - left,
      height: Math.min(height, y + side) - top,
    })
    .resize(AVATAR, AVATAR, { fit: "cover" })
    .webp({ quality: 80 })
    .toFile(path.join(OUT, "people", `${slugify(person.name)}.webp`));
});

const manifest = {
  sections: folders.map((folder, section) => {
    const title = folder.replace(/^\d+\s+/, "");
    return {
      slug: slugify(title),
      title,
      photos: found.flatMap((p, n) => (p.section === section ? [n] : [])),
    };
  }),
  people: index.people.map((p) => ({ name: p.name, slug: slugify(p.name) })),
  photos,
};
await writeFile(MANIFEST, JSON.stringify(manifest) + "\n");

console.log(`${photos.length} photos, ${folders.length} sections, ${index.people.length} people`);
