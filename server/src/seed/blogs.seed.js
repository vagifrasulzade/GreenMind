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
  {
    title: "Why Leaves Turn Yellow and How to Fix It Quickly",
    slug: "why-leaves-turn-yellow-quick-fixes",
    excerpt: "Identify the top causes of yellow leaves and apply targeted fixes in the same week.",
    content:
      "Yellow leaves are usually a symptom, not the problem itself. The most common triggers are overwatering, poor drainage, sudden light changes, and nutrient imbalance. Start by checking soil moisture and root condition before making any drastic adjustment.\n\nIf soil is consistently wet, reduce watering intervals and improve drainage. If the plant sits in deep shade, move it gradually to brighter indirect light over several days. Remove fully yellow leaves so the plant can redirect energy to healthy growth.\n\nTrack one variable at a time for 7 to 10 days. Fast, controlled changes make troubleshooting easier and prevent additional stress for the plant.",
    coverImage: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1400&q=80",
    tags: ["troubleshooting", "yellow-leaves", "plant-care"],
    category: "Plant Care",
    author: "GreenMind Team",
    status: "published",
    publishedAt: new Date("2026-02-20T10:00:00.000Z"),
  },
  {
    title: "The Right Potting Mix for Every Indoor Plant Type",
    slug: "right-potting-mix-for-indoor-plants",
    excerpt: "Match soil texture to plant type for healthier roots and stronger long-term growth.",
    content:
      "Different plants need different root environments. Tropical foliage plants usually prefer airy moisture-retentive mixes, while succulents and cacti need faster-draining gritty blends that dry between waterings.\n\nA practical base for many indoor plants is potting soil plus perlite plus bark. For moisture-loving plants, increase organic material slightly. For arid plants, increase mineral components like pumice or coarse sand.\n\nRepot with the right mix instead of watering more often. Correct texture improves oxygen around roots, reduces rot risk, and stabilizes growth across seasons.",
    coverImage: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1400&q=80",
    tags: ["soil", "potting-mix", "indoor-plants"],
    category: "Plant Care",
    author: "GreenMind Team",
    status: "published",
    publishedAt: new Date("2026-02-15T10:00:00.000Z"),
  },
  {
    title: "5 Styling Rules for a Cleaner, Greener Living Room",
    slug: "five-styling-rules-clean-greener-living-room",
    excerpt: "Use height, repetition, and negative space to style plants without visual clutter.",
    content:
      "Plant styling works best when you create structure first. Start with one tall anchor plant, then add mid-height and trailing plants around it. Keep repetition in pot color or material so the arrangement feels intentional.\n\nLeave breathing space between groupings and avoid placing every plant at window level. A mix of shelf, floor, and side-table placement creates visual rhythm and keeps each plant visible.\n\nFinish with one accent object per zone, such as a book stack or ceramic piece. Balanced composition helps plants stand out while keeping the room calm and cohesive.",
    coverImage: "https://images.unsplash.com/photo-1493666438817-866a91353ca9?auto=format&fit=crop&w=1400&q=80",
    tags: ["home-styling", "living-room", "decor"],
    category: "Home Styling",
    author: "GreenMind Team",
    status: "published",
    publishedAt: new Date("2026-02-10T10:00:00.000Z"),
  },
  {
    title: "Propagation Basics: Turn One Plant Into Many",
    slug: "propagation-basics-one-plant-to-many",
    excerpt: "Simple stem and leaf propagation methods for popular indoor varieties.",
    content:
      "Propagation is one of the easiest ways to grow your collection affordably. For vining plants, take healthy node cuttings and place them in water or moist substrate. Keep them in bright, indirect light and refresh water every few days.\n\nSucculent propagation often works with healthy leaf cuttings placed on dry, well-draining mix. Wait for callusing before initial misting to lower rot risk.\n\nOnce roots are established, move cuttings to small pots and water lightly at first. Stable warmth and moderate humidity speed up root development and improve survival rate.",
    coverImage: "https://images.unsplash.com/photo-1463320726281-696a485928c7?auto=format&fit=crop&w=1400&q=80",
    tags: ["propagation", "cuttings", "beginner"],
    category: "Beginner Tips",
    author: "GreenMind Team",
    status: "published",
    publishedAt: new Date("2026-02-05T10:00:00.000Z"),
  },
  {
    title: "How to Set Up a Plant-Care Corner at Home",
    slug: "setup-plant-care-corner-at-home",
    excerpt: "Build a compact care station with tools, soil, and cleaning essentials in one place.",
    content:
      "A dedicated care corner reduces friction and helps you maintain consistency. Keep essentials together: watering can, pruners, gloves, microfiber cloth, soil scoop, and pest spray.\n\nUse stackable bins for soil and amendments, and label each container clearly. Add a washable mat so repotting stays clean and fast. If possible, place the station near natural light and ventilation.\n\nWith a ready-to-use setup, routine tasks become quicker and less messy, making weekly care easier to sustain over time.",
    coverImage: "https://images.unsplash.com/photo-1470165518248-ff1948f80b61?auto=format&fit=crop&w=1400&q=80",
    tags: ["care-routine", "organization", "home"],
    category: "Care Routine",
    author: "GreenMind Team",
    status: "published",
    publishedAt: new Date("2026-01-30T10:00:00.000Z"),
  },
  {
    title: "Smart Watering Habits for Busy Workweeks",
    slug: "smart-watering-habits-busy-workweeks",
    excerpt: "Prevent overwatering and missed watering with a simple decision-based routine.",
    content:
      "Busy schedules often lead to inconsistent watering. The easiest fix is to stop watering by calendar and switch to moisture checks. Touch the top layer of soil or use a probe before every watering decision.\n\nGroup plants by water demand so each zone has a similar rhythm. Keep thirsty tropicals separate from drought-tolerant succulents to avoid one-size-fits-all mistakes.\n\nFor travel weeks, water deeply before leaving, move sensitive plants away from harsh sun, and use temporary self-watering aids only where needed. Smarter habits keep plants stable even when your week is packed.",
    coverImage: "https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=1400&q=80",
    tags: ["watering", "routine", "indoor-plants"],
    category: "Care Routine",
    author: "GreenMind Team",
    status: "published",
    publishedAt: new Date("2026-01-25T10:00:00.000Z"),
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
