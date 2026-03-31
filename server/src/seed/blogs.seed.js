const connectDb = require("../config/db");
const Blog = require("../models/Blog");

const BLOG_POSTS = [
  {
    title: "How to Keep Houseplants Healthy During Seasonal Changes",
    slug: "seasonal-houseplant-care-guide",
    excerpt: "A practical guide to watering, light, and humidity adjustments as weather changes.",
    content:
      "Season changes are the biggest stress test for indoor plants. The same routine that worked in summer can harm roots in colder months. Start by reducing watering frequency as growth slows, and always check soil moisture before adding water.\n\nMove light-loving plants closer to bright windows in autumn and winter, but avoid cold drafts from open panes. If your room gets darker, use a grow light for a few hours each evening to maintain stable growth.\n\nHumidity often drops when indoor heating starts. Group plants together, use a pebble tray, or run a humidifier near tropical varieties. Finally, pause heavy fertilizing until active growth returns. Small seasonal adjustments keep plants resilient and prevent long-term decline.",
    coverImage: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1400&q=80",
    tags: ["plant-care", "indoor-plants", "seasonal"],
    category: "Plant Care",
    author: "GreenMind Team",
    status: "published",
    publishedAt: new Date("2026-03-20T10:00:00.000Z"),
  },
  {
    title: "Beginner-Friendly Plants That Thrive With Minimal Effort",
    slug: "best-low-maintenance-plants-for-beginners",
    excerpt: "Six reliable plants for new plant parents who want a calm, low-maintenance setup.",
    content:
      "If you are new to plant care, start with varieties that tolerate imperfect routines. Snake plant, pothos, ZZ plant, and cast iron plant are excellent options that handle missed watering better than fragile species.\n\nPlace each plant according to available light, not just aesthetics. Most beginner plants prefer bright, indirect light, but many still adapt to medium-light rooms. Make one change at a time and observe leaf color, firmness, and growth rate for two weeks before adjusting again.\n\nUse drainage pots, avoid overwatering, and rotate plants monthly for balanced growth. With these habits, beginner plants quickly become long-term confidence builders.",
    coverImage: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=1400&q=80",
    tags: ["beginner", "low-maintenance", "indoor"],
    category: "Beginner Tips",
    author: "GreenMind Team",
    status: "published",
    publishedAt: new Date("2026-03-15T10:00:00.000Z"),
  },
  {
    title: "How to Build a Small Balcony Jungle in One Weekend",
    slug: "small-balcony-jungle-weekend-setup",
    excerpt: "Turn a compact balcony into a layered green corner with smart layout decisions.",
    content:
      "A successful balcony setup starts with sunlight mapping. Spend one day observing where direct sun falls and for how long. Place sun lovers in the brightest zone and shade-tolerant plants near walls or railing shadows.\n\nCreate vertical layers with plant stands, wall hooks, and railing planters. This increases usable space and gives every pot better airflow. Choose lightweight containers and secure tall plants against wind exposure.\n\nFinish with one watering routine for all balcony plants: deep watering in the morning and a quick evening check in hot weather. A simple structure keeps maintenance easy and your balcony consistently lush.",
    coverImage: "https://images.unsplash.com/photo-1463320898484-cdee8141c787?auto=format&fit=crop&w=1400&q=80",
    tags: ["balcony", "urban-garden", "decor"],
    category: "Home Styling",
    author: "GreenMind Team",
    status: "published",
    publishedAt: new Date("2026-03-10T10:00:00.000Z"),
  },
  {
    title: "Repotting 101: When and How to Repot Without Stress",
    slug: "repotting-guide-without-plant-stress",
    excerpt: "Learn clear repotting signals, soil mix choices, and safe aftercare steps.",
    content:
      "Repotting is necessary when roots circle the pot, soil compacts, or water runs straight through too quickly. The best time is usually active growth season, when plants recover faster.\n\nSelect a new pot only 2 to 4 cm wider than the current one. Oversized pots stay wet too long and increase root-rot risk. Use a fresh, airy mix suitable for the plant type, and gently loosen rootbound sections before planting.\n\nAfter repotting, water thoroughly once and keep the plant in stable, indirect light for several days. Avoid fertilizer for two to three weeks while roots re-establish. Calm aftercare is more important than aggressive feeding.",
    coverImage: "https://images.unsplash.com/photo-1459156212016-c812468e2115?auto=format&fit=crop&w=1400&q=80",
    tags: ["repotting", "soil", "plant-health"],
    category: "Plant Care",
    author: "GreenMind Team",
    status: "published",
    publishedAt: new Date("2026-03-05T10:00:00.000Z"),
  },
  {
    title: "Pet-Safe Plant Picks for Homes With Cats and Dogs",
    slug: "pet-safe-indoor-plants-guide",
    excerpt: "A curated list of safer plant options and placement tips for pet households.",
    content:
      "Pet-safe planting starts with species selection and smart placement. Consider options like calathea, peperomia, prayer plant, and parlor palm when pets can access lower shelves.\n\nEven safer plants should be placed thoughtfully. Use elevated stands, secure hanging baskets, and avoid loose soil where pets like to dig. Clean fallen leaves quickly to reduce curiosity chewing.\n\nIf you suspect ingestion, contact a veterinarian immediately and keep a list of plant names at home. A little planning lets you enjoy a green interior without compromising pet safety.",
    coverImage: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1400&q=80",
    tags: ["pet-safe", "indoor-plants", "home"],
    category: "Lifestyle",
    author: "GreenMind Team",
    status: "published",
    publishedAt: new Date("2026-03-01T10:00:00.000Z"),
  },
  {
    title: "Simple Weekly Plant Care Routine in Under 20 Minutes",
    slug: "weekly-plant-care-routine-under-20-minutes",
    excerpt: "A repeatable, efficient routine for watering checks, pruning, and leaf care.",
    content:
      "Consistency beats complexity in plant care. Set one weekly session to inspect leaves, check soil moisture, and remove damaged growth. This prevents small issues from becoming major problems.\n\nUse a moisture-first approach: check each pot before watering instead of following a fixed calendar. Wipe dusty leaves with a soft cloth so plants absorb light efficiently, and rotate pots slightly for even growth.\n\nFinish by scanning for pests on leaf undersides and stems. Early detection means simple treatment and healthier plants over time. A 20-minute routine is enough for most home collections.",
    coverImage: "https://images.unsplash.com/photo-1463154545680-d59320fd685d?auto=format&fit=crop&w=1400&q=80",
    tags: ["routine", "plant-care", "productivity"],
    category: "Care Routine",
    author: "GreenMind Team",
    status: "published",
    publishedAt: new Date("2026-02-25T10:00:00.000Z"),
  },
];

const blogsSeed = async (BlogModel = Blog) => {
  await BlogModel.deleteMany({});
  return BlogModel.insertMany(BLOG_POSTS);
};

module.exports = blogsSeed;

if (require.main === module) {
  (async () => {
    await connectDb();
    const inserted = await blogsSeed(Blog);
    console.log(`Seeded blogs: ${inserted.length}`);
    process.exit(0);
  })().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
