import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const COMMUNITIES = [
  {
    slug: "work-and-travel",
    name: "Work and Travel",
    description: "Summer work & travel programs in the US, visa tips, employer reviews, and stories from J-1 participants.",
    rules: "1. Be civil.\n2. No sponsor/employer spam.\n3. Share honest experiences.\n4. Use country flair when possible.",
    memberCount: 48231,
  },
  {
    slug: "erasmus",
    name: "Erasmus",
    description: "Everything about Erasmus+ exchanges across Europe. Universities, host cities, housing, grants, and parties.",
    rules: "1. Be helpful to incoming students.\n2. No housing scams.\n3. Keep it civil across nationalities.",
    memberCount: 62104,
  },
  {
    slug: "work-holiday",
    name: "Work & Holiday",
    description: "Working holiday visas (Australia, New Zealand, Canada, Japan, and beyond). Farm work, hostels, road trips.",
    rules: "1. No recruiter spam.\n2. Share real pay rates.\n3. Warn about dodgy employers.",
    memberCount: 35017,
  },
  {
    slug: "digital-nomads",
    name: "Digital Nomads",
    description: "Remote work from anywhere. Coworking spaces, wifi quality, tax/visa questions, and long-term destinations.",
    rules: "1. No 'become a nomad' courses.\n2. Real experiences only.\n3. Tax posts require country context.",
    memberCount: 89432,
  },
  {
    slug: "hidden-gems",
    name: "Hidden Gems",
    description: "Underrated places, off-the-beaten-path towns, and spots the guidebooks forgot.",
    rules: "1. No over-touristed destinations.\n2. Include how to get there.\n3. Photos encouraged.",
    memberCount: 21050,
  },
  {
    slug: "visa-advice",
    name: "Visa Advice",
    description: "Questions and answers about tourist, student, work, and residency visas worldwide. Not legal advice.",
    rules: "1. Include your passport country.\n2. Include the destination country.\n3. No consular impersonation.",
    memberCount: 44200,
  },
  {
    slug: "budget-travel",
    name: "Budget Travel",
    description: "Traveling on little money. Hostels, street food, overnight buses, and real monthly budgets.",
    rules: "1. Show your actual spend.\n2. No luxury humblebrags.\n3. Currency always specified.",
    memberCount: 51890,
  },
];

