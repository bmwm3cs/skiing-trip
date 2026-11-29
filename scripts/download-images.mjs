import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const headers = {
  "User-Agent":
    "SnowboardTripDecider/1.0 (personal group trip planner; local educational use)",
  Accept: "application/json",
};

const jobs = [
  {
    slug: "almaty",
    items: [
      {
        title: "Shymbulak, Almaty (P1180180).jpg",
        alt: "A chairlift crossing a groomed piste at Shymbulak",
      },
      {
        title: "Shymbulak, Almaty (P1180190-RR).jpg",
        alt: "Open snow and a chairlift on the Shymbulak slopes",
      },
      {
        title: "Shymbulak, Almaty (P1180182).jpg",
        alt: "Skiers on the snow below a Shymbulak peak",
      },
      {
        title: "Shymbulak, Almaty (P1180203).jpg",
        alt: "A tracked piste at Shymbulak with the high peaks behind it",
      },
    ],
    searches: [],
  },
  {
    slug: "gudauri",
    items: [
      {
        title: "Snow on a mountain in Gudauri (Unsplash).jpg",
        alt: "Snow-covered Caucasus ridge above Gudauri",
      },
      {
        title: "Skiers (66529685).jpeg",
        alt: "Skiers on a wide snowy slope",
      },
      {
        title: "Greater Caucasus, Gudauri (1).jpg",
        alt: "Greater Caucasus mountains around Gudauri",
      },
      {
        title: "Greater Caucasus, Gudauri (2).jpg",
        alt: "Open high-mountain terrain near Gudauri",
      },
      {
        title: "Aragvi Canyon, Gudauri, Georgia.jpg",
        alt: "The Aragvi canyon on the road up to Gudauri",
      },
    ],
    searches: ["Gergeti Trinity Church Kazbegi"],
  },
  {
    slug: "rosa-khutor",
    items: [
      {
        title: "RosaSki2.jpg",
        alt: "Skiers on the wide snowy runs at Rosa Khutor",
      },
      {
        title: "RosaSki4.jpg",
        alt: "Groomed pistes and trees on a Rosa Khutor slope",
      },
      {
        title: "RosaSki3.jpg",
        alt: "A chairlift above a Rosa Khutor slope with people on the snow",
      },
      {
        title: "RosaSki6.jpg",
        alt: "A skier looking up a steep tracked piste at Rosa Khutor",
      },
    ],
    searches: [],
  },
  {
    slug: "shahdag",
    items: [
      {
        title: "Ski season in Shahdag.JPG",
        alt: "Skiers at Shahdag Mountain Resort in winter",
      },
      {
        title: "Shahdag Tourism Complex - Hotel and Ski Club - 01.jpg",
        alt: "Shahdag hotel and ski club buildings",
      },
      {
        title: "Shahdag Tourism Complex - Hotel and Ski Club - 02.jpg",
        alt: "Resort hotels at Shahdag with the mountain behind them",
      },
      {
        title: "Shahdag resort.jpg",
        alt: "Overview of Shahdag Mountain Resort",
      },
      {
        title: "Chairlift on foggy mountain (Unsplash).jpg",
        alt: "A chairlift climbing into fog on the mountain",
      },
      {
        title: "Shahdag Mountain Resort, 2025 views.jpg",
        alt: "Shahdag resort and slopes",
      },
    ],
    searches: [],
  },
];

function stripHtml(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function licenseOk(name) {
  const text = (name || "").toLowerCase();
  if (!text) return false;
  if (text.includes("non-free") || text.includes("fair use") || text.includes("copyrighted")) {
    return false;
  }
  return (
    text.includes("cc") ||
    text.includes("public domain") ||
    text.includes("pd") ||
    text.includes("unsplash") ||
    text.includes("gpl") ||
    text.includes("attribution")
  );
}

async function queryTitles(titles) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("format", "json");
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url|extmetadata|mime|size");
  url.searchParams.set("iiurlwidth", "1400");
  url.searchParams.set("titles", titles.map((title) => `File:${title}`).join("|"));
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`Commons API ${response.status}`);
  const json = await response.json();
  const pages = Object.values(json.query?.pages || {});
  const byTitle = new Map();
  for (const page of pages) {
    if (page.missing !== undefined || !page.title) continue;
    byTitle.set(page.title.replace(/^File:/, ""), page);
  }
  return byTitle;
}

