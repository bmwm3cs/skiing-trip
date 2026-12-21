import { photoCredits } from "./photo-credits";
import type { FlightLeg, Photo, Place, Text } from "./types";

function photo(src: string, alt: string): Photo {
  const credit = photoCredits[src];
  if (!credit) throw new Error(`Missing photo credit for ${src}`);
  return { src, alt, ...credit };
}

function leg(from: string, to: string, stops: string[], hours: number, minutes = 0): FlightLeg {
  return { from, to, stops, minutes: hours * 60 + minutes };
}

export const airports: Record<string, Text> = {
  ALA: { en: "Almaty", ar: "ألماتي" },
  MCT: { en: "Muscat", ar: "مسقط" },
  DMK: { en: "Bangkok", ar: "بانكوك" },
  BKK: { en: "Bangkok", ar: "بانكوك" },
  AUH: { en: "Abu Dhabi", ar: "أبوظبي" },
  CAN: { en: "Guangzhou", ar: "قوانغتشو" },
  KTI: { en: "Phnom Penh", ar: "بنوم بنه" },
  VTE: { en: "Vientiane", ar: "فيينتيان" },
  MNL: { en: "Manila", ar: "مانيلا" },
  USM: { en: "Koh Samui", ar: "كوه ساموي" },
  HKT: { en: "Phuket", ar: "بوكيت" },
  CKG: { en: "Chongqing", ar: "تشونغتشينغ" },
};

export const phaseOne = {
  slug: "almaty",
  flag: "🇰🇿",
  photo: photo("/images/almaty/slope-1.jpg", "A chairlift crossing a groomed piste at Shymbulak"),
};