const USERS = [
  { username: "wanderlust_ayse", email: "ayse@example.com", bio: "Istanbul → Berlin → Lisbon. Backend dev who codes from cafés.", home: "TUR", visited: [["TUR","Turkey"],["DEU","Germany"],["PRT","Portugal"],["ESP","Spain"],["NLD","Netherlands"],["FRA","France"],["GRC","Greece"],["ITA","Italy"],["AUT","Austria"],["CZE","Czechia"],["HUN","Hungary"],["POL","Poland"],["GBR","United Kingdom"]], cities: 28 },
  { username: "mikevannguyen", email: "mike@example.com", bio: "Van lifer. Currently somewhere in Patagonia.", home: "USA", visited: [["USA","United States"],["CAN","Canada"],["MEX","Mexico"],["GTM","Guatemala"],["BLZ","Belize"],["CRI","Costa Rica"],["PAN","Panama"],["COL","Colombia"],["ECU","Ecuador"],["PER","Peru"],["BOL","Bolivia"],["CHL","Chile"],["ARG","Argentina"]], cities: 41 },
  { username: "erasmus_lena", email: "lena@example.com", bio: "Erasmus in Bologna 2024. German lit student, cappuccino enthusiast.", home: "DEU", visited: [["DEU","Germany"],["ITA","Italy"],["ESP","Spain"],["PRT","Portugal"],["FRA","France"],["CHE","Switzerland"],["AUT","Austria"],["SVN","Slovenia"],["HRV","Croatia"],["BEL","Belgium"]], cities: 19 },
  { username: "j1_summer_burak", email: "burak@example.com", bio: "Did J-1 Work & Travel in Virginia Beach, twice. AMA.", home: "TUR", visited: [["TUR","Turkey"],["USA","United States"],["CAN","Canada"],["GBR","United Kingdom"],["FRA","France"],["DEU","Germany"]], cities: 14 },
  { username: "outback_amelia", email: "amelia@example.com", bio: "WHV on a tomato farm near Bundaberg. Saved $12k in 3 months.", home: "GBR", visited: [["GBR","United Kingdom"],["AUS","Australia"],["NZL","New Zealand"],["IDN","Indonesia"],["THA","Thailand"],["VNM","Vietnam"],["SGP","Singapore"],["MYS","Malaysia"],["JPN","Japan"],["KOR","South Korea"]], cities: 23 },
  { username: "nomad_rafa", email: "rafa@example.com", bio: "Backend dev. Chiang Mai → Tbilisi → Medellín rotation.", home: "BRA", visited: [["BRA","Brazil"],["ARG","Argentina"],["URY","Uruguay"],["COL","Colombia"],["MEX","Mexico"],["THA","Thailand"],["VNM","Vietnam"],["GEO","Georgia"],["TUR","Turkey"],["PRT","Portugal"],["ESP","Spain"]], cities: 25 },
  { username: "hostel_hopper", email: "hop@example.com", bio: "Slept in 112 hostels. Will never pay for shampoo again.", home: "IRL", visited: [["IRL","Ireland"],["GBR","United Kingdom"],["FRA","France"],["ESP","Spain"],["PRT","Portugal"],["MAR","Morocco"],["ITA","Italy"],["GRC","Greece"],["TUR","Turkey"],["EGY","Egypt"],["ZAF","South Africa"]], cities: 37 },
  { username: "visa_nerd", email: "visa@example.com", bio: "Read 400 consulate websites so you don't have to.", home: "IND", visited: [["IND","India"],["ARE","United Arab Emirates"],["THA","Thailand"],["SGP","Singapore"],["GBR","United Kingdom"],["DEU","Germany"]], cities: 11 },
  { username: "budget_bilge", email: "bilge@example.com", bio: "Traveled SEA for 4 months on $1,800 total. No, I'm not lying.", home: "TUR", visited: [["TUR","Turkey"],["THA","Thailand"],["LAO","Laos"],["KHM","Cambodia"],["VNM","Vietnam"],["MYS","Malaysia"],["IDN","Indonesia"],["PHL","Philippines"]], cities: 22 },
  { username: "kiwi_ben", email: "ben@example.com", bio: "Kiwi abroad. Ski instructor in winter, diving instructor in summer.", home: "NZL", visited: [["NZL","New Zealand"],["AUS","Australia"],["JPN","Japan"],["CAN","Canada"],["FRA","France"],["CHE","Switzerland"],["AUT","Austria"],["ITA","Italy"],["USA","United States"]], cities: 17 },
];

type PostSeed = {
  author: string; community: string; title: string; body: string; country?: string; city?: string; votes: number; comments: { author: string; body: string; votes: number }[];
};

