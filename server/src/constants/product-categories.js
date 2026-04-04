const CATEGORY_DEFINITIONS = [
  { name: "House Plants", slug: "house-plants" },
  { name: "Potter Plants", slug: "potter-plants" },
  { name: "Seeds", slug: "seeds" },
  { name: "Small Plants", slug: "small-plants" },
  { name: "Big Plants", slug: "big-plants" },
  { name: "Succulents", slug: "succulents" },
  { name: "Terrariums", slug: "terrariums" },
  { name: "Gardening", slug: "gardening" },
  { name: "Accessories", slug: "accessories" },
];

const normalizeCategoryKey = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const CATEGORY_NAME_BY_SLUG = Object.fromEntries(CATEGORY_DEFINITIONS.map((item) => [item.slug, item.name]));
const CATEGORY_SLUG_BY_NORMALIZED_KEY = new Map(
  CATEGORY_DEFINITIONS.flatMap((item) => [
    [normalizeCategoryKey(item.slug), item.slug],
    [normalizeCategoryKey(item.name), item.slug],
  ])
);

module.exports = {
  CATEGORY_DEFINITIONS,
  CATEGORY_NAME_BY_SLUG,
  CATEGORY_SLUG_BY_NORMALIZED_KEY,
  normalizeCategoryKey,
};