async function searchTitles(term) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("format", "json");
  url.searchParams.set("list", "search");
  url.searchParams.set("srnamespace", "6");
  url.searchParams.set("srlimit", "6");
  url.searchParams.set("srsearch", term);
  const response = await fetch(url, { headers });
  if (!response.ok) return [];
  const json = await response.json();
  return (json.query?.search || [])
    .map((hit) => hit.title.replace(/^File:/, ""))
    .filter((title) => /\.(jpe?g|png|webp)$/i.test(title));
}

function metaOf(page, alt) {
  const info = page.imageinfo?.[0];
  if (!info) return null;
  const mime = info.mime || "";
  if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) return null;
  const extra = info.extmetadata || {};
  const license = stripHtml(extra.LicenseShortName?.value);
  if (!licenseOk(license)) return null;
  const artist = stripHtml(extra.Artist?.value) || "Wikimedia Commons";
  const credit = stripHtml(extra.Credit?.value);
  const descriptionUrl = info.descriptionurl;
  const downloadUrl = info.thumburl || info.url;
  return {
    alt,
    artist: artist.slice(0, 180),
    license,
    credit: credit.slice(0, 180),
    sourceUrl: descriptionUrl,
    downloadUrl,
    mime,
  };
}

async function download(url, file) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`Download ${response.status} ${url}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  await writeFile(file, bytes);
}

function extFor(mime, url) {
  if (mime === "image/png") return ".png";
  if (mime === "image/webp") return ".webp";
  if (url.toLowerCase().includes(".png")) return ".png";
  if (url.toLowerCase().includes(".webp")) return ".webp";
  return ".jpg";
}

function jsString(value) {
  return JSON.stringify(value);
}

const galleries = {};

for (const job of jobs) {
  const titled = await queryTitles(job.items.map((item) => item.title));
  const chosen = [];
  const used = new Set();

  for (const item of job.items) {
    const page = titled.get(item.title);
    const meta = page ? metaOf(page, item.alt) : null;
    if (!meta) {
      console.log(`skip ${job.slug}: ${item.title}`);
      continue;
    }
    chosen.push(meta);
    used.add(item.title);
    if (chosen.length >= 6) break;
  }

  for (const term of job.searches) {
    if (chosen.length >= 6) break;
    const found = await searchTitles(term);
    const fresh = found.filter((title) => !used.has(title)).slice(0, 4);
    if (fresh.length === 0) continue;
    const pages = await queryTitles(fresh);
    for (const title of fresh) {
      if (chosen.length >= 6) break;
      const page = pages.get(title);
      const alt = title.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]/g, " ");
      const meta = page ? metaOf(page, alt) : null;
      if (!meta) {
        console.log(`skip search ${job.slug}: ${title}`);
        continue;
      }
      chosen.push(meta);
      used.add(title);
      console.log(`search hit ${job.slug}: ${title}`);
    }
  }

  const dir = path.join("public", "images", job.slug);
  await mkdir(dir, { recursive: true });
  galleries[job.slug] = [];

  let index = 1;
  for (const image of chosen) {
    const ext = extFor(image.mime, image.downloadUrl);
    const filename = `${String(index).padStart(2, "0")}${ext}`;
    await download(image.downloadUrl, path.join(dir, filename));
    const credit = [image.artist, image.license].filter(Boolean).join(" · ");
    galleries[job.slug].push({
      src: `/images/${job.slug}/${filename}`,
      alt: image.alt,
      credit,
      license: image.license,
      sourceUrl: image.sourceUrl,
    });
    console.log(`saved ${job.slug}/${filename} (${image.license})`);
    index += 1;
  }
}

const lines = [
  `import type { GalleryImage } from "./types";`,
  ``,
  `export const galleries: Record<string, GalleryImage[]> = {`,
];

for (const [slug, images] of Object.entries(galleries)) {
  lines.push(`  ${jsString(slug)}: [`);
  for (const image of images) {
    lines.push(`    {`);
    lines.push(`      src: ${jsString(image.src)},`);
    lines.push(`      alt: ${jsString(image.alt)},`);
    lines.push(`      credit: ${jsString(image.credit)},`);
    lines.push(`      license: ${jsString(image.license)},`);
    lines.push(`      sourceUrl: ${jsString(image.sourceUrl)},`);
    lines.push(`    },`);
  }
  lines.push(`  ],`);
}

lines.push(`};`, ``);
await mkdir("src/data", { recursive: true });
await writeFile(path.join("src", "data", "galleries.ts"), lines.join("\n"), "utf8");
console.log("wrote src/data/galleries.ts");