const POSTS: PostSeed[] = [
  {
    author: "j1_summer_burak",
    community: "work-and-travel",
    country: "USA",
    city: "Virginia Beach",
    title: "J-1 Summer 2026 in Virginia Beach — full budget breakdown",
    body: "Did the J-1 program for the second time this summer. Worked at a pizza place on the boardwalk, 48 hrs/week + 2 side jobs. Total flight: $1,200. SEVIS + DS-2019: $220. Housing (shared, 4 people in a room): $600/month for 3 months. Food mostly from work. Saved roughly $6,400 net after my 2-week road trip to NYC, DC, Niagara Falls. AMA.",
    votes: 342,
    comments: [
      { author: "wanderlust_ayse", body: "Which sponsor did you go with? I used CIEE in 2023 and had mixed feelings.", votes: 24 },
      { author: "visa_nerd", body: "Note: the $220 is SEVIS ($35) + DS-160 interview ($185). Worth splitting for people searching.", votes: 41 },
      { author: "budget_bilge", body: "4 people in a room is wild. Was it really worth saving ~$200/month for that?", votes: 12 },
      { author: "j1_summer_burak", body: "Honestly yes, because we were never home. Came home to sleep, that's it.", votes: 30 },
    ],
  },
  {
    author: "erasmus_lena",
    community: "erasmus",
    country: "ITA",
    city: "Bologna",
    title: "Bologna Erasmus housing is a war zone — here's how I actually found a room",
    body: "Spent 3 weeks in an Airbnb before I found a place. What worked: the 'Cerco Casa Bologna' Facebook groups (NOT the Erasmus-named ones, those are scam-heavy), going to agencies in person around Via Zamboni, and asking in university cafés. What did NOT work: Uniplaces, Spotahome (overpriced, fake listings). Paid €450/month for a single room 10 min from the center.",
    votes: 418,
    comments: [
      { author: "hostel_hopper", body: "Confirming Uniplaces was awful when I did Erasmus in Porto too.", votes: 33 },
      { author: "nomad_rafa", body: "€450 single in Bologna center is a steal now, congrats.", votes: 19 },
      { author: "erasmus_lena", body: "Honestly got lucky — landlord's son went to my high school in Munich, small world.", votes: 45 },
    ],
  },
  {
    author: "outback_amelia",
    community: "work-holiday",
    country: "AUS",
    city: "Bundaberg",
    title: "WARNING: avoid the ‘XYZ Farms’ hostel near Bundaberg (details inside)",
    body: "Spent 6 weeks there for my 88 days. They charge $180/week for a shared room AND take your first week's pay as a 'bond'. Work was sporadic — some weeks 10 hours. Several people in my hostel have been there 4+ months and still don't have their 88 days signed off. Go with a farm that hires directly instead. Happy to DM specific alternatives.",
    votes: 1240,
    comments: [
      { author: "kiwi_ben", body: "This exact story plays out every season mate. Fair Work Ombudsman should know about it.", votes: 87 },
      { author: "visa_nerd", body: "For folks reading: the 88-day requirement was replaced by 'specified work' rules — check the Home Affairs website directly, not hostels.", votes: 112 },
      { author: "mikevannguyen", body: "This is why I'd never do WHV for the visa bonus. Just travel on a regular one.", votes: 24 },
      { author: "outback_amelia", body: "For most people the extra year is worth it though. Just pick the farm carefully.", votes: 58 },
    ],
  },
  {
    author: "nomad_rafa",
    community: "digital-nomads",
    country: "GEO",
    city: "Tbilisi",
    title: "Tbilisi after 4 months: the honest digital nomad review",
    body: "Coming from Chiang Mai. Pros: 1-year visa-free for most passports, fast wifi in most cafés (Coffeesta, Stamba), rent $500-700 for a nice 1BR in Vera/Vake, food is unreal, wine is cheap. Cons: winters are bleak, air quality in winter is rough, banking as a foreigner got stricter in 2025 — TBC still opens accounts but Bank of Georgia is nearly impossible now. I'd come back, but in late spring.",
    votes: 687,
    comments: [
      { author: "wanderlust_ayse", body: "How is the coworking scene? I heard Terminal shut down.", votes: 41 },
      { author: "nomad_rafa", body: "Terminal merged with another brand. Impact Hub and Fabrika are the two I'd recommend.", votes: 22 },
      { author: "hostel_hopper", body: "Is the khinkali really as good as everyone says?", votes: 8 },
      { author: "nomad_rafa", body: "Better. Go to Zakhar Zakharich.", votes: 30 },
    ],
  },
  {
    author: "hostel_hopper",
    community: "hidden-gems",
    country: "ALB",
    city: "Theth",
    title: "Theth, Albania — skip Kotor, go here instead",
    body: "Took a furgon from Shkodër (3 hrs, mountainous, not for the faint of heart). Village of ~200 people, a stone church, a blood feud tower, waterfalls, and the start of the Valbona trek. Stayed at a family guesthouse for €25/night including dinner. No ATM, bring cash. Better than anything I saw on the Montenegro coast and about 1/4 the price.",
    votes: 521,
    comments: [
      { author: "budget_bilge", body: "Saving this. Balkans next summer.", votes: 14 },
      { author: "erasmus_lena", body: "Did you do the Theth-Valbona hike? How hard was it really?", votes: 9 },
      { author: "hostel_hopper", body: "Hard but not technical. 7 hrs, bring 2L of water, start at 6am to avoid the sun.", votes: 27 },
    ],
  },
  {
    author: "visa_nerd",
    community: "visa-advice",
    title: "Schengen visa from India in 2026 — updated reality check",
    body: "Indian passport holder, applied 3 times in the last 18 months. Shortest wait was 11 days (Switzerland via VFS Mumbai). Longest was 6 weeks (France, Delhi). What actually matters: bank statements showing consistent balance for 6+ months, an ITR for last 2 years, and a detailed day-by-day itinerary. What doesn't matter: a fancy cover letter. Don't pay agents.",
    votes: 892,
    comments: [
      { author: "nomad_rafa", body: "Can confirm similar pattern from Brazil — balance history is everything.", votes: 44 },
      { author: "j1_summer_burak", body: "Turkey got visa-free to Schengen via the old green passport but they killed that. Now it's VFS hell.", votes: 18 },
      { author: "visa_nerd", body: "For anyone reading: the ETIAS is NOT a visa, it's a travel authorization for visa-exempt passports. Different thing entirely.", votes: 73 },
    ],
  },
  {
    author: "budget_bilge",
    community: "budget-travel",
    country: "VNM",
    city: "Hanoi",
    title: "Southeast Asia 4 months, $1,780 total — itemized spreadsheet",
    body: "Thailand → Laos → Vietnam → Cambodia → Malaysia → Indonesia. Accommodation: $620 (mostly hostel dorms, 3 nights Couchsurfing). Food: $480 (street food 90% of the time). Transport: $410 (sleeper buses, slow boats, local trains, zero flights within region). Activities: $180 (Angkor, diving in Koh Tao with hostel discount). Visas + SIMs: $90. The rest: beer. Yes, really.",
    votes: 1430,
    comments: [
      { author: "outback_amelia", body: "Koh Tao diving for how much? I paid $320 for my Open Water.", votes: 28 },
      { author: "budget_bilge", body: "$240, stayed at a hostel that owned the dive shop and got free accommodation during the course.", votes: 66 },
      { author: "mikevannguyen", body: "Respect. My 4 months in Central America cost 3x this.", votes: 41 },
      { author: "hostel_hopper", body: "Couchsurfing is basically dead in Europe but apparently still alive in SEA — good to know.", votes: 22 },
    ],
  },
  {
    author: "wanderlust_ayse",
    community: "digital-nomads",
    country: "PRT",
    city: "Lisbon",
    title: "Lisbon is over. Hear me out.",
    body: "Lived here for 14 months on the D7. Rent doubled since 2022. Every café is full of people on Zoom calls. The NHR tax regime is basically gone for new applicants. Locals openly resent nomads (fair). It's still beautiful but the value is shot. I'm moving to Porto or considering Valencia. Anyone doing the same?",
    votes: 2108,
    comments: [
      { author: "erasmus_lena", body: "Valencia is about to be the next Lisbon. You have maybe 18 months.", votes: 184 },
      { author: "nomad_rafa", body: "Porto is 80% of Lisbon at 60% of the cost. Go.", votes: 212 },
      { author: "j1_summer_burak", body: "Every city goes through this cycle. Berlin in 2012, Lisbon in 2020, next is probably Tirana or Tbilisi.", votes: 96 },
      { author: "wanderlust_ayse", body: "Tirana is on my list for 2026 actually. Anyone been recently?", votes: 37 },
      { author: "hostel_hopper", body: "Went in September. Loved it. Still cheap, great food, improving fast.", votes: 45 },
    ],
  },
  {
    author: "kiwi_ben",
    community: "work-holiday",
    country: "JPN",
    city: "Niseko",
    title: "Working a season in Niseko as a ski instructor — what they don't tell you",
    body: "Spent last winter teaching at a Niseko resort. Pay: ~¥1,900/hour which sounds fine until you realize housing is ¥70k/month for a bunk. The powder is real, the après is real, but so is the 6-day week. Tipping culture is basically zero so your pay IS your pay. Loved it, would do again, but go in with eyes open.",
    votes: 388,
    comments: [
      { author: "outback_amelia", body: "Friends did this and said the Aussie influence is wild. Is it still mostly AU guests?", votes: 19 },
      { author: "kiwi_ben", body: "Yeah 60-70% AU, some SG/HK, very few locals.", votes: 15 },
      { author: "budget_bilge", body: "How does that compare to a Japanese resort that's NOT Niseko? Always wondered.", votes: 11 },
      { author: "kiwi_ben", body: "Hakuba pays less but feels more Japanese. Myoko is underrated too.", votes: 23 },
    ],
  },
  {
    author: "mikevannguyen",
    community: "hidden-gems",
    country: "BOL",
    city: "Sajama",
    title: "Sajama National Park, Bolivia — I had an entire volcano to myself",
    body: "Drove up from Sabaya on roads that barely exist. Saw one other vehicle in three days. Hot springs at 4,200m under a 6,500m volcano, vicuñas everywhere, stayed in a community guesthouse for 80 bolivianos (~$11) with breakfast. No wifi, no signal, perfect.",
    votes: 612,
    comments: [
      { author: "nomad_rafa", body: "Brazil-Bolivia border crossing at Corumbá is still as chaotic as I remember?", votes: 12 },
      { author: "mikevannguyen", body: "Went via Chile side this time. Chungará-Tambo Quemado was fast, 45 min.", votes: 18 },
      { author: "hostel_hopper", body: "Adding to the 2027 list. Thanks.", votes: 7 },
    ],
  },
  {
    author: "j1_summer_burak",
    community: "visa-advice",
    title: "US B1/B2 from Turkey in 2026 — wait time is 14 months in Istanbul, alternatives inside",
    body: "Istanbul consulate is booked solid. Options that actually work: (1) Ankara is ~9 months, (2) apply from a third country you have a visa for — I got an appointment in Belgrade at 3 weeks, (3) if you already have a Schengen + past US visa, interview waiver is still a thing and was 4 weeks for me. Don't pay agents claiming faster slots, it's nonsense.",
    votes: 476,
    comments: [
      { author: "wanderlust_ayse", body: "Can confirm Belgrade worked for me in 2024 too.", votes: 28 },
      { author: "visa_nerd", body: "Tirana is the other open secret. Just make sure you can legally enter that third country first.", votes: 34 },
    ],
  },
  {
    author: "erasmus_lena",
    community: "erasmus",
    country: "ESP",
    city: "Granada",
    title: "Granada vs Seville vs Valencia for Erasmus — my honest take after visiting friends in all three",
    body: "Granada: cheapest, most student-y, tapas free with every drink, winters are colder than you'd think. Seville: hottest (genuinely 44°C in July), best nightlife, expensive-ish. Valencia: best food, beach, growing nomad scene, less of a 'classic' Erasmus vibe. If you want to party and save money, Granada. If you want beach + food, Valencia. Seville is for people who love flamenco and suffering in summer.",
    votes: 725,
    comments: [
      { author: "hostel_hopper", body: "The free tapas in Granada alone is a reason to go.", votes: 44 },
      { author: "budget_bilge", body: "Valencia is severely underrated. Paella birthplace tax should not deter anyone.", votes: 29 },
      { author: "wanderlust_ayse", body: "Did my Erasmus in Valencia, agree with everything here.", votes: 18 },
    ],
  },
];