export const places: Place[] = [
  {
    slug: "almaty",
    name: { en: "Stay in Almaty", ar: "البقاء في ألماتي" },
    country: { en: "Kazakhstan", ar: "كازاخستان" },
    flag: "🇰🇿",
    route: { en: "Shymbulak, Medeu & the city", ar: "شيمبولاك وميديو والمدينة" },
    tagline: {
      en: "No second flight. More snow days, then the direct flight home.",
      ar: "بدون رحلة ثانية. أيام ثلج أكثر، ثم الطيران المباشر إلى البيت.",
    },
    vibe: [
      { emoji: "🏂", label: { en: "More snowboarding", ar: "تزلج أكثر" } },
      { emoji: "🏔️", label: { en: "Mountains", ar: "جبال" } },
      { emoji: "✈️", label: { en: "One flight home", ar: "رحلة واحدة للعودة" } },
    ],
    weather: { emoji: "❄️", tempC: 0 },
    januaryNote: {
      en: "Deep winter: snow in the city, and colder bright days up at Shymbulak.",
      ar: "شتاء عميق: ثلج في المدينة، وأيام أبرد وأكثر صفاء في شيمبولاك.",
    },
    priceOmr: 74,
    flights: {
      out: null,
      back: leg("ALA", "MCT", [], 4, 45),
    },
    flightNote: {
      en: "Only the flight home. SalamAir flies Almaty to Muscat direct in 4h 45m, twice a week. About OMR 74 one way in mid-January. Fares change.",
      ar: "فقط رحلة العودة. سلام إير تطير من ألماتي إلى مسقط مباشرة في 4 ساعات و45 دقيقة، مرتين في الأسبوع. حوالي 74 ريالًا في منتصف يناير. الأسعار تتغير.",
    },
    photos: [
      photo("/images/almaty/slope-1.jpg", "A chairlift crossing a groomed piste at Shymbulak"),
      photo("/images/almaty/piste.jpg", "A wide snowy piste and chairlift at Shymbulak"),
      photo("/images/almaty/ridge.jpg", "Snowy ridges and forest above the road to Shymbulak"),
      photo("/images/almaty/medeu.jpg", "The Medeu skating rink in the snowy mountains above Almaty"),
      photo("/images/almaty/gondola.jpg", "The Medeu to Shymbulak gondola over a snowy valley"),
      photo("/images/almaty/kok-tobe.jpg", "Kok Tobe and the Almaty TV tower above the city on a winter night"),
      photo("/images/almaty/kok-tobe-view.jpg", "A winter view from the Kok Tobe cable car"),
      photo("/images/almaty/bazaar.jpg", "The meat hall at the Green Bazaar in Almaty"),
    ],
    stay: {
      label: { en: "Mountain lodge at Shymbulak", ar: "نُزُل جبلي في شيمبولاك" },
      photos: [
        photo("/images/almaty/stay-1.jpg", "A mountain lodge on the snowy slope at Shymbulak"),
        photo("/images/almaty/stay-2.jpg", "The view over the valley from Shymbulak"),
      ],
    },
    things: [
      { name: { en: "More days at Shymbulak", ar: "أيام أكثر في شيمبولاك" }, photo: photo("/images/almaty/piste.jpg", "A wide snowy piste and chairlift at Shymbulak") },
      { name: { en: "Ice skating at Medeu", ar: "تزلج على الجليد في ميديو" }, photo: photo("/images/almaty/medeu.jpg", "The Medeu skating rink in the snowy mountains above Almaty") },
      { name: { en: "Gondola up the valley", ar: "التلفريك صعودًا في الوادي" }, photo: photo("/images/almaty/gondola.jpg", "The Medeu to Shymbulak gondola over a snowy valley") },
      { name: { en: "Kok Tobe at night", ar: "كوك توبه ليلًا" }, photo: photo("/images/almaty/kok-tobe.jpg", "Kok Tobe and the Almaty TV tower above the city on a winter night") },
      { name: { en: "Green Bazaar", ar: "السوق الأخضر" }, photo: photo("/images/almaty/bazaar.jpg", "The meat hall at the Green Bazaar in Almaty") },
    ],
  },
  {
    slug: "cambodia",
    name: { en: "Cambodia", ar: "كمبوديا" },
    country: { en: "Cambodia", ar: "كمبوديا" },
    flag: "🇰🇭",
    route: { en: "Phnom Penh & Siem Reap (Angkor)", ar: "بنوم بنه وسييم ريب (أنغكور)" },
    tagline: {
      en: "Jungle temples at sunrise, tuk-tuk days and cheap, lively nights.",
      ar: "معابد في الغابة مع الشروق، أيام بالتوك توك، وسهرات رخيصة وحيوية.",
    },
    vibe: [
      { emoji: "🛕", label: { en: "Ancient temples", ar: "معابد قديمة" } },
      { emoji: "🌴", label: { en: "Jungle", ar: "غابات" } },
      { emoji: "💸", label: { en: "Very cheap", ar: "رخيص جدًا" } },
    ],
    weather: { emoji: "☀️", tempC: 32 },
    januaryNote: {
      en: "Dry season: clear skies, golden fields, and temples in bright sun.",
      ar: "موسم جاف: سماء صافية، حقول ذهبية، ومعابد تحت شمس ساطعة.",
    },
    priceOmr: 265,
    flights: {
      out: leg("ALA", "KTI", ["DMK"], 12),
      back: leg("KTI", "MCT", ["AUH"], 16, 45),
    },
    flightNote: {
      en: "Siem Reap is a short domestic flight or about 5 hours by road from Phnom Penh. Not in the price.",
      ar: "سييم ريب رحلة داخلية قصيرة أو حوالي 5 ساعات بالسيارة من بنوم بنه. غير محسوبة في السعر.",
    },
    photos: [
      photo("/images/cambodia/angkor-wat.jpg", "Angkor Wat at sunrise"),
      photo("/images/cambodia/angkor-reflect.jpg", "Angkor Wat reflected in a still pond"),
      photo("/images/cambodia/bayon.jpg", "Stone faces at the Bayon temple"),
      photo("/images/cambodia/bayon-2.jpg", "The Bayon temple under a clear January sky"),
      photo("/images/cambodia/angkor-courtyard.jpg", "The stone courtyard of Angkor Wat"),
      photo("/images/cambodia/angkor-gate.jpg", "The south gate of Angkor Thom, with a tuk-tuk on the causeway"),
      photo("/images/cambodia/phnom-penh.jpg", "The Royal Palace in Phnom Penh"),
      photo("/images/cambodia/mekong-sunset.jpg", "A boat on the Mekong at sunset in Phnom Penh"),
      photo("/images/cambodia/countryside.jpg", "Dry January fields and sugar palms in the Cambodian countryside"),
      photo("/images/cambodia/tonle-sap.jpg", "Stilt houses on Tonlé Sap in January, with the water low"),
    ],
    stay: {
      label: { en: "Boutique pool hotel in Siem Reap", ar: "فندق بوتيك بمسبح في سييم ريب" },
      photos: [
        photo("/images/cambodia/stay-1.jpg", "The pool of a boutique villa hotel in Siem Reap at night"),
        photo("/images/cambodia/stay-2.jpg", "A boutique hotel in Siem Reap"),
      ],
    },
    things: [
      { name: { en: "Sunrise at Angkor Wat", ar: "الشروق في أنغكور وات" }, photo: photo("/images/cambodia/angkor-sunrise.jpg", "Sunrise over Angkor Wat") },
      { name: { en: "Ta Prohm jungle temple", ar: "معبد تا بروم في الغابة" }, photo: photo("/images/cambodia/ta-prohm.jpg", "Tree roots over the walls of Ta Prohm") },
      { name: { en: "Temples by tuk-tuk", ar: "المعابد بالتوك توك" }, photo: photo("/images/cambodia/tuk-tuk.jpg", "A tuk-tuk near the Angkor temples") },
      { name: { en: "Pub Street nights", ar: "سهرات شارع الحانات" }, photo: photo("/images/cambodia/pub-street.jpg", "Pub Street in Siem Reap at night") },
      { name: { en: "Phnom Penh central market", ar: "السوق المركزي في بنوم بنه" }, photo: photo("/images/cambodia/market.jpg", "Fruit piled high at Phnom Penh Central Market") },
      { name: { en: "Phnom Penh night market", ar: "السوق الليلي في بنوم بنه" }, photo: photo("/images/cambodia/night-market.jpg", "People eating at a night market in Phnom Penh") },
    ],
  },
  {
    slug: "laos",
    name: { en: "Laos", ar: "لاوس" },
    country: { en: "Laos", ar: "لاوس" },
    flag: "🇱🇦",
    route: { en: "Vientiane, Vang Vieng & Luang Prabang", ar: "فيينتيان وفانغ فيينغ ولوانغ برابانغ" },
    tagline: {
      en: "Misty mountains, river days and the calmest vibe on the list.",
      ar: "جبال يغطيها الضباب، أيام على النهر، وأهدأ أجواء في القائمة.",
    },
    vibe: [
      { emoji: "🏞️", label: { en: "Nature", ar: "طبيعة" } },
      { emoji: "🛶", label: { en: "River adventures", ar: "مغامرات نهرية" } },
      { emoji: "🧘", label: { en: "Slow & calm", ar: "هادئ ورايق" } },
    ],
    weather: { emoji: "🌤️", tempC: 28 },
    januaryNote: {
      en: "Dry season: cooler mornings, mist on the river, and calmer water.",
      ar: "موسم جاف: صباحات أبرد، ضباب على النهر، وماء أهدأ.",
    },
    priceOmr: 303,
    flights: {
      out: leg("ALA", "VTE", ["DMK"], 12),
      back: leg("VTE", "MCT", ["BKK", "AUH"], 17, 25),
    },
    flightNote: {
      en: "The fast train links Vientiane, Vang Vieng and Luang Prabang, about 1 hour per hop. Not in the price.",
      ar: "القطار السريع يربط فيينتيان وفانغ فيينغ ولوانغ برابانغ، حوالي ساعة لكل محطة. غير محسوب في السعر.",
    },
    photos: [
      photo("/images/laos/vang-vieng.jpg", "Limestone mountains above the river at Vang Vieng"),
      photo("/images/laos/misty-morning.jpg", "Mist over the river and karst mountains at Vang Vieng"),
      photo("/images/laos/karsts.jpg", "Dry January fields below the karst mountains of Vang Vieng"),
      photo("/images/laos/river.jpg", "Karst mountains reflected in the river near Vang Vieng"),
      photo("/images/laos/kuang-si.jpg", "The turquoise pools of Kuang Si Falls"),
      photo("/images/laos/luang-prabang.jpg", "Luang Prabang and the Mekong at sunset"),
      photo("/images/laos/phou-si.jpg", "Luang Prabang and the river from Mount Phou Si"),
      photo("/images/laos/mekong-lp.jpg", "The Mekong at Luang Prabang in the dry season, with rocks showing"),
      photo("/images/laos/vientiane.jpg", "Pha That Luang, the golden stupa in Vientiane"),
      photo("/images/laos/sunset-mekong.jpg", "Sunset over the Mekong in Vientiane"),
      photo("/images/laos/fields.jpg", "A dry harvested field and karst peaks near Vang Vieng"),
      photo("/images/laos/monks.jpg", "Monks walking through Luang Prabang"),
    ],
    stay: {
      label: { en: "Riverside bungalow with mountain views", ar: "بنغل على النهر بإطلالة جبلية" },
      photos: [
        photo("/images/laos/stay-1.jpg", "Wooden bungalows on stilts at a guesthouse in Vang Vieng"),
        photo("/images/laos/stay-2.jpg", "Bungalows on the Nam Song river at Vang Vieng"),
        photo("/images/laos/stay-3.jpg", "A colonial-style suite in a Luang Prabang hotel"),
      ],
    },
    things: [
      { name: { en: "Hot-air balloon at sunrise", ar: "منطاد مع الشروق" }, photo: photo("/images/laos/balloon.jpg", "Hot-air balloons over Vang Vieng") },
      { name: { en: "Boat day on the Mekong", ar: "يوم بالقارب على نهر الميكونغ" }, photo: photo("/images/laos/kayak.jpg", "Limestone cliffs and a sandy bank on the Mekong") },
      { name: { en: "Swim at Kuang Si Falls", ar: "سباحة في شلالات كوانغ سي" }, photo: photo("/images/laos/kuang-si-2.jpg", "Swimming pools below Kuang Si Falls") },
      { name: { en: "Luang Prabang night market", ar: "السوق الليلي في لوانغ برابانغ" }, photo: photo("/images/laos/night-market.jpg", "The night market in Luang Prabang") },
      { name: { en: "Luang Prabang old town", ar: "البلدة القديمة في لوانغ برابانغ" }, photo: photo("/images/laos/street.jpg", "A sunny street in Luang Prabang") },
      { name: { en: "Cafés and shops", ar: "مقاهي ومحلات" }, photo: photo("/images/laos/shop.jpg", "A shopfront with bicycles in Luang Prabang") },
    ],
  },
  {
    slug: "china",
    name: { en: "China", ar: "الصين" },
    country: { en: "China", ar: "الصين" },
    flag: "🇨🇳",
    route: { en: "Chongqing & Zhangjiajie", ar: "تشونغتشينغ وتشانغجياجيه" },
    tagline: {
      en: "A neon mega-city, then the floating “Avatar” mountains. Cold and misty in January.",
      ar: "مدينة عملاقة بأضواء النيون، ثم جبال “أفاتار” المعلّقة. بارد وضبابي في يناير.",
    },
    vibe: [
      { emoji: "🏙️", label: { en: "Mega-city", ar: "مدينة عملاقة" } },
      { emoji: "⛰️", label: { en: "Epic scenery", ar: "مناظر خيالية" } },
      { emoji: "🌶️", label: { en: "Spicy food", ar: "أكل حار" } },
    ],
    weather: { emoji: "🌫️", tempC: 8 },
    januaryNote: {
      en: "Winter: Zhangjiajie can be snowy and misty, and Chongqing is often foggy.",
      ar: "شتاء: تشانغجياجيه قد تكون مثلجة وضبابية، وتشونغتشينغ غالبًا يغلّفها الضباب.",
    },
    priceOmr: 285,
    flights: {
      out: leg("ALA", "CKG", [], 4, 50),
      back: leg("CKG", "MCT", ["BKK"], 15),
    },
    flightNote: {
      en: "Two separate tickets: OMR 96 there, OMR 189 home. Chongqing to Zhangjiajie is a short domestic flight or train, not in the price.",
      ar: "تذكرتان منفصلتان: 96 ريالًا للذهاب و189 للعودة. من تشونغتشينغ إلى تشانغجياجيه رحلة داخلية قصيرة أو قطار، غير محسوبة في السعر.",
    },
    photos: [
      photo("/images/china/zhangjiajie.jpg", "Snow on the Tianzi Mountain viewpoint in Zhangjiajie"),
      photo("/images/china/zhangjiajie-mist.jpg", "Mist around the sandstone pillars of Zhangjiajie"),
      photo("/images/china/tianmen.jpg", "Snow and frost on the Tianmen Mountain stairs"),
      photo("/images/china/tianmen-frost.jpg", "Frosted trees in the fog on Tianmen Mountain"),
      photo("/images/china/chongqing.png", "The Chongqing skyline at night"),
      photo("/images/china/skyline-dusk.jpg", "The Chongqing skyline at dusk, with Hongyadong lit up"),
      photo("/images/china/fog-bridge.jpg", "Chaotianmen Bridge in Chongqing in January fog"),
      photo("/images/china/fog-metro.jpg", "A metro bridge in Chongqing disappearing into fog"),
      photo("/images/china/night-fog.jpg", "The Chongqing skyline at night in fog"),
      photo("/images/china/nightscape.jpg", "Chongqing at night, with Hongyadong and the river bridge"),
      photo("/images/china/hongyadong-fog.jpg", "Hongyadong in Chongqing on a foggy day"),
      photo("/images/china/hongyadong-jan.jpg", "Hongyadong and the river bridge in Chongqing in January"),
      photo("/images/china/jiefangbei.jpg", "Jiefangbei pedestrian street in Chongqing"),
    ],
    stay: {
      label: { en: "Luxury hotel with a night city view in Chongqing", ar: "فندق فاخر بإطلالة ليلية على المدينة في تشونغتشينغ" },
      photos: [
        photo("/images/china/stay-1.jpg", "Raffles City Chongqing lit up at night above the river"),
        photo("/images/china/stay-2.jpg", "The Chongqing skyline at night from a high floor"),
        photo("/images/china/stay-3.jpg", "A luxury hotel room with a night city view"),
      ],
    },
    things: [
      { name: { en: "The Avatar mountains", ar: "جبال أفاتار" }, photo: photo("/images/china/avatar.jpg", "Mist around the pillar mountains in Zhangjiajie") },
      { name: { en: "Tianmen Mountain in winter", ar: "جبل تيانمن في الشتاء" }, photo: photo("/images/china/tianmen.jpg", "Snow and frost on the Tianmen Mountain stairs") },
      { name: { en: "Glass bridge & skywalk", ar: "الجسر الزجاجي" }, photo: photo("/images/china/glass-bridge.jpg", "The Zhangjiajie glass bridge") },
      { name: { en: "Hongyadong cliff town", ar: "بلدة هونغياتونغ على الجرف" }, photo: photo("/images/china/hongyadong.jpg", "Hongyadong, a stilted town on the cliff in Chongqing") },
      { name: { en: "Hongyadong at night", ar: "هونغياتونغ ليلًا" }, photo: photo("/images/china/hongyadong-night.jpg", "Hongyadong lit up at night in Chongqing") },
      { name: { en: "Chongqing hot pot", ar: "هوت بوت تشونغتشينغ" }, photo: photo("/images/china/hotpot.jpg", "A spicy Chongqing hot pot") },
      { name: { en: "A Chongqing tea house", ar: "بيت شاي في تشونغتشينغ" }, photo: photo("/images/china/tea-house.jpg", "A crowded tea house in Chongqing") },
      { name: { en: "Street food at night", ar: "أكل الشارع ليلًا" }, photo: photo("/images/china/street-food.jpg", "A street food stand in Chongqing at night") },
    ],
  },
  {
    slug: "philippines",
    name: { en: "Philippines", ar: "الفلبين" },
    country: { en: "Philippines", ar: "الفلبين" },
    flag: "🇵🇭",
    route: { en: "Manila & El Nido (Palawan)", ar: "مانيلا والنيدو (بالاوان)" },
    tagline: {
      en: "Turquoise lagoons, island-hopping boats and white-sand beaches.",
      ar: "بحيرات فيروزية، قوارب بين الجزر، وشواطئ رملها أبيض.",
    },
    vibe: [
      { emoji: "🏝️", label: { en: "Islands", ar: "جزر" } },
      { emoji: "🤿", label: { en: "Snorkelling", ar: "غطس" } },
      { emoji: "🏖️", label: { en: "Beach days", ar: "أيام شاطئ" } },
    ],
    weather: { emoji: "☀️", tempC: 30 },
    januaryNote: {
      en: "Dry season: clear water, sunny lagoons, and boat days.",
      ar: "موسم جاف: ماء صافٍ، بحيرات مشمسة، وأيام بالقوارب.",
    },
    priceOmr: 322,
    flights: {
      out: leg("ALA", "MNL", ["CAN"], 10, 50),
      back: leg("MNL", "MCT", [], 8, 45),
    },
    flightNote: {
      en: "El Nido is a domestic flight of about 1h 20m from Manila. Not in the price.",
      ar: "النيدو رحلة داخلية حوالي ساعة و20 دقيقة من مانيلا. غير محسوبة في السعر.",
    },
    photos: [
      photo("/images/philippines/el-nido.jpg", "Limestone islands and clear water at El Nido"),
      photo("/images/philippines/el-nido-bay.jpg", "El Nido bay and limestone islands under a blue sky"),
      photo("/images/philippines/bacuit.jpg", "Clear January water in Bacuit Bay, El Nido"),
      photo("/images/philippines/bangka.jpg", "A bangka boat in El Nido bay"),
      photo("/images/philippines/lagoon.jpg", "Swimming in a lagoon in El Nido"),
      photo("/images/philippines/town.jpg", "El Nido town below the limestone cliffs"),
      photo("/images/philippines/manila-sunset.jpg", "Sunset over Manila Bay"),
      photo("/images/philippines/manila-sunrise.jpg", "Sunrise over the Manila skyline from the bay"),
      photo("/images/philippines/binondo.jpg", "A kalesa carriage in Binondo, Manila"),
      photo("/images/philippines/beach.jpg", "Boats on Nacpan Beach near El Nido"),
    ],
    stay: {
      label: { en: "Cottage right on the water", ar: "كوخ على الماء مباشرة" },
      photos: [
        photo("/images/philippines/stay-1.jpg", "Cottages over the water at a resort in El Nido"),
        photo("/images/philippines/stay-2.jpg", "A bedroom at a resort in Palawan"),
      ],
    },
    things: [
      { name: { en: "Island hopping by boat", ar: "التنقل بين الجزر بالقارب" }, photo: photo("/images/philippines/boat.jpg", "Bangka boats at El Nido") },
      { name: { en: "Kayak the Big Lagoon", ar: "كاياك في البحيرة الكبيرة" }, photo: photo("/images/philippines/big-lagoon.jpg", "The Big Lagoon at El Nido") },
      { name: { en: "Snorkel the reefs", ar: "غطس بين الشعاب" }, photo: photo("/images/philippines/snorkel.jpg", "A clear-water snorkelling spot in Palawan") },
      { name: { en: "Nacpan Beach", ar: "شاطئ ناكبان" }, photo: photo("/images/philippines/nacpan.jpg", "Nacpan Beach near El Nido") },
      { name: { en: "Manila Bay sunset", ar: "غروب خليج مانيلا" }, photo: photo("/images/philippines/manila-sunset.jpg", "Sunset over Manila Bay") },
      { name: { en: "Binondo, Manila", ar: "بينوندو في مانيلا" }, photo: photo("/images/philippines/binondo.jpg", "A kalesa carriage in Binondo, Manila") },
    ],
  },
  {
    slug: "koh-samui",
    name: { en: "Koh Samui", ar: "كوه ساموي" },
    country: { en: "Thailand", ar: "تايلاند" },
    flag: "🇹🇭",
    route: { en: "Koh Samui island", ar: "جزيرة كوه ساموي" },
    tagline: {
      en: "Palm-lined beaches, pool villas and easy island life.",
      ar: "شواطئ بالنخيل، فلل بمسابح، وحياة جزيرة سهلة.",
    },
    vibe: [
      { emoji: "🏖️", label: { en: "Beach", ar: "شاطئ" } },
      { emoji: "🏊", label: { en: "Pool villas", ar: "فلل بمسابح" } },
      { emoji: "🍹", label: { en: "Relaxed", ar: "استرخاء" } },
    ],
    weather: { emoji: "⛅", tempC: 29 },
    januaryNote: {
      en: "Late in the Gulf rainy season: still warm, with some showers. Many days are sunny.",
      ar: "آخر موسم أمطار الخليج: الجو دافئ مع بعض الزخات. كثير من الأيام مشمسة.",
    },
    priceOmr: 342,
    flights: {
      out: leg("ALA", "USM", ["BKK"], 12),
      back: leg("USM", "MCT", ["BKK"], 12),
    },
    photos: [
      photo("/images/koh-samui/beach.jpg", "Chaweng beach on Koh Samui"),
      photo("/images/koh-samui/beach-2.jpg", "A quiet palm beach on Koh Samui"),
      photo("/images/koh-samui/lamai.jpg", "Lamai beach on Koh Samui"),
      photo("/images/koh-samui/ang-thong.jpg", "The islands of Ang Thong Marine Park"),
      photo("/images/koh-samui/ang-thong-beach.jpg", "Turquoise water and palms at Ang Thong"),
      photo("/images/koh-samui/ang-thong-view.jpg", "The viewpoint over Ang Thong Marine Park"),
      photo("/images/koh-samui/ang-thong-islands.jpg", "Limestone islands of Ang Thong from above"),
      photo("/images/koh-samui/palms.jpg", "Palm trees against a deep blue evening sky on Koh Samui"),
      photo("/images/koh-samui/pool-sunset.jpg", "An infinity pool at sunset on Koh Samui"),
      photo("/images/koh-samui/bophut-pier.jpg", "The wooden pier at Bophut on Koh Samui"),
    ],
    stay: {
      label: { en: "Villa with a private pool", ar: "فيلا بمسبح خاص" },
      photos: [
        photo("/images/koh-samui/stay-1.jpg", "A private pool villa on Koh Samui at dusk"),
        photo("/images/koh-samui/stay-2.jpg", "A beachfront resort pool with day beds on Koh Samui"),
      ],
    },
    things: [
      { name: { en: "Ang Thong boat day", ar: "يوم بالقارب في أنغ ثونغ" }, photo: photo("/images/koh-samui/ang-thong-2.jpg", "A viewpoint over Ang Thong Marine Park") },
      { name: { en: "Big Buddha temple", ar: "معبد بوذا الكبير" }, photo: photo("/images/koh-samui/big-buddha.jpg", "The Big Buddha on Koh Samui") },
      { name: { en: "Fisherman's Village market", ar: "سوق قرية الصيادين" }, photo: photo("/images/koh-samui/fisherman.jpg", "Fisherman's Village in Bophut") },
      { name: { en: "Jungle waterfalls", ar: "شلالات الغابة" }, photo: photo("/images/koh-samui/waterfall.jpg", "Na Muang waterfall on Koh Samui") },
      { name: { en: "Bophut pier", ar: "رصيف بوفوت" }, photo: photo("/images/koh-samui/bophut-pier.jpg", "The wooden pier at Bophut on Koh Samui") },
      { name: { en: "Sunset by the pool", ar: "الغروب عند المسبح" }, photo: photo("/images/koh-samui/pool-sunset.jpg", "An infinity pool at sunset on Koh Samui") },
    ],
  },
  {
    slug: "phuket",
    name: { en: "Phuket", ar: "بوكيت" },
    country: { en: "Thailand", ar: "تايلاند" },
    flag: "🇹🇭",
    route: { en: "Phuket, with boat trips to Phi Phi", ar: "بوكيت، مع رحلات بحرية إلى في في" },
    tagline: {
      en: "Big beaches, boat trips to famous islands and the liveliest nights.",
      ar: "شواطئ كبيرة، رحلات بحرية لجزر مشهورة، وأكثر سهرات حيوية.",
    },
    vibe: [
      { emoji: "🚤", label: { en: "Island trips", ar: "رحلات جزر" } },
      { emoji: "🎉", label: { en: "Nightlife", ar: "سهر" } },
      { emoji: "🏖️", label: { en: "Beach", ar: "شاطئ" } },
    ],
    weather: { emoji: "☀️", tempC: 32 },
    januaryNote: {
      en: "Dry season: sunny beaches and calm boat days.",
      ar: "موسم جاف: شواطئ مشمسة وأيام قوارب هادئة.",
    },
    priceOmr: 239,
    flights: {
      out: leg("ALA", "HKT", ["DMK"], 10, 30),
      back: leg("HKT", "MCT", [], 6, 30),
    },
    photos: [
      photo("/images/phuket/phi-phi.jpg", "Cliffs and clear water at the Phi Phi islands"),
      photo("/images/phuket/maya-boats.jpg", "Longtail boats on the beach at Maya Bay"),
      photo("/images/phuket/phi-phi-island.jpg", "A Phi Phi island rising from the sea"),
      photo("/images/phuket/phi-phi-clear.jpg", "Clear blue water between Phi Phi cliffs"),
      photo("/images/phuket/kata.jpg", "Kata beach in Phuket"),
      photo("/images/phuket/nai-harn.jpg", "Turquoise water at Nai Harn beach in Phuket"),
      photo("/images/phuket/phang-nga.jpg", "A boat crossing Phang Nga Bay"),
      photo("/images/phuket/phang-nga-kayak.jpg", "Kayaks under the limestone cliffs of Phang Nga Bay"),
      photo("/images/phuket/old-town-2.jpg", "Colourful shophouses on a Phuket Old Town street"),
    ],
    stay: {
      label: { en: "Resort with a big pool near the beach", ar: "منتجع بمسبح كبير قرب الشاطئ" },
      photos: [
        photo("/images/phuket/stay-1.jpg", "A resort pool with loungers and palm trees"),
        photo("/images/phuket/stay-2.jpg", "A resort pool with palms and hills at Karon, Phuket"),
      ],
    },
    things: [
      { name: { en: "Phi Phi islands by boat", ar: "جزر في في بالقارب" }, photo: photo("/images/phuket/phi-phi-2.jpg", "A boat at the Phi Phi islands") },
      { name: { en: "James Bond Island", ar: "جزيرة جيمس بوند" }, photo: photo("/images/phuket/james-bond.jpg", "James Bond Island in Phang Nga Bay") },
      { name: { en: "Bangla Road nights", ar: "سهرات شارع بانغلا" }, photo: photo("/images/phuket/bangla.jpg", "Bangla Road in Patong at night") },
      { name: { en: "Phuket Old Town", ar: "بوكيت القديمة" }, photo: photo("/images/phuket/old-town.jpg", "Colourful shophouses in Phuket Old Town") },
      { name: { en: "Night market", ar: "السوق الليلي" }, photo: photo("/images/phuket/night-market.jpg", "A night market in Phuket") },
      { name: { en: "Fruit market", ar: "سوق الفاكهة" }, photo: photo("/images/phuket/fruit-market.jpg", "A fruit stall at a Phuket market") },
    ],
  },
];

export function getPlace(slug: string): Place | undefined {
  return places.find((place) => place.slug === slug);
}

export function travelMinutes(place: Place): number {
  return (place.flights.out?.minutes ?? 0) + place.flights.back.minutes;
}
