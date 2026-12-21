// Downloads the trip photos from Wikimedia Commons and writes src/data/photo-credits.ts.
// Run with Node 20+: node scripts/download-images.mjs
import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const headers = {
  "User-Agent": "TripDecider/1.0 (personal group trip planner; local educational use)",
  Accept: "application/json",
};

// [file under public/images, Commons file title]
const jobs = [
  ["almaty/slope-1.jpg", "Shymbulak, Almaty (P1180180).jpg"],
  ["almaty/piste.jpg", "Shymbulak mountain in February 2024 08.jpg"],
  ["almaty/ridge.jpg", "Shymbulak mountain in February 2024 04.jpg"],
  ["almaty/medeu.jpg", "Winter season in Almaty.jpg"],
  ["almaty/gondola.jpg", "Новая гондольная линия Медео-Шымбулак. 8-местная кабина..JPG"],
  ["almaty/kok-tobe.jpg", "Кок-тобе зимой в ночное время.jpg"],
  ["almaty/kok-tobe-view.jpg", "Kok Tobe from cable car in February 2024.jpg"],
  ["almaty/bazaar.jpg", "Green Market, Almaty.jpg"],
  ["almaty/stay-1.jpg", "Shymbulak, Almaty (P1180202).jpg"],
  ["almaty/stay-2.jpg", "Shymbulak mountain in February 2024 07.jpg"],

  ["cambodia/angkor-wat.jpg", "Angkor Wat Sunrise (209237385).jpeg"],
  ["cambodia/angkor-reflect.jpg", "Angkor Wat, Cambodia (16301189495).jpg"],
  ["cambodia/bayon.jpg", "2016 Angkor, Angkor Thom, Bajon (47).jpg"],
  ["cambodia/bayon-2.jpg", "Bayon Temple Exterior View.jpg"],
  ["cambodia/angkor-courtyard.jpg", "Angkor Wat Panorama View.jpg"],
  ["cambodia/angkor-gate.jpg", "South gate (bis) in Angkor Thom Temple (1).jpg"],
  ["cambodia/phnom-penh.jpg", "Royal Palace, Phnom Penh Cambodia 1.jpg"],
  ["cambodia/mekong-sunset.jpg", "Phnom Penh.- Flower Tour Boat on Mekong.jpg"],
  ["cambodia/countryside.jpg", "Countryside in Cheung Prey District.jpg"],
  ["cambodia/tonle-sap.jpg", "Tonle Sap u siječnju.jpg"],
  ["cambodia/stay-1.jpg", "Reasey Boutique Villa - Swimmingpool and SPA, Siem Reap, Cambodia, Night.jpg"],
  ["cambodia/stay-2.jpg", "Angkor Heritage Boutique Hotel, Siem Reap, Cambodia.jpg"],
  ["cambodia/angkor-sunrise.jpg", "Sunrise at Angkor Wat Cambodia.jpg"],
  ["cambodia/ta-prohm.jpg", "Ta Prohm - TaProhm1265.jpg"],
  ["cambodia/tuk-tuk.jpg", "Heading to Angkor.jpg"],
  ["cambodia/pub-street.jpg", "2016 Siem Reab, Pub Street nocą.jpg"],
  ["cambodia/market.jpg", "Phnom Penh Central Market - January 2020 - 2.jpg"],
  ["cambodia/night-market.jpg", "Phnom Penh Night Market.jpg"],

  ["laos/vang-vieng.jpg", "VientianeProvince VangVieng1 tango7174.jpg"],
  ["laos/misty-morning.jpg", "Vang Vieng landscape-18-fruehmorgens-gje.jpg"],
  ["laos/karsts.jpg", "Vang Vieng landscape-06-Berge-gje.jpg"],
  ["laos/river.jpg", "Landschaft Umgebung von Vang Vieng Laos.jpg"],
  ["laos/kuang-si.jpg", "Kuang Si Falls and a turquoise water pool in Luang Prabang province Laos.jpg"],
  ["laos/luang-prabang.jpg", "View of Mount Phou Si and Mekong bank at sunset seen from Wat Chomphet in Luang Prabang Laos.jpg"],
  ["laos/phou-si.jpg", "View from Mount Phou Si at sunset in Luang Prabang Laos.jpg"],
  ["laos/mekong-lp.jpg", "Luang Prabang-Mekong-02-gje.jpg"],
  ["laos/vientiane.jpg", "Vientiane-Pha That Luang-08-gje.jpg"],
  ["laos/sunset-mekong.jpg", "Sunset Mekong Vientiane.JPG"],
  ["laos/fields.jpg", "Vang Vieng-Lima Six-04-gje.jpg"],
  ["laos/monks.jpg", "Luang-Prabang Laos Buddhist-Monks-01.jpg"],
  ["laos/stay-1.jpg", "Row of five red wooden bungalows on stilts with terraces and steep roofs Otherside guesthouse Vang Vieng Laos.jpg"],
  ["laos/stay-2.jpg", "Nam Song River Vang Vieng Laos.jpg"],
  ["laos/stay-3.jpg", "Lobby lounge of Amantaka Suite Amantaka luxury Resort & Hotel Luang Prabang Laos.jpg"],
  ["laos/balloon.jpg", "Vang Vieng - Hot Air Balloon (23871064013).jpg"],
  ["laos/kayak.jpg", "Mekong-Bootsfahrt-04-gje.jpg"],
  ["laos/kuang-si-2.jpg", "Kuang Si Falls and its turquoise tiered water pools in Luang Prabang province Laos.jpg"],
  ["laos/night-market.jpg", "Luang Prabang Night Market 2016(3).jpg"],
  ["laos/street.jpg", "Luang Prabang - 53893329539.jpg"],
  ["laos/shop.jpg", "Luang Prabang - 53892082902.jpg"],

  ["philippines/el-nido.jpg", "Island lagoon in Bacuit Bay, El Nido, Palawan, Philippines.jpg"],
  ["philippines/el-nido-bay.jpg", "El Nido bay (2).jpg"],
  ["philippines/bacuit.jpg", "Bacuit.JPG"],
  ["philippines/bangka.jpg", "El Nido bay.jpg"],
  ["philippines/lagoon.jpg", "El Nido Bay, Island lagoon, Tropical lagoon, Palawan, Philippines.jpg"],
  ["philippines/town.jpg", "El Nido Town.jpg"],
  ["philippines/manila-sunset.jpg", "Iconic Manila Bay sunset, Manila, Philippines.jpg"],
  ["philippines/manila-sunrise.jpg", "Binondo-Port Area skyline from Manila Bay sunrise (Manila; 01-28-2023).jpg"],
  ["philippines/binondo.jpg", "Kalesa at Binondo, Manila (January 2020).jpg"],
  ["philippines/beach.jpg", "Nacpan Beach, El Nido, Philippines (37099953655).jpg"],
  ["philippines/stay-1.jpg", "Lagen Resort, El Nido Palawan.jpg"],
  ["philippines/stay-2.jpg", "Costa Palawan Resort 09 21 34 318000.jpeg"],
  ["philippines/boat.jpg", "El Nido Palawan.jpg"],
  ["philippines/big-lagoon.jpg", "Big Lagoon at El Nido, Palawan, Philippines.jpg"],
  ["philippines/snorkel.jpg", "Snorkeling spot (48115549686).jpg"],
  ["philippines/nacpan.jpg", "Nacpan Beach, El Nido, Philippines (37099905535).jpg"],

  ["koh-samui/beach.jpg", "Chaweng-beach koh Samui.jpg"],
  ["koh-samui/beach-2.jpg", "Koh Samui.jpg"],
  ["koh-samui/lamai.jpg", "Lamai koh samui - panoramio.jpg"],
  ["koh-samui/ang-thong.jpg", "Mu Ko Ang Thong National Park, Islands, Thailand.jpg"],
  ["koh-samui/ang-thong-beach.jpg", "Ang Thong Beach.jpg"],
  ["koh-samui/ang-thong-view.jpg", "Angthong National Marine Park 350 m. View point.JPG"],
  ["koh-samui/ang-thong-islands.jpg", "Layers of limestone islands, Ang Thong National Marine Park.jpg"],
  ["koh-samui/palms.jpg", "Koh Samui (THAILAND-LANDSCAPE) I (1552761385).jpg"],
  ["koh-samui/pool-sunset.jpg", "Koh Samui (THAILAND-LANDSCAPE) II (1560828244).jpg"],
  ["koh-samui/bophut-pier.jpg", "Pier in Bophut village in Ko Samui.jpg"],
  ["koh-samui/stay-1.jpg", "Koh Samui Luxury Villa Pool.jpg"],
  ["koh-samui/stay-2.jpg", "Chaweng Noi Beach, Koh Samui (48107256306).jpg"],
  ["koh-samui/ang-thong-2.jpg", "Mu Ko Ang Thong, Bay 2, Thailand.jpg"],
  ["koh-samui/big-buddha.jpg", "Suur Buddha.jpg"],
  ["koh-samui/fisherman.jpg", "Fishermen`s village - panoramio (1).jpg"],
  ["koh-samui/waterfall.jpg", "Namuang waterfall 2.jpg"],

  ["phuket/phi-phi.jpg", "Maya Bay enclosed limestone cliffs and turquoise water Ko Phi Phi Le.jpg"],
  ["phuket/maya-boats.jpg", "Maya Bay boats.jpg"],
  ["phuket/phi-phi-island.jpg", "Phi Phi Islands, Thailand - 2014.jpg"],
  ["phuket/phi-phi-clear.jpg", "Ko Phi Phi Le in early 2025 04.jpg"],
  ["phuket/kata.jpg", "Kata Beach1.jpg"],
  ["phuket/nai-harn.jpg", "Nai harn beach phuket (49).jpg"],
  ["phuket/phang-nga.jpg", "Phang-nga Bay, leading to James Bond Island - panoramio.jpg"],
  ["phuket/phang-nga-kayak.jpg", "Limestone cliffs and caves in Phang Nag Bay.jpg"],
  ["phuket/old-town-2.jpg", "Phuket, Thailand - Row of buidlings.jpg"],
  ["phuket/stay-1.jpg", "Le Piman Resort Pool 2009 - panoramio.jpg"],
  ["phuket/stay-2.jpg", "Pool area view - CBK.jpg"],
  ["phuket/phi-phi-2.jpg", "Phi phi le (9).jpg"],
  ["phuket/james-bond.jpg", "Ko Tapu (James Bond) Island in Phang Nga Bay, Thailand.jpg"],
  ["phuket/bangla.jpg", "Bangla Road Patong Thajsko 2018 4.jpg"],
  ["phuket/old-town.jpg", "Phuket Old Town 3.jpg"],
  ["phuket/night-market.jpg", "Night Market, Phuket, Thailand, 4 January 2022 - 01.jpg"],
  ["phuket/fruit-market.jpg", "Phuket, Thailand January 2022 Market.jpg"],

  ["china/zhangjiajie.jpg", "Belvédère enneigé des monts Tianzi, Zhangjiajie (2026).jpg"],
  ["china/zhangjiajie-mist.jpg", "Zhangjiajie National Forest Park 张家界国家森林公园, Hunan, 2023 (52669865292).jpg"],
  ["china/chongqing.png", "Chongqing Skyline At Night.png"],
  ["china/skyline-dusk.jpg", "A View of Chongqing Central Business District.jpg"],
  ["china/fog-bridge.jpg", "Chaotianmen Bridge Chongqing Yangtze River dusk fog 2026 dllu.jpg"],
  ["china/fog-metro.jpg", "Nanjimen Rail Transit Bridge Chongqing 2026 dllu.jpg"],
  ["china/night-fog.jpg", "Night view of Chongqing CBD at the angle across Yangtze river.jpg"],
  ["china/nightscape.jpg", "Chongqing Nightscape.jpg"],
  ["china/tianmen.jpg", "Snow in Mt. Tianmenshan (20250220 ~ Image 2).jpg"],
  ["china/tianmen-frost.jpg", "Snow in Mt. Tianmenshan (20250220 ~ Image 3).jpg"],
  ["china/hongyadong-fog.jpg", "洪崖洞 - panoramio - Han Lei.jpg"],
  ["china/hongyadong-jan.jpg", "Chongqing, January 25, 2024 (9).jpg"],
  ["china/stay-1.jpg", "Raffles City Chongqing 20260507-4.jpg"],
  ["china/stay-2.jpg", "Night in Chongqing (20250120 ~ Image 3).jpg"],
  ["china/stay-3.jpg", "Guest room of Park Hyatt Shanghai 20231103.jpg"],
  ["china/avatar.jpg", "Zhangjiajie National Forest Park 张家界国家森林公园, Hunan, 2023 (52669865292).jpg"],
  ["china/glass-bridge.jpg", "Zhangjiajie Glass Bridge 20190726 (2).jpg"],
  ["china/hongyadong.jpg", "洪崖洞 - Hongya Cave - 2015.04 - panoramio.jpg"],
  ["china/hongyadong-night.jpg", "20250521 Hongyadong (223429).jpg"],
  ["china/hotpot.jpg", "Chongqing hotpot 2.jpg"],
  ["china/tea-house.jpg", "Slow Life in A Tea House 01 edited.jpg"],
  ["china/street-food.jpg", "Street food stand in Chongqing, China (2019).jpg"],
  ["china/jiefangbei.jpg", "31535-Chongqing (44877457445).jpg"],
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function api(params) {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  for (const [key, value] of Object.entries({ action: "query", format: "json", ...params })) url.searchParams.set(key, value);
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const response = await fetch(url, { headers });
    const text = await response.text();
    if (response.ok && text.startsWith("{")) {
      const json = JSON.parse(text);
      if (!json.error) return json;
    }
    await sleep(15000 * (attempt + 1));
  }
  throw new Error("Commons API kept refusing the request. Try again later.");
}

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

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function download(url, file) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const response = await fetch(url, { headers });
    if (response.ok) {
      await writeFile(file, Buffer.from(await response.arrayBuffer()));
      return;
    }
    await sleep(10000 * (attempt + 1));
  }
  throw new Error(`Could not download ${url}`);
}