async function main() {
  console.log("🌱 Seeding database...");

  // Wipe everything in FK-safe order
  await prisma.commentVote.deleteMany();
  await prisma.vote.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.community.deleteMany();
  await prisma.visitedCountry.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();

  // Communities
  const communityMap = new Map<string, string>();
  for (const c of COMMUNITIES) {
    const created = await prisma.community.create({ data: c });
    communityMap.set(c.slug, created.id);
  }

  // Users
  const userMap = new Map<string, string>();
  const passwordHash = await bcrypt.hash("password123", 10);
  for (const u of USERS) {
    const user = await prisma.user.create({
      data: {
        username: u.username,
        email: u.email,
        passwordHash,
        profile: {
          create: {
            bio: u.bio,
            homeCountry: u.home,
            citiesCount: u.cities,
          },
        },
        visitedCountries: {
          create: u.visited.map(([code, name]) => ({ countryCode: code, countryName: name })),
        },
      },
    });
    userMap.set(u.username, user.id);
  }

  // Posts + comments + votes
  for (const p of POSTS) {
    const authorId = userMap.get(p.author)!;
    const communityId = communityMap.get(p.community)!;
    const post = await prisma.post.create({
      data: {
        title: p.title,
        body: p.body,
        authorId,
        communityId,
        country: p.country,
        city: p.city,
      },
    });

    // Create fake votes to reach target score (distribute among existing users)
    const voters = Array.from(userMap.values()).filter((id) => id !== authorId);
    const upvotes = Math.min(Math.floor(p.votes / 10) + 3, voters.length);
    for (let i = 0; i < upvotes; i++) {
      await prisma.vote.create({ data: { userId: voters[i], postId: post.id, value: 1 } });
    }

    // Comments with votes
    for (const c of p.comments) {
      const cAuthorId = userMap.get(c.author)!;
      const comment = await prisma.comment.create({
        data: { body: c.body, authorId: cAuthorId, postId: post.id },
      });
      const cVoters = Array.from(userMap.values()).filter((id) => id !== cAuthorId);
      const cUp = Math.min(Math.floor(c.votes / 8) + 1, cVoters.length);
      for (let i = 0; i < cUp; i++) {
        await prisma.commentVote.create({
          data: { userId: cVoters[i], commentId: comment.id, value: 1 },
        });
      }
    }
  }

  console.log(`✅ Seeded ${USERS.length} users, ${COMMUNITIES.length} communities, ${POSTS.length} posts.`);
  console.log(`ℹ️  Default password for all seeded users: password123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
