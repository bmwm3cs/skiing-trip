import { galleries } from "./galleries";
import type { Destination, MoneyRange } from "./types";

const budgetAssumptions =
  "Per person. Seven nights, two adults sharing, four snowboard days, and rental. Flights, shopping and big nights out are not included. Mid-January availability can move the hotel number a lot.";

function money(
  label: string,
  confidence: MoneyRange["confidence"],
  min: number | null,
  max: number | null,
  note?: string,
): MoneyRange {
  return { label, confidence, min, max, note };
}

export const destinations: Destination[] = [
  {
    slug: "almaty",
    name: "Almaty",
    resort: "Shymbulak",
    country: "Kazakhstan",
    flag: "🇰🇿",
    tagline: "A real city at the bottom of a proper mountain.",
    summary:
      "Stay in central Almaty and ride up to Shymbulak. You trade a morning commute for restaurants, nightlife, spas and the best chance of a motorbike day.",
    bestFor: "Best mix of riding, city life and motorbikes",
    badges: ["Direct flight", "City + mountain", "Best motorbike odds"],
    aiRanking: 1,
    aiSummary:
      "The strongest all-round week if you want snowboarding plus a city. It is not the easiest ski-in setup, and January is still a bad time to commute by bike.",
    researchScores: [
      { label: "Beginner snowboarding", score: 8.5 },
      { label: "Run variety", score: 8 },
      { label: "Stay convenience", score: 7.5 },
      { label: "Cost and value", score: 9 },
      { label: "Motorbike potential", score: 9 },
      { label: "Other activities", score: 10 },
      { label: "Overall holiday", score: 9.5 },
    ],
    distanceFromMuscatKm: 2800,
    travel: {
      flightSummary: "About 4h 10m non-stop",
      flightDetail:
        "SalamAir flies Muscat to Almaty non-stop in about 4 hours 10 minutes, currently a couple of times a week. One-stop options via Dubai or Doha are usually 7 to 12 hours. Almaty is one hour ahead of Muscat.",
      flightHours: 4.2,
      routes: ["SalamAir non-stop, about twice a week", "flydubai via Dubai", "Qatar Airways via Doha"],
      airportToStay: "About 20–30 minutes into the city",
      airportToStayMinutes: 30,
      dailyToLifts: "25–40 minutes to Medeu, then a gondola",
      dailyToLiftsMinutes: 55,
      transferSummary:
        "Sleep in the centre, around Dostyk Avenue. Each riding morning is a car or bus to Medeu, then the gondola up to Shymbulak. Traffic is the annoying part.",
    },
    practical: {
      visa: "Omani passports are widely listed as visa-free for about 30 days. Confirm on gov.kz before you book.",
      currency: "Kazakhstani tenge (KZT). Cards are normal in the city.",
      cards: "Foreign Visa and Mastercard are widely accepted. Keep a little cash for small taxis.",
      cardsWork: "yes",
      language: "Kazakh and Russian. English is fine in hotels, malls and the resort, thinner in neighbourhood cafes.",
      januaryWeather:
        "City days sit around freezing and nights near −8°C. Shymbulak is much colder, often −10°C to −18°C, and usually bright. Estimate, not a forecast.",
      daylight: "About 9 to 9.5 hours in mid-January.",
      timezone: "UTC+5, one hour ahead of Muscat.",
      connectivity: "WhatsApp and a normal eSIM work. Yandex Go is the easy city taxi app.",
    },
    skiing: {
      pisteKm: 20,
      pisteLabel: "About 20 km",
      elevation: "About 2,200–3,200 m",
      lifts: "Gondola from Medeu, then several lifts on the mountain",
      beginner:
        "Very good. There is a dedicated beginner area, then groomed greens and longer blues once you want to leave it.",
      beginnerScore: 4,
      variety: "Good. Enough to progress, not a huge resort.",
      varietyScore: 4,
      snow: "Very good in mid-January.",
      snowScore: 5,
      nightSkiing: false,
      nightSkiingDetail:
        "Not a regular nightly season. The resort sometimes runs special floodlit events, including a March 2026 marathon, so do not plan January evenings around it.",
      terrainNotes:
        "You will outgrow the beginner zone after the first days. The step to the longer blues is the point of staying a few days.",
      views: "The mountain views are a main reason to come. On a clear day the city sits below you.",
    },
    prices: {
      lift1: money(
        "~$17",
        "published",
        17,
        17,
        "Adult beginner pass, 8,000 KZT, on sale from 19 November 2026. Covers Bely Mishka, Ak Barsik and the lower Professor slope. The shop’s “from 5,000 KZT” is the child rate. Not a full-mountain day.",
      ),
      lift4: money(
        "~$70",
        "estimate",
        70,
        70,
        "No 4-day card is published. Four adult beginner days at 8,000 KZT. A full-mountain January tariff is still not listed.",
      ),
      lift6: money("~$105", "estimate", 105, 105, "No 6-day card is published. Six adult beginner days at 8,000 KZT."),
      rentalPerDay: money("$15–25", "estimate", 15, 25, "Rental is at the Medeu base. Confirm the board you actually want."),
      accommodation7: money("$120–250", "estimate", 120, 250, "Assumes a shared room in the city, not a ski-in hotel."),
      foodTransport: money("$120–200", "estimate", 120, 200, "City food is inexpensive. The daily Medeu ride is the extra."),
      total: money("$370–620", "estimate", 370, 620),
      totalMid: 495,
      assumptions: budgetAssumptions,
    },
    stay: {
      area: "Dostyk Avenue or the city centre",
      type: "City hotel or apartment",
      distanceToLifts: "Across town, then a gondola",
      timeToLifts: "Roughly 45–70 minutes door to snow",
      easeOfAccess: 3,
      description:
        "You wake up in a large city. Restaurants and nightlife are downstairs. The mountain is a planned morning, not a walk from the door. Do not book a far-flung suburb to save $20.",
    },
    motorbike: {
      ease: 5,
      operators: [
        "SilkOffRoad — adventure and dual-sport rentals",
        "MX Travel — enduro experiences and rental",
        "City scooter listings exist, but some ask for local residency",
      ],
      caveat:
        "This is the only destination with real rental companies. Mid-January ice still makes independent commuting a bad idea. Ask them what they will actually hand over in January, and treat a bike day as an organized ride, not your taxi.",
    },
    activities: [
      { name: "Restaurants, cafes and nightlife", category: "food", availability: "The main reason to stay in the city" },
      { name: "Medeu outdoor ice rink", category: "mountain", availability: "Open in winter, below the gondola" },
      { name: "Kok Tobe gondola", category: "city", availability: "Easy from the centre" },
      { name: "Bathhouses and spas", category: "wellness", availability: "Plenty of real options in town" },
      {
        name: "Dakar Almaty quad bikes",
        category: "adventure",
        availability:
          "Guided ATV tours from Kokshoky toward Ayusai and Almarasan. +7 707 491 8531. Ask if the snow routes run in mid-January, and whether you drive.",
      },
      {
        name: "Extreme Adventures quads and e-enduro",
        category: "adventure",
        availability: "Mountain routes. +7 771 507 5589. Confirm they are actually running in January 2027.",
      },
      {
        name: "Fast Coaster at Kok Tobe",
        category: "city",
        availability:
          "Rail coaster over the city, up to about 45 km/h, about 7,000 KZT. Recently reported closed, with no reopening date. Check before you go.",
      },
      {
        name: "Aport Coaster at Oi-Qaragai",
        category: "adventure",
        availability:
          "About 990 m alpine coaster with your own speed control, plus carts and a zipline. Worth a day away from Shymbulak if it is open. Confirm mid-January.",
      },
      { name: "Snowmobile trips", category: "adventure", availability: "Around the mountains, when an operator is actually running" },
      { name: "Malls and walking the centre", category: "city", availability: "Useful on a rest day" },
    ],
    activityScore: 5,
    food: {
      scene: "Excellent",
      sceneScore: 5,
      dishes: ["Beshbarmak", "Lagman", "Plov", "Baursak", "International rooms if you want a break"],
      priceLevel: "Inexpensive to moderate",
      nightlife: "The only one of the four with a full city night.",
      nightlifeScore: 5,
    },
    cityLife: "Excellent. You come back to a real city after riding.",
    cityLifeScore: 5,
    pros: [
      "Non-stop flight from Muscat in about 4 hours",
      "Food, spas and nights that a resort village cannot match",
      "Best motorbike operators of the four, if January conditions allow",
      "Can be the cheapest full week if you stay in the city",
      "Clear mountain views on a typical January day",
    ],
    cons: [
      "You commute to the snow every riding morning",
      "Traffic between the centre and Medeu",
      "Only the 8,000 KZT beginner-area pass is published. A full-mountain day is not listed",
      "A normal motorbike is still a poor way to run errands in January",
    ],
    watchOuts: [
      "The shop’s “from 5,000 KZT” is the child beginner pass. Adults are 8,000 KZT, and that only covers Bely Mishka, Ak Barsik and the lower Professor slope.",
      "Book the Medeu gondola plan before you assume a hotel is 'near the skiing'.",
      "The Big Almaty Lake road often closes in winter. Do not build a day around it.",
      "Dakar Almaty and the Aport Coaster at Oi-Qaragai are real, but neither has confirmed mid-January dates. Call before you plan a day around them.",
    ],
  },
  {
    slug: "rosa-khutor",
    name: "Rosa Khutor",
    resort: "Rosa Khutor",
    country: "Russia",
    flag: "🇷🇺",
    tagline: "The biggest resort, with Sochi down the road.",
    summary:
      "The most developed mountain of the four, with real beginner areas, forested runs and evening skiing. Sochi and the Olympic Park cover the days you are not riding. Cards and the weekly flight need planning.",
    bestFor: "Best developed resort, plus a city nearby",
    badges: ["Most terrain", "Night skiing", "Sochi nearby"],
    aiRanking: 2,
    aiSummary:
      "Choose this if the riding itself and a proper resort matter most. Budget for cash, and do not expect a motorbike to be part of the week.",
    researchScores: [
      { label: "Beginner snowboarding", score: 9 },
      { label: "Run variety", score: 10 },
      { label: "Stay convenience", score: 9 },
      { label: "Cost and value", score: 7 },
      { label: "Motorbike potential", score: 5 },
      { label: "Other activities", score: 9.5 },
      { label: "Overall holiday", score: 9 },
    ],
    distanceFromMuscatKm: 2770,
    travel: {
      flightSummary: "About 4h 30m non-stop",
      flightDetail:
        "Oman Air flies Muscat to Sochi (Adler) non-stop in about 4 hours 25–30 minutes, about once a week in the January 2027 schedule. Connections via Dubai or Istanbul take longer. Sochi is one hour behind Muscat.",
      flightHours: 4.5,
      routes: ["Oman Air non-stop, about weekly", "flydubai via Dubai", "Turkish Airlines via Istanbul"],
      airportToStay: "About 50–90 minutes up to the resort",
      airportToStayMinutes: 70,
      dailyToLifts: "A short walk, then the main gondola",
      dailyToLiftsMinutes: 10,
      transferSummary:
        "Adler airport to Rosa Khutor is a taxi or the Lastochka train toward Krasnaya Polyana, then a short hop. Snow slows the mountain road. Once you are in Rosa Valley or Olympic Village you stop commuting.",
    },
    practical: {
      visa: "Visa-free for 30 days per visit and 90 days in a calendar year, for tourism, under the Oman–Russia agreement in force since 18 July 2025. Not for work or study.",
      currency: "Russian ruble (RUB). Plan to use cash.",
      cards: "Foreign Visa and Mastercard do not work. Bring clean US dollars to exchange, or a UnionPay or Mir card if you already have one. Do not rely on an ATM.",
      cardsWork: "no",
      language: "Russian. English exists in big hotels and is patchy everywhere else. Download an offline Russian pack.",
      januaryWeather:
        "The valley is milder than the other mountains, roughly −3°C to 4°C. Upper slopes are colder. Sochi on the coast is often 6–10°C and damp, not a beach day. Estimate.",
      daylight: "About 9 to 9.5 hours in mid-January.",
      timezone: "UTC+3, one hour behind Muscat.",
      connectivity:
        "Some foreign apps and sites are restricted or unreliable. Download offline maps, a translate pack and anything you need before you land.",
    },
    skiing: {
      pisteKm: 100,
      pisteLabel: "About 100 km",
      elevation: "Valley lifts up to roughly 2,300 m",
      lifts: "A large network, far more than the other three",
      beginner:
        "Excellent. Dedicated learning areas, gentle pistes, and a lot of blue runs you will actually use.",
      beginnerScore: 5,
      variety: "Excellent. You will not touch most of the advanced terrain, and you still will not be bored.",
      varietyScore: 5,
      snow: "Good to very good. Less of a high-altitude guarantee than Gudauri or Shymbulak.",
      snowScore: 4,
      nightSkiing: true,
      nightSkiingDetail:
        "Evening skiing is advertised daily, about 19:00–23:00, on Chalet, Yuventa, Rosa Star, Rosa Blade and the training slope. A day ticket can be extended for a small extra fee. Confirm the 2026/27 dates.",
      terrainNotes:
        "Forested sections give you something to look at when the cloud drops. That is a real advantage over Gudauri on a flat-light day.",
      views: "High Caucasus peaks, plus the resort village lit up at night.",
    },
    prices: {
      lift1: money("$50–60", "published", 50, 60, "High-season adult day around 4,650 RUB. Other dates and advance prices exist."),
      lift4: money("$200–250", "estimate", 200, 250, "Date-specific. This is a planning allowance, not a published 4-day card."),
      lift6: money("Check the date", "unconfirmed", null, null, "Tariffs move with the calendar and how early you buy."),
      rentalPerDay: money("$25–45", "estimate", 25, 45, "The resort has extensive rental. Confirm the board on your dates."),
      accommodation7: money("$300–600", "estimate", 300, 600, "Rosa Valley and Olympic Village both add up in January."),
      foodTransport: money("$150–250", "estimate", 150, 250, "Resort dining is the expensive habit. Sochi is cheaper and further."),
      total: money("$750–1,280", "estimate", 750, 1280),
      totalMid: 1015,
      assumptions: budgetAssumptions,
    },
    stay: {
      area: "Rosa Valley, or Olympic Village if you want the snow closer",
      type: "Resort hotel or apartment",
      distanceToLifts: "In the resort",
      timeToLifts: "A few minutes to the gondola",
      easeOfAccess: 5,
      description:
        "Rosa Valley has the restaurants and the village feel. Olympic Village, higher up, is the more convenient bedroom. Either way you are done with daily transfers.",
    },
    motorbike: {
      ease: 3,
      operators: ["No dependable winter self-drive rental confirmed for visitors"],
      caveat:
        "Sochi is a big city and bikes exist in season. For January, use taxis and the train. Mountain roads will be icy. Do not plan the week around a rental bike.",
    },
    activities: [
      { name: "Krasnaya Polyana village", category: "mountain", availability: "Next door" },
      { name: "Evening skiing", category: "mountain", availability: "Advertised daily, confirm dates" },
      { name: "Sochi restaurants and nightlife", category: "city", availability: "A planned half-day down the valley" },
      { name: "Olympic Park", category: "city", availability: "Worth one afternoon" },
      { name: "Snowmobile trips", category: "adventure", availability: "Available around the resort" },
      { name: "Spas, pools and gondolas", category: "wellness", availability: "Built into the resort" },
      { name: "Black Sea coast", category: "city", availability: "A walk, not a swim, in January" },
    ],
    activityScore: 5,
    food: {
      scene: "Very good",
      sceneScore: 4,
      dishes: ["Khachapuri and Caucasian food", "Shashlik", "Resort restaurants", "Proper Sochi dinners if you go down"],
      priceLevel: "Resort prices, higher than Almaty",
      nightlife: "The village is lively for a resort. Sochi is the real night out.",
      nightlifeScore: 4,
    },
    cityLife: "Very good once you count Sochi, not just the resort village.",
    cityLifeScore: 4,
    pros: [
      "Most piste and the best beginner infrastructure",
      "Trees for the days the cloud sits down",
      "Evening skiing on real beginner and intermediate runs",
      "Sochi and the Olympic Park fill the off days",
      "Direct Oman Air flight",
    ],
    cons: [
      "Foreign cards do not work. This can wreck an unplanned week",
      "Often the most expensive stay and food",
      "The direct flight is about once a week, so the dates are stiff",
      "Motorbikes are not a realistic January plan",
    ],
    watchOuts: [
      "Sort cash before you need it. Airport ATMs are not a plan.",
      "Download offline maps and a Russian translation pack on the Muscat wifi.",
      "Confirm the evening-skiing dates for the week you actually travel.",
    ],
  },
  {
    slug: "gudauri",
    name: "Gudauri",
    resort: "Gudauri",
    country: "Georgia",
    flag: "🇬🇪",
    tagline: "Wake up, walk out, snowboard.",
    summary:
      "The easiest riding week. Wide slopes above the treeline, ski-in beds in New Gudauri, and not much else. Fog and the mountain road are the trade.",
    bestFor: "Best if the week is mostly about snowboarding",
    badges: ["Ski from the door", "Wide slopes", "Night skiing Fri–Sat"],
    aiRanking: 3,
    aiSummary:
      "Pick Gudauri to ride. Do not pick it for city life, cheap lift tickets, or a motorbike.",
    researchScores: [
      { label: "Beginner snowboarding", score: 9 },
      { label: "Run variety", score: 9 },
      { label: "Stay convenience", score: 10 },
      { label: "Cost and value", score: 7.5 },
      { label: "Motorbike potential", score: 3 },
      { label: "Other activities", score: 6.5 },
      { label: "Overall holiday", score: 8 },
    ],
    distanceFromMuscatKm: 2360,
    travel: {
      flightSummary: "No non-stop. About 6h 30m via Dubai",
      flightDetail:
        "There is no Muscat–Tbilisi non-stop. flydubai via Dubai or Air Arabia via Sharjah can be about 6 hours 30 minutes with a short connection. Longer layovers stretch the day. Georgia stays on the same clock as Muscat.",
      flightHours: 6.5,
      routes: ["flydubai via Dubai", "Air Arabia via Sharjah", "Qatar Airways via Doha"],
      airportToStay: "About 2–2.5 hours up the military highway",
      airportToStayMinutes: 150,
      dailyToLifts: "Walk to the gondola",
      dailyToLiftsMinutes: 5,
      transferSummary:
        "Tbilisi airport to New Gudauri is a booked transfer along the Georgian Military Highway. The Jvari pass can close after heavy snow, so keep the arrival daytime if you can. After that you do not need a car.",
    },
    practical: {
      visa: "Visa-free for up to a year for Omani passports. From 2026, visitors need health and accident insurance of at least 30,000 GEL for every day of the stay, in Georgian or English.",
      currency: "Georgian lari (GEL). Cards work. A little cash is useful in small places.",
      cards: "Foreign Visa and Mastercard are accepted in hotels, rentals and most restaurants.",
      cardsWork: "yes",
      language: "Georgian. Russian is widely understood at the resort. English is decent in New Gudauri hotels and thinner in Old Gudauri.",
      januaryWeather:
        "High, exposed and cold, often around −8°C to −15°C, with wind. Fog and whiteout are common because almost everything is above the trees. Estimate.",
      daylight: "About 9.5 hours in mid-January.",
      timezone: "UTC+4, the same as Muscat.",
      connectivity: "Normal mobile data and WhatsApp. Bolt works in Tbilisi, not as a plan in Gudauri. Book the transfer ahead.",
    },
    skiing: {
      pisteKm: 35,
      pisteLabel: "About 35 km of marked pistes",
      elevation: "Up to about 3,279 m",
      lifts: "Several gondolas and chairlifts. Pirveli is the easy one above New Gudauri",
      beginner: "Excellent for progression. Wide green and blue terrain with room to practice turns.",
      beginnerScore: 5,
      variety: "Excellent open slopes. Less hidden variety than Rosa Khutor.",
      varietyScore: 5,
      snow: "Very good. Altitude helps.",
      snowScore: 5,
      nightSkiing: true,
      nightSkiingDetail:
        "Reported on Friday and Saturday, 20:00–22:00, on the short Pirveli lift above New Gudauri. Lighting on the longer Gudaura run has also been discussed for 2026/27. Check the ticket office that week.",
      terrainNotes:
        "Most of the mountain is above the treeline. In fog there are few trees to tell you which way is downhill. Go down early on those days or stay on a run you already know.",
      views: "Huge Caucasus walls on a clear day. On a cloudy day it can be a white room.",
    },
    prices: {
      lift1: money("~$46", "published", 46, 46, "120 GEL for foreign visitors. The local rate is lower, about 90 GEL, and does not apply to you."),
      lift4: money("~$150", "published", 150, 150, "390 GEL."),
      lift6: money("~$210", "published", 210, 210, "545 GEL."),
      rentalPerDay: money("$23–46", "published", 23, 46, "About 60–120 GEL. Helmets are extra, around 20 GEL."),
      accommodation7: money("$450–650", "estimate", 450, 650, "New Gudauri near the gondola is the expensive, correct choice."),
      foodTransport: money("$100–180", "estimate", 100, 180, "You can walk. The restaurant list is short, so prices are resort prices."),
      total: money("$790–1,165", "estimate", 790, 1165),
      totalMid: 978,
      assumptions: budgetAssumptions,
    },
    stay: {
      area: "New Gudauri, close to the main gondola",
      type: "Apartment or hotel, some ski-in / ski-out",
      distanceToLifts: "Walking distance",
      timeToLifts: "A few minutes",
      easeOfAccess: 5,
      description:
        "Stay in New Gudauri. Restaurants, bars and rental shops are in the same small area. Cheaper beds in Old Gudauri can mean a taxi you do not want at 9am. Check the walk to the lift on a map before you pay.",
    },
    motorbike: {
      ease: 2,
      operators: ["No independent rental confirmed"],
      caveat:
        "You do not need a bike. The resort is walkable. Snowmobiles exist as an activity. A January motorbike for errands is not a real option here.",
    },
    activities: [
      { name: "Snowmobile trips", category: "adventure", availability: "The main paid add-on" },
      { name: "Tandem paragliding", category: "adventure", availability: "Only when the wind allows" },
      { name: "Scenic gondola", category: "mountain", availability: "Any clear day" },
      { name: "Stepantsminda and Gergeti Trinity Church", category: "mountain", availability: "A day trip if the road is open" },
      { name: "Hotel spas, dinners and bars", category: "wellness", availability: "Whatever your hotel has" },
    ],
    activityScore: 3,
    food: {
      scene: "Moderate",
      sceneScore: 3,
      dishes: ["Khachapuri", "Khinkali", "Churchkhela", "Hotel restaurants"],
      priceLevel: "Resort moderate",
      nightlife: "A few hotel bars. Not a night out.",
      nightlifeScore: 2,
    },
    cityLife: "Limited. Tbilisi is a 2-hour drive back down the pass.",
    cityLifeScore: 2,
    pros: [
      "The least logistics once you have arrived",
      "Wide slopes that suit a progressing snowboarder",
      "Same time zone as Muscat",
      "Friday and Saturday evening laps on an easy slope",
      "Kazbegi is a genuine day trip when the road is open",
    ],
    cons: [
      "Fog and whiteout, with almost no trees",
      "The pass can close",
      "Foreign lift tickets are no longer a bargain",
      "Quiet evenings and a short restaurant list",
      "No realistic motorbike",
    ],
    watchOuts: [
      "Buy travel insurance that meets the 30,000 GEL rule before you fly.",
      "Do not book Old Gudauri on price alone.",
      "If the forecast is a whiteout, decide the riding day in the morning rather than pushing up.",
    ],
  },
  {
    slug: "shahdag",
    name: "Shahdag",
    resort: "Shahdag Mountain Resort",
    country: "Azerbaijan",
    flag: "🇦🇿",
    tagline: "A self-contained resort with the cheapest passes.",
    summary:
      "Stay inside the resort, ride a compact mountain, and fill the off days with snowmobiles, quads and the hotel spa. The village is quiet, and Baku is a three-hour drive.",
    bestFor: "Cheapest lift tickets and an easy resort bubble",
    badges: ["Cheapest passes", "Ski from the door", "Resort activities"],
    aiRanking: 4,
    aiSummary:
      "A comfortable contained week, and the published passes are the bargain. It is the least compelling if you want a varied holiday.",
    researchScores: [
      { label: "Beginner snowboarding", score: 8.5 },
      { label: "Run variety", score: 8 },
      { label: "Stay convenience", score: 10 },
      { label: "Cost and value", score: 9 },
      { label: "Motorbike potential", score: 5 },
      { label: "Other activities", score: 8 },
      { label: "Overall holiday", score: 7.5 },
    ],
    distanceFromMuscatKm: 2040,
    travel: {
      flightSummary: "About 3h 20m non-stop when it is scheduled",
      flightDetail:
        "SalamAir has flown Muscat–Baku non-stop in about 3 hours 20 minutes, roughly twice a week in late 2026. One schedule source shows that non-stop starting again in June 2027, so confirm it is actually on sale for January. If it is not, connect via Dubai or Doha and plan on 6–9 hours. Baku is on the same clock as Muscat.",
      flightHours: 7,
      routes: [
        "SalamAir non-stop, confirm it runs in January",
        "Otherwise one stop via Dubai or Doha",
      ],
      airportToStay: "About 3 hours, longer if the mountain road is slow",
      airportToStayMinutes: 180,
      dailyToLifts: "Walk from the resort hotels",
      dailyToLiftsMinutes: 5,
      transferSummary:
        "Heydar Aliyev Airport is already on the north side of Baku. A pre-booked car is about three hours, most of it highway, then 30 km of mountain road that can ice over or close for a few hours after a storm. There is no useful bus to the hotels.",
    },
    practical: {
      visa: "Visa-free for Omani ordinary passports from 15 February 2026 until 15 February 2027, up to 30 days a visit and three visits. A mid-January 2027 trip sits inside that window. It ends on 15 February 2027.",
      currency: "Azerbaijani manat (AZN). Cards are normal at the resort.",
      cards: "Foreign Visa and Mastercard generally work in the hotels and resort outlets. Carry some manat for the road.",
      cardsWork: "yes",
      language: "Azerbaijani, with Russian widely spoken at the resort. English is okay in the hotels.",
      januaryWeather:
        "The resort village is roughly −6°C to 2°C, colder on the upper lifts. January snow is usually reliable. Storms are a road problem more than a snow problem. Estimate.",
      daylight: "About 9.5 to 10 hours in mid-January.",
      timezone: "UTC+4, the same as Muscat.",
      connectivity: "Normal phones and WhatsApp. Book the Baku transfer in advance. Bolt is for the city, not the mountain.",
    },
    skiing: {
      pisteKm: 30,
      pisteLabel: "About 30 km",
      elevation: "Roughly 1,400–2,500 m",
      lifts: "Gondolas, chairs and beginner carpets. The live board lists a full set of lifts",
      beginner: "Good. Beginner zones and a compact area that is easy to learn, with less room to explore later.",
      beginnerScore: 4,
      variety: "Good, and clearly smaller than Rosa Khutor or Gudauri.",
      varietyScore: 4,
      snow: "Good to very good in January.",
      snowScore: 4,
      nightSkiing: false,
      nightSkiingDetail:
        "No. On 29 November 2026 the resort live page listed lifts, slopes and activities from 09:00 to 17:00.",
      terrainNotes:
        "A contained resort holiday. You will know the runs by day three. That is either relaxing or the reason to pick somewhere else.",
      views: "Caucasus ridges and, on the right day, a sea of cloud below the lifts.",
    },
    prices: {
      lift1: money("~$26", "published", 26, 26, "45 AZN."),
      lift4: money("~$74", "published", 74, 74, "126 AZN."),
      lift6: money("~$91", "published", 91, 91, "155 AZN. A seven-day pass is 170 AZN, the clearest bargain of the four."),
      rentalPerDay: money("$20–35", "estimate", 20, 35, "Resort rental exists. The day rate was not in the same published list as the passes."),
      accommodation7: money("$250–500", "estimate", 250, 500, "Book a hotel that is actually inside the resort."),
      foodTransport: money("$100–180", "estimate", 100, 180, "You will eat at the resort. There is no city food scene upstairs."),
      total: money("$504–894", "estimate", 504, 894),
      totalMid: 699,
      assumptions: budgetAssumptions,
    },
    stay: {
      area: "Inside Shahdag, not in Baku or Qusar",
      type: "Resort hotel connected to the ski area",
      distanceToLifts: "On site",
      timeToLifts: "A short walk",
      easeOfAccess: 5,
      description:
        "Several hotels sit on the snow. Lifts, rental and dinner are close. Commuting from Baku would burn the best hours of the day and depends on a road that sometimes closes.",
    },
    motorbike: {
      ease: 3,
      operators: [
        "Shahdag Hotels — guided motorcycle tours",
        "Quad, buggy and snowmobile trips are the realistic January version",
      ],
      caveat:
        "This is an organized activity, not a bike you use to get bread. Independent winter rental for visitors was not confirmed.",
    },
    activities: [
      { name: "Snowmobiles", category: "adventure", availability: "At the resort" },
      { name: "Quad and buggy tours", category: "adventure", availability: "At the resort" },
      { name: "Mountain coaster and zipline", category: "adventure", availability: "At the resort" },
      { name: "Snow tubing and ice skating", category: "mountain", availability: "At the resort" },
      { name: "Horseback riding", category: "adventure", availability: "Weather dependent" },
      { name: "Hotel spa and pool", category: "wellness", availability: "The easy afternoon" },
      { name: "Guided motorcycle tour", category: "adventure", availability: "Ask the hotel, do not assume a free day" },
    ],
    activityScore: 4,
    food: {
      scene: "Moderate",
      sceneScore: 3,
      dishes: ["Plov", "Dolma", "Qutab", "Kebabs", "Hotel restaurants"],
      priceLevel: "Resort moderate",
      nightlife: "Limited. The resort is the whole evening.",
      nightlifeScore: 2,
    },
    cityLife: "Limited. Baku is a great city and a bad commute.",
    cityLifeScore: 2,
    pros: [
      "The published lift passes are the cheapest by a long way",
      "You stay on the snow",
      "More organized activities than Gudauri",
      "Cards work, and the clock matches Muscat",
      "A short flight if the January non-stop is actually on sale",
    ],
    cons: [
      "Smaller mountain, so four days can feel repetitive",
      "No night skiing",
      "Quiet nights",
      "The long transfer, and a last 30 km that can close",
      "A motorbike here means a guided tour, not transport",
    ],
    watchOuts: [
      "Confirm the Muscat–Baku non-stop for your exact January dates before you call this the easy flight.",
      "The visa-free window currently ends on 15 February 2027.",
      "Do not stay in Baku and drive up each morning.",
    ],
  },
];

export function getDestination(slug: string): Destination | undefined {
  return destinations.find((item) => item.slug === slug);
}

export function galleryFor(slug: string) {
  return galleries[slug] ?? [];
}