const info = new Map();
for (let index = 0; index < jobs.length; index += 20) {
  const titles = jobs.slice(index, index + 20).map(([, title]) => `File:${title}`);
  const json = await api({
    titles: titles.join("|"),
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiextmetadatafilter: "LicenseShortName|Artist",
    iiurlwidth: "1600",
  });
  const normalized = new Map((json.query?.normalized ?? []).map((item) => [item.to, item.from]));
  for (const page of Object.values(json.query?.pages ?? {})) {
    const title = (normalized.get(page.title) ?? page.title).replace(/^File:/, "");
    if (page.imageinfo?.[0]) info.set(title, page.imageinfo[0]);
  }
  await sleep(2000);
}

const credits = {};
for (const [file, title] of jobs) {
  const image = info.get(title);
  if (!image) throw new Error(`Commons has no file called "${title}"`);
  const license = stripHtml(image.extmetadata?.LicenseShortName?.value) || "See source";
  const artist = stripHtml(image.extmetadata?.Artist?.value).slice(0, 120) || "Wikimedia Commons";
  const target = path.join("public", "images", file);
  await mkdir(path.dirname(target), { recursive: true });
  if (!(await exists(target))) {
    await download(image.thumburl || image.url, target);
    console.log(`saved ${file} (${license})`);
    await sleep(500);
  }
  credits[`/images/${file}`] = { credit: `${artist} · ${license}`, license, sourceUrl: image.descriptionurl };
}

const lines = [
  "// Generated by scripts/download-images.mjs. Do not edit by hand.",
  "",
  "export const photoCredits: Record<string, { credit: string; license: string; sourceUrl: string }> = {",
  ...Object.entries(credits).map(([src, value]) => `  ${JSON.stringify(src)}: ${JSON.stringify(value)},`),
  "};",
  "",
];
await writeFile(path.join("src", "data", "photo-credits.ts"), lines.join("\n"), "utf8");
console.log(`wrote src/data/photo-credits.ts (${jobs.length} photos)`);
