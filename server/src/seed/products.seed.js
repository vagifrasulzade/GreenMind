const connectDb = require("../config/db");
const Product = require("../models/Product");
const Category = require("../models/Category");
const Review = require("../models/Review");
const { CATEGORY_NAME_BY_SLUG } = require("../constants/product-categories");

const CATEGORY_SLUG_TO_NAME = CATEGORY_NAME_BY_SLUG;

const PRODUCTS_BY_CATEGORY = {
  "house-plants": [
    {
      name: "Calathea Medallion",
      slug: "calathea-medallion",
      oldPrice: 59,
      variants: [
        {
          size: "S",
          price: 20,
          stock: 5,
          sku:"CALATHEA-MEDAL-S-952305"
        },
        {
          size: "M",
          price: 30,
          stock: 10,
          sku:"CALATHEA-MEDAL-M-16511"
        },
        {
          size: "L",
          price: 40,
          stock: 8,
          sku:"CALATHEA-MEDAL-L-952305"
        },
        {
          size: "XL",
          price: 50,
          stock: 4,
          sku:"CALATHEA-MEDAL-XL-16511"
        },
      ],
      price: 20,
      stock: 27,
      image: [
        "images/products/calathea-medallion.jpg",
        "images/products/calathea-medallion2.webp",
        "images/products/calathea-medallion3.webp",

      ],
      description: "Velvety patterned foliage that loves bright, indirect light and regular misting.",
      isFeatured: true,
    },
    {
      name: "Parlor Palm Classic",
      slug: "parlor-palm-classic",
      price: 39,
      oldPrice: 0,
      stock: 31,
      variants: [
        {
          size: "S",
          price: 33,
          stock: 6,
        },
        {
          size: "M",
          price: 39,
          stock: 12,
        },
        {
          size: "L",
          price: 47,
          stock: 7,
        },
        {
          size: "XL",
          price: 55,
          stock: 6,
        },
      ],
      image: [
        "https://allaboutplanties.com/cdn/shop/files/parlor-palm-with-classic-orange-nursery-pot.png?v=1773973929&width=750",
        "https://allaboutplanties.com/cdn/shop/files/parlor-palm-closeup_0aa96fb7-e822-4b7d-8568-ad09c7b49f5d.webp?v=1773973929&width=1100",
        "https://allaboutplanties.com/cdn/shop/files/parlor-palm-lifestyle-image.png?v=1773975257&width=750",
        "https://allaboutplanties.com/cdn/shop/files/parlor-palm-6-inch-lifestyle.png?v=1773975257&width=750"
      ],
      description: "A forgiving palm for apartments and offices, ideal for low to medium light.",
      isFeatured: false,
    },
    {
      name: "Bird's Nest Fern",
      slug: "birds-nest-fern",
      price: 34,
      oldPrice: 42,
      stock: 19,
      variants: [
        {
          size: "S",
          price: 28,
          stock: 3,
        },
        {
          size: "M",
          price: 34,
          stock: 7,
        },
        {
          size: "L",
          price: 42,
          stock: 4,
        },
        {
          size: "XL",
          price: 50,
          stock: 5,
        },
      ],
      image: [
        "https://gardengoodsdirect.com/cdn/shop/files/bird-s-nest-fern-15618873917482_x560.progressive.jpg?v=1695463452",
        "https://gardengoodsdirect.com/cdn/shop/files/bird-s-nest-fern-15605234565162_x560.progressive.jpg?v=1695462363",
        "https://gardengoodsdirect.com/cdn/shop/files/bird-s-nest-fern-15618878734378_x560.progressive.jpg?v=1695315481",
        "https://gardengoodsdirect.com/cdn/shop/files/bird-s-nest-fern-28079306244138_x560.progressive.jpg?v=1695406391"
      ],
      description: "Glossy, wavy fronds add lush texture to shelves and shaded corners.",
      isFeatured: false,
    },
    {
      name: "Peperomia Raindrop",
      slug: "peperomia-raindrop",
      price: 27,
      oldPrice: 0,
      stock: 37,
      variants: [
        {
          size: "S",
          price: 21,
          stock: 7,
        },
        {
          size: "M",
          price: 27,
          stock: 14,
        },
        {
          size: "L",
          price: 35,
          stock: 9,
        },
        {
          size: "XL",
          price: 43,
          stock: 7,
        },
      ],
      image: [
        "https://www.plantvine.com/plants/Peperomia-Raindrop-Main-768x960.jpg",
        "https://gardengoodsdirect.com/cdn/shop/files/peperomia-raindrop-1217882089_x560.progressive.jpg?v=1771427549",
        "https://www.plantvine.com/plants/Raindrop-Peperomia-3G-Variation-scaled.jpg",
        "https://www.plantvine.com/plants/Raindrop-Peperomia-1G.jpg"
      ],
      description: "Compact and tidy with thick raindrop leaves, perfect for desks and side tables.",
      isFeatured: false,
    },
    {
      name: "Philodendron Green Heart",
      slug: "philodendron-green-heart",
      price: 31,
      oldPrice: 38,
      stock: 28,
      variants: [
        {
          size: "S",
          price: 25,
          stock: 5,
        },
        {
          size: "M",
          price: 31,
          stock: 11,
        },
        {
          size: "L",
          price: 39,
          stock: 7,
        },
        {
          size: "XL",
          price: 47,
          stock: 5,
        },
      ],
      image: [
        "https://gardengoodsdirect.com/cdn/shop/files/heart-leaf-philodendron-1054829029_x560.progressive.jpg?v=1771427056",
        "https://gardengoodsdirect.com/cdn/shop/files/heart-leaf-philodendron-1054829025_x560.progressive.jpg?v=1771427056",
        "https://gardengoodsdirect.com/cdn/shop/files/heart-leaf-philodendron-1054829064_x560.progressive.jpg?v=1771427056",
        "https://gardengoodsdirect.com/cdn/shop/files/heart-leaf-philodendron-1108875888_x560.progressive.jpg?v=1771427056"
      ],
      description: "Easy trailing growth with heart-shaped leaves for hanging planters.",
      isFeatured: true,
    },
  ],
  "potter-plants": [
    {
      name: "Terracotta Pot Duo Set",
      slug: "terracotta-pot-duo-set",
      price: 26,
      oldPrice: 32,
      stock: 44,
      variants: [
        {
          size: "S",
          price: 20,
          stock: 8,
        },
        {
          size: "M",
          price: 26,
          stock: 17,
        },
        {
          size: "L",
          price: 34,
          stock: 11,
        },
        {
          size: "XL",
          price: 42,
          stock: 8,
        },
      ],
      image: [
        "https://i.etsystatic.com/61680861/r/il/c1da69/7544152395/il_1588xN.7544152395_7jjn.jpg",
        "https://i.etsystatic.com/61680861/r/il/91ddd1/7544152361/il_1588xN.7544152361_8fuu.jpg",
        "https://i.etsystatic.com/61680861/r/il/befde9/7544152397/il_1588xN.7544152397_pukp.jpg",
        "https://i.etsystatic.com/61680861/r/il/337600/7544152355/il_1588xN.7544152355_f7tr.jpg"

      ],
      description: "Two breathable clay pots with drainage holes for healthy root development.",
      isFeatured: false,
    },
    {
      name: "Matte Ceramic Planter White",
      slug: "matte-ceramic-planter-white",
      price: 22,
      oldPrice: 0,
      stock: 52,
      variants: [
        {
          size: "S",
          price: 16,
          stock: 10,
        },
        {
          size: "M",
          price: 22,
          stock: 20,
        },
        {
          size: "L",
          price: 30,
          stock: 13,
        },
        {
          size: "XL",
          price: 38,
          stock: 9,
        },
      ],
      image: [
        "https://i.etsystatic.com/47143800/r/il/2ffd9c/5362807470/il_1588xN.5362807470_i2pj.jpg",
        "https://i.etsystatic.com/47143800/r/il/42ee37/5619062945/il_1588xN.5619062945_a4la.jpg",
        "https://i.etsystatic.com/47143800/r/il/0c00c7/5619062877/il_1588xN.5619062877_aqbe.jpg",
        "https://i.etsystatic.com/47143800/r/il/c13983/5619062795/il_1588xN.5619062795_n4df.jpg"
      ],
      description: "Minimalist ceramic pot with saucer, made for modern interiors.",
      isFeatured: true,
    },
    {
      name: "Rattan Basket Planter",
      slug: "rattan-basket-planter",
      price: 29,
      oldPrice: 35,
      stock: 33,
      variants: [
        {
          size: "S",
          price: 23,
          stock: 6,
        },
        {
          size: "M",
          price: 29,
          stock: 13,
        },
        {
          size: "L",
          price: 37,
          stock: 8,
        },
        {
          size: "XL",
          price: 45,
          stock: 6,
        },
      ],
      image: [
        "https://i.etsystatic.com/45543292/r/il/9da7c8/7796332518/il_1588xN.7796332518_s9dl.jpg",
        "https://i.etsystatic.com/45543292/r/il/8c1c6f/7796332524/il_1588xN.7796332524_ooj5.jpg",
        "https://i.etsystatic.com/45543292/r/il/f10035/7844267527/il_1588xN.7844267527_486r.jpg",
        "https://i.etsystatic.com/45543292/r/il/3f3248/7844267531/il_1588xN.7844267531_gr1p.jpg"
      ],
      description: "Handwoven natural basket sleeve to style nursery pots with warmth.",
      isFeatured: false,
    },
    {
      name: "Concrete Cylinder Pot",
      slug: "concrete-cylinder-pot",
      price: 24,
      oldPrice: 0,
      stock: 26,
      variants: [
        {
          size: "S",
          price: 18,
          stock: 5,
        },
        {
          size: "M",
          price: 24,
          stock: 10,
        },
        {
          size: "L",
          price: 32,
          stock: 6,
        },
        {
          size: "XL",
          price: 40,
          stock: 5,
        },
      ],
      image: [
        "https://i.etsystatic.com/27231826/r/il/6df380/7900311029/il_1588xN.7900311029_72nj.jpg",
      ],
      description: "Industrial-style planter with clean lines and sturdy build.",
      isFeatured: false,
    },
    {
      name: "Glazed Indigo Planter",
      slug: "glazed-indigo-planter",
      price: 28,
      oldPrice: 34,
      stock: 21,
      variants: [
        {
          size: "S",
          price: 22,
          stock: 4,
        },
        {
          size: "M",
          price: 28,
          stock: 8,
        },
        {
          size: "L",
          price: 36,
          stock: 5,
        },
        {
          size: "XL",
          price: 44,
          stock: 4,
        },
      ],
      image: [
        "https://i.etsystatic.com/28792606/r/il/56ac53/7228590214/il_1588xN.7228590214_gjmv.jpg",
        "https://i.etsystatic.com/28792606/r/il/6e1861/7276554681/il_1588xN.7276554681_a5u2.jpg",
        "https://i.etsystatic.com/28792606/r/il/aa20d6/7228590182/il_1588xN.7228590182_pa6g.jpg",
        "https://i.etsystatic.com/28792606/r/il/4b2da7/3628633687/il_1588xN.3628633687_pa9k.jpg"
      ],
      description: "Rich indigo glaze and subtle texture for statement shelf styling.",
      isFeatured: true,
    },
  ],
  seeds: [
    {
      name: "Organic Basil Seed Pack",
      slug: "organic-basil-seed-pack",
      price: 6,
      oldPrice: 8,
      stock: 110,
      variants: [
        {
          size: "S",
          price: 0,
          stock: 22,
        },
        {
          size: "M",
          price: 6,
          stock: 44,
        },
        {
          size: "L",
          price: 14,
          stock: 27,
        },
        {
          size: "XL",
          price: 22,
          stock: 17,
        },
      ],
      image: [
        "https://i.etsystatic.com/19727526/r/il/5473b8/4595793886/il_1588xN.4595793886_az6m.jpg",
      ],
      description: "Fragrant sweet basil seeds with high germination for kitchen herb gardens.",
      isFeatured: false,
    },
    {
      name: "Cherry Tomato Starter Seeds",
      slug: "cherry-tomato-starter-seeds",
      price: 7,
      oldPrice: 0,
      stock: 96,
      variants: [
        {
          size: "S",
          price: 1,
          stock: 19,
        },
        {
          size: "M",
          price: 7,
          stock: 38,
        },
        {
          size: "L",
          price: 15,
          stock: 24,
        },
        {
          size: "XL",
          price: 23,
          stock: 15,
        },
      ],
      image: [
        "https://i.etsystatic.com/56734061/r/il/8d8f57/7024126325/il_1588xN.7024126325_lj7f.jpg",
      ],
      description: "Reliable compact tomato variety suited for balcony containers.",
      isFeatured: true,
    },
    {
      name: "Wildflower Pollinator Mix",
      slug: "wildflower-pollinator-mix",
      price: 9,
      oldPrice: 12,
      stock: 84,
      variants: [
        {
          size: "S",
          price: 3,
          stock: 16,
        },
        {
          size: "M",
          price: 9,
          stock: 33,
        },
        {
          size: "L",
          price: 17,
          stock: 21,
        },
        {
          size: "XL",
          price: 25,
          stock: 14,
        },
      ],
      image: [
        "https://i.etsystatic.com/30921356/r/il/677445/4760278236/il_1588xN.4760278236_dcvj.jpg",
        "https://i.etsystatic.com/30921356/r/il/b2c28c/4808535527/il_1588xN.4808535527_2r0q.jpg",
        "https://i.etsystatic.com/30921356/r/il/1168ec/4808535805/il_1588xN.4808535805_p308.jpg"
      ],
      description: "A colorful annual blend that attracts bees and butterflies.",
      isFeatured: false,
    },
    {
      name: "Baby Spinach Seeds",
      slug: "baby-spinach-seeds",
      price: 5,
      oldPrice: 0,
      stock: 120,
      variants: [
        {
          size: "S",
          price: 0,
          stock: 24,
        },
        {
          size: "M",
          price: 5,
          stock: 48,
        },
        {
          size: "L",
          price: 13,
          stock: 30,
        },
        {
          size: "XL",
          price: 21,
          stock: 18,
        },
      ],
      image: [
        "https://i.etsystatic.com/26785413/r/il/19e186/3412929582/il_1588xN.3412929582_1t76.jpg",
        "https://i.etsystatic.com/19727526/r/il/00c34b/4446558664/il_1588xN.4446558664_r74e.jpg"
      ],
      description: "Fast-sprouting leafy greens for cool season harvests.",
      isFeatured: false,
    },
    {
      name: "Lavender Fragrance Seeds",
      slug: "lavender-fragrance-seeds",
      price: 8,
      oldPrice: 10,
      stock: 73,
      variants: [
        {
          size: "S",
          price: 2,
          stock: 14,
        },
        {
          size: "M",
          price: 8,
          stock: 29,
        },
        {
          size: "L",
          price: 16,
          stock: 18,
        },
        {
          size: "XL",
          price: 24,
          stock: 12,
        },
      ],
      image: [
        "https://i.etsystatic.com/33185714/r/il/df1b15/3948994890/il_1588xN.3948994890_kb4d.jpg",
        "https://i.etsystatic.com/30673657/r/il/d4be73/6123342545/il_1588xN.6123342545_qxny.jpg",
        "https://i.etsystatic.com/21804148/r/il/e6b549/6787147205/il_1588xN.6787147205_6p37.jpg",
        "https://i.etsystatic.com/21804148/r/il/6ad6bb/3668570940/il_1588xN.3668570940_7bri.jpg"
      ],
      description: "Classic aromatic lavender seeds with soft purple blooms.",
      isFeatured: true,
    },
  ],
  "small-plants": [
    {
      name: "Mini ZZ Plant",
      slug: "mini-zz-plant",
      price: 18,
      oldPrice: 23,
      stock: 47,
      variants: [
        {
          size: "S",
          price: 12,
          stock: 9,
        },
        {
          size: "M",
          price: 18,
          stock: 18,
        },
        {
          size: "L",
          price: 26,
          stock: 11,
        },
        {
          size: "XL",
          price: 34,
          stock: 9,
        },
      ],
      image: [
        "https://i.etsystatic.com/56130796/r/il/825a31/7294361915/il_1588xN.7294361915_5tvy.jpg",
        "https://i.etsystatic.com/56130796/r/il/09ea69/7246401856/il_1588xN.7246401856_47gm.jpg",
        "https://i.etsystatic.com/56130796/r/il/f615dd/7294362337/il_1588xN.7294362337_sq6y.jpg"
      ],
      description: "Compact and nearly indestructible, ideal for low-light corners.",
      isFeatured: false,
    },
    {
      name: "Pilea Baby Coin",
      slug: "pilea-baby-coin",
      price: 16,
      oldPrice: 0,
      stock: 54,
      variants: [
        {
          size: "S",
          price: 10,
          stock: 10,
        },
        {
          size: "M",
          price: 16,
          stock: 21,
        },
        {
          size: "L",
          price: 24,
          stock: 13,
        },
        {
          size: "XL",
          price: 32,
          stock: 10,
        },
      ],
      image: [
        "https://i.etsystatic.com/64887705/r/il/53f1e2/7807586260/il_1588xN.7807586260_4yjd.jpg",
        "https://i.etsystatic.com/63931178/r/il/210aa4/7828764635/il_1588xN.7828764635_18bt.jpg",
        "https://i.etsystatic.com/63931178/r/il/35d202/7780836586/il_1588xN.7780836586_bm1i.jpg"
        
      ],
      description: "Round coin-shaped leaves on a petite form perfect for gifting.",
      isFeatured: true,
    },
    {
      name: "Mini Peace Lily",
      slug: "mini-peace-lily",
      price: 19,
      oldPrice: 24,
      stock: 29,
      variants: [
        {
          size: "S",
          price: 13,
          stock: 5,
        },
        {
          size: "M",
          price: 19,
          stock: 11,
        },
        {
          size: "L",
          price: 27,
          stock: 7,
        },
        {
          size: "XL",
          price: 35,
          stock: 6,
        },
      ],
      image: [
        "https://www.livelyroot.com/cdn/shop/files/PL_PL_6IN1_studio_112c64a1-057e-497c-aed1-64db82fe2fb2.jpg?v=1758097340&width=1080",
        "https://www.livelyroot.com/cdn/shop/products/PeaceLily_8_Detail_2.jpg?v=1758097340&width=1080",
        "https://www.livelyroot.com/cdn/shop/products/Peacelily-10_4_DTL.jpg?v=1758097340&width=1080",
        "https://www.livelyroot.com/cdn/shop/files/Pl_4in_BestSellersinNursery_Peace-lily_Grower_01.jpg?v=1758097340&width=1080"
      ],
      description: "Small flowering peace lily that helps freshen indoor air.",
      isFeatured: false,
    },
    {
      name: "Fittonia Pink Vein",
      slug: "fittonia-pink-vein",
      price: 14,
      oldPrice: 0,
      stock: 61,
      variants: [
        {
          size: "S",
          price: 8,
          stock: 12,
        },
        {
          size: "M",
          price: 14,
          stock: 24,
        },
        {
          size: "L",
          price: 22,
          stock: 15,
        },
        {
          size: "XL",
          price: 30,
          stock: 10,
        },
      ],
      image: [
        "https://www.myhomenature.com/cdn/shop/products/frankie_fittonia_verschaffeltii_4_03596935-6439-48bc-bc57-275274fefea1.jpg?v=1692880165&width=990",
        "https://www.myhomenature.com/cdn/shop/products/frankie_fittonia_verschaffeltii_1_becb262e-e363-42ce-9734-ff18a7d1e73b.jpg?v=1692880165&width=990",
        "https://www.myhomenature.com/cdn/shop/products/frankie_fittonia_verschaffeltii_6_53d35686-b647-4174-8b0b-ce14bc50f231.jpg?v=1692880165&width=990"
      ],
      description: "Colorful nerve plant with pink veining for terrariums and tiny pots.",
      isFeatured: false,
    },
    {
      name: "Baby Spider Plant",
      slug: "baby-spider-plant",
      price: 15,
      oldPrice: 19,
      stock: 58,
      variants: [
        {
          size: "S",
          price: 9,
          stock: 11,
        },
        {
          size: "M",
          price: 15,
          stock: 23,
        },
        {
          size: "L",
          price: 23,
          stock: 14,
        },
        {
          size: "XL",
          price: 31,
          stock: 10,
        },
      ],
      image: [
        "https://gardengoodsdirect.com/cdn/shop/files/spider-plant-15624344535082_x560.progressive.jpg?v=1695463636",
        "https://gardengoodsdirect.com/cdn/shop/files/spider-plant-15624344436778_x560.progressive.jpg?v=1695463799",
        "https://gardengoodsdirect.com/cdn/shop/files/spider-plant-28587208015914_x560.progressive.jpg?v=1695450124"
      ],
      description: "Cheerful variegated foliage and easy care for first-time plant parents.",
      isFeatured: true,
    },
  ],
  "big-plants": [
    {
      name: "Fiddle Leaf Fig Tall",
      slug: "fiddle-leaf-fig-tall",
      price: 129,
      oldPrice: 149,
      stock: 12,
      variants: [
        {
          size: "S",
          price: 123,
          stock: 2,
        },
        {
          size: "M",
          price: 129,
          stock: 4,
        },
        {
          size: "L",
          price: 137,
          stock: 3,
        },
        {
          size: "XL",
          price: 145,
          stock: 3,
        },
      ],
      image: [
        "https://promisesupply.ca/cdn/shop/products/Ficus_Lyrata_Fiddle_Leaf_Fig_Tree_XL-151_square.jpg?v=1722956152&width=823",
        "https://promisesupply.ca/cdn/shop/files/DYN-LyrataStd_12.jpg?v=1758575594&width=823",
        "https://promisesupply.ca/cdn/shop/files/DYN-LyrataStd_3_f463fe8e-990b-46f3-8c34-4333266b2c4e.jpg?v=1758575594&width=1680"
        
      ],
      description: "Tall architectural statement plant with broad glossy leaves.",
      isFeatured: true,
    },
    {
      name: "Monstera Deluxe",
      slug: "monstera-deluxe",
      price: 98,
      oldPrice: 115,
      stock: 15,
      variants: [
        {
          size: "S",
          price: 92,
          stock: 3,
        },
        {
          size: "M",
          price: 98,
          stock: 6,
        },
        {
          size: "L",
          price: 106,
          stock: 3,
        },
        {
          size: "XL",
          price: 114,
          stock: 3,
        },
      ],
      image: [
        "https://www.maxifleur-artificial-plants.co.uk/media/catalog/product/cache/87e96c51168c0dfde4754d7b13f71e2b/1/5/151117-1724941257-combination1724941215_1_2.jpg",
        "https://www.maxifleur-artificial-plants.co.uk/media/catalog/product/cache/d6591b9a7cf5ce36d23e2503f5e72818/1/5/151117-1724941552-lifestyle1724941481_1_2.jpg",
        "https://www.maxifleur-artificial-plants.co.uk/media/catalog/product/cache/87e96c51168c0dfde4754d7b13f71e2b/m/o/monstera_deluxe_x5_180_cm_kunstplant_151117_1_4.jpg",
        "https://www.maxifleur-artificial-plants.co.uk/media/catalog/product/cache/d6591b9a7cf5ce36d23e2503f5e72818/m/o/monstera_deluxe_x5_180_cm_kunstplant_151117_7_4.jpg",
        "https://www.maxifleur-artificial-plants.co.uk/media/catalog/product/cache/d6591b9a7cf5ce36d23e2503f5e72818/m/o/monstera_deluxe_x5_180_cm_kunstplant_151117_6_4.jpg"
      ],
      description: "Large split-leaf monstera for creating a lush, tropical focal point.",
      isFeatured: true,
    },
    {
      name: "Areca Palm XL",
      slug: "areca-palm-xl",
      price: 139,
      oldPrice: 0,
      stock: 9,
      variants: [
        {
          size: "S",
          price: 133,
          stock: 1,
        },
        {
          size: "M",
          price: 139,
          stock: 3,
        },
        {
          size: "L",
          price: 147,
          stock: 2,
        },
        {
          size: "XL",
          price: 155,
          stock: 3,
        },
      ],
      image: [
        "https://green-bubble.com/cdn/shop/files/img-6031_2ca25e2b-2c40-4b81-9f1e-7a396b3b59ac_1920x.jpg?v=1725440103",
        "https://green-bubble.com/cdn/shop/files/img-6031_d79bb5e0-c1e0-487d-96a3-43bb8c6a8cf7_1920x.jpg?v=1728474329"
      ],
      description: "Graceful feathery fronds bring height and soft movement to interiors.",
      isFeatured: false,
    },
    {
      name: "Rubber Tree Burgundy Large",
      slug: "rubber-tree-burgundy-large",
      price: 112,
      oldPrice: 130,
      stock: 11,
      variants: [
        {
          size: "S",
          price: 106,
          stock: 2,
        },
        {
          size: "M",
          price: 112,
          stock: 4,
        },
        {
          size: "L",
          price: 120,
          stock: 2,
        },
        {
          size: "XL",
          price: 128,
          stock: 3,
        },
      ],
      image: [
        "https://www.dahingplants.com/cdn/shop/products/SSP_346.jpg?v=1669064341&width=1780",
        "https://www.dahingplants.com/cdn/shop/files/35911152-2CDA-4E1F-B2C7-2FA0B728BB31.jpg?v=1749213055&width=750",
        "https://www.dahingplants.com/cdn/shop/products/SSP_404.jpg?v=1749213055&width=750",
        "https://www.dahingplants.com/cdn/shop/products/SSP_405.jpg?v=1749213055&width=750"
      ],
      description: "Deep burgundy foliage with upright growth for bold modern spaces.",
      isFeatured: false,
    },
    {
      name: "Dracaena Janet Craig Floor",
      slug: "dracaena-janet-craig-floor",
      price: 104,
      oldPrice: 119,
      stock: 13,
      variants: [
        {
          size: "S",
          price: 98,
          stock: 2,
        },
        {
          size: "M",
          price: 104,
          stock: 5,
        },
        {
          size: "L",
          price: 112,
          stock: 3,
        },
        {
          size: "XL",
          price: 120,
          stock: 3,
        },
      ],
      image: [
        "https://growurban.uk/cdn/shop/products/dracaena-janet-craig-120cm-890120.jpg?v=1667167204&width=1000",
        "https://growurban.uk/cdn/shop/products/dracaena-janet-craig-120cm-611693.jpg?v=1667167204&width=1000"
      ],
      description: "A floor-size dracaena known for elegant form and low-maintenance care.",
      isFeatured: false,
    },
  ],
  succulents: [
    {
      name: "Echeveria Rosette",
      slug: "echeveria-rosette",
      price: 12,
      oldPrice: 15,
      stock: 67,
      variants: [
        {
          size: "S",
          price: 6,
          stock: 13,
        },
        {
          size: "M",
          price: 12,
          stock: 26,
        },
        {
          size: "L",
          price: 20,
          stock: 16,
        },
        {
          size: "XL",
          price: 28,
          stock: 12,
        },
      ],
      image: [
        "https://www.myhomenature.com/cdn/shop/products/echeveria_rainbow1.jpg?v=1692941578&width=990",
        "https://www.myhomenature.com/cdn/shop/products/echeveria_red_hole.jpg?v=1692941553&width=990",
        "https://www.nurserywarehouse.com.au/cdn/shop/files/6-Echeveria-Succulent-Succulent-Large-2_1024x_1024x1024_2x_232c2c28-5dac-46dc-ac6d-be30e3f6e5b3.jpg?v=1767527726",
      ],
      description: "Symmetrical rosette succulent with soft pastel tones.",
      isFeatured: false,
    },
    {
      name: "Haworthia Zebra",
      slug: "haworthia-zebra",
      price: 13,
      oldPrice: 0,
      stock: 72,
      variants: [
        {
          size: "S",
          price: 7,
          stock: 14,
        },
        {
          size: "M",
          price: 13,
          stock: 28,
        },
        {
          size: "L",
          price: 21,
          stock: 18,
        },
        {
          size: "XL",
          price: 29,
          stock: 12,
        },
      ],
      image: [
        "https://i.etsystatic.com/8001549/r/il/515b38/5039356326/il_1588xN.5039356326_raho.jpg",
        "https://www.succulentsdepot.com/cdn/shop/products/20201213_141952_1800x.jpg?v=1667183725",
        "https://www.gardens4you.ie/media/catalog/product/cache/6d6e270e1eef6d7aa204aa65622d8cce/f/d/fd24643-0-wh.jpg"
      ],
      description: "Textured white-striped succulent that thrives on neglect.",
      isFeatured: true,
    },
    {
      name: "Aloe Vera Healing",
      slug: "aloe-vera-healing",
      price: 17,
      oldPrice: 21,
      stock: 43,
      variants: [
        {
          size: "S",
          price: 11,
          stock: 8,
        },
        {
          size: "M",
          price: 17,
          stock: 17,
        },
        {
          size: "L",
          price: 25,
          stock: 10,
        },
        {
          size: "XL",
          price: 33,
          stock: 8,
        },
      ],
      image: [
        "https://gardengoodsdirect.com/cdn/shop/files/aloe-vera-plants-28587246452778_x560.progressive.jpg?v=1695320530",
        "https://gardengoodsdirect.com/cdn/shop/files/aloe-vera-plants-28587247206442_x560.progressive.jpg?v=1695450128",
        "https://gardengoodsdirect.com/cdn/shop/files/aloe-vera-plants-15620018372650_x560.progressive.jpg?v=1695317650",
        "https://gardengoodsdirect.com/cdn/shop/files/aloe-vera-plants-15620018307114_x560.progressive.jpg?v=1695463630"
      ],
      description: "Classic aloe with medicinal gel and upright sculptural form.",
      isFeatured: false,
    },
    {
      name: "String of Pearls",
      slug: "string-of-pearls",
      price: 19,
      oldPrice: 24,
      stock: 35,
      variants: [
        {
          size: "S",
          price: 13,
          stock: 7,
        },
        {
          size: "M",
          price: 19,
          stock: 14,
        },
        {
          size: "L",
          price: 27,
          stock: 8,
        },
        {
          size: "XL",
          price: 35,
          stock: 6,
        },
      ],
      image: [
        "https://gardengoodsdirect.com/cdn/shop/files/string-of-pearls-plant-30347238998058_x560.progressive.jpg?v=1695445618",
        "https://i.etsystatic.com/24507111/r/il/df79b3/3360985744/il_1080xN.3360985744_kho8.jpg",
        "https://gardengoodsdirect.com/cdn/shop/files/string-of-pearls-plant-30347241390122_x560.progressive.jpg?v=1695445621",
        "https://gardengoodsdirect.com/cdn/shop/files/string-of-pearls-plant-29089258373162_x560.progressive.jpg?v=1695335470",
      ],
      description: "Trailing succulent strands ideal for elevated shelves or hanging pots.",
      isFeatured: true,
    },
    {
      name: "Jade Plant Fortune",
      slug: "jade-plant-fortune",
      price: 16,
      oldPrice: 0,
      stock: 49,
      variants: [
        {
          size: "S",
          price: 10,
          stock: 9,
        },
        {
          size: "M",
          price: 16,
          stock: 19,
        },
        {
          size: "L",
          price: 24,
          stock: 12,
        },
        {
          size: "XL",
          price: 32,
          stock: 9,
        },
      ],
      image: [
        "https://gardengoodsdirect.com/cdn/shop/files/jade-plant-29004723093546_x560.progressive.jpg?v=1695390369",
        "https://gardengoodsdirect.com/cdn/shop/files/jade-plant-29004726108202_x560.progressive.jpg?v=1695390720",
        "https://gardengoodsdirect.com/cdn/shop/files/jade-plant-29004726304810_x560.progressive.jpg?v=1695390718"
      ],
      description: "A sturdy jade cultivar believed to symbolize prosperity.",
      isFeatured: false,
    },
  ],
  terrariums: [
    {
      name: "Moss Globe Terrarium",
      slug: "moss-globe-terrarium",
      price: 46,
      oldPrice: 55,
      stock: 18,
      variants: [
        {
          size: "S",
          price: 40,
          stock: 3,
        },
        {
          size: "M",
          price: 46,
          stock: 7,
        },
        {
          size: "L",
          price: 54,
          stock: 4,
        },
        {
          size: "XL",
          price: 62,
          stock: 4,
        },
      ],
      image: [
        "https://i.etsystatic.com/44061559/r/il/2b10f6/5558575281/il_1588xN.5558575281_2sjf.jpg",
        "https://i.etsystatic.com/44061559/r/il/551959/5558575291/il_1588xN.5558575291_eksq.jpg",
        "https://i.etsystatic.com/44061559/r/il/6f13c1/5558575299/il_1588xN.5558575299_r3iy.jpg",
        "https://i.etsystatic.com/44061559/r/il/7c0a03/7352860138/il_1588xN.7352860138_6et1.jpg"
      ],
      description: "Closed glass globe with preserved humidity and vibrant cushion moss.",
      isFeatured: true,
    },
    {
      name: "Open Desert Terrarium",
      slug: "open-desert-terrarium",
      price: 42,
      oldPrice: 0,
      stock: 16,
      variants: [
        {
          size: "S",
          price: 36,
          stock: 3,
        },
        {
          size: "M",
          price: 42,
          stock: 6,
        },
        {
          size: "L",
          price: 50,
          stock: 4,
        },
        {
          size: "XL",
          price: 58,
          stock: 3,
        },
      ],
      image: [
        "https://i.etsystatic.com/17522279/r/il/adb6f4/4354639995/il_1588xN.4354639995_4wcl.jpg",
        "https://i.etsystatic.com/17522279/r/il/79cfc8/4307262234/il_1588xN.4307262234_5vib.jpg"
      ],
      description: "Open-air succulent landscape with layered gravel and sand.",
      isFeatured: false,
    },
    {
      name: "Fern Jar Terrarium",
      slug: "fern-jar-terrarium",
      price: 48,
      oldPrice: 58,
      stock: 14,
      variants: [
        {
          size: "S",
          price: 42,
          stock: 2,
        },
        {
          size: "M",
          price: 48,
          stock: 5,
        },
        {
          size: "L",
          price: 56,
          stock: 3,
        },
        {
          size: "XL",
          price: 64,
          stock: 4,
        },
      ],
      image: [
        "https://theurbanbotanist.co.uk/cdn/shop/files/Low_Maintenance_Terrarium.jpg?v=1720007679&width=1100",
        "https://theurbanbotanist.co.uk/cdn/shop/files/pre-planted_terrarium.jpg?v=1720007674&width=1100",
        "https://theurbanbotanist.co.uk/cdn/shop/files/terrarium_ready.jpg?v=1720007673&width=1100"
      ],
      description: "Hand-assembled fern ecosystem in a clear lidded jar.",
      isFeatured: false,
    },
    {
      name: "Mini Rainforest Bottle",
      slug: "mini-rainforest-bottle",
      price: 39,
      oldPrice: 45,
      stock: 20,
      variants: [
        {
          size: "S",
          price: 33,
          stock: 4,
        },
        {
          size: "M",
          price: 39,
          stock: 8,
        },
        {
          size: "L",
          price: 47,
          stock: 5,
        },
        {
          size: "XL",
          price: 55,
          stock: 3,
        },
      ],
      image: [
        "https://i.etsystatic.com/36801899/r/il/bf025a/6193201900/il_1588xN.6193201900_ddvd.jpg",
        "https://i.etsystatic.com/36801899/r/il/180f78/4327691112/il_1588xN.4327691112_fnak.jpg",
        "https://i.etsystatic.com/36801899/r/il/6c607f/4375087285/il_1588xN.4375087285_in74.jpg",
        "https://i.etsystatic.com/36801899/r/il/d50a8c/4375087349/il_1588xN.4375087349_af27.jpg"
      ],
      description: "Compact bottle terrarium with tropical humidity-loving foliage.",
      isFeatured: true,
    },
    {
      name: "Drop Shape Micro Landscape",
      slug: "drop-shape-micro-landscape",
      price: 37,
      oldPrice: 0,
      stock: 22,
      variants: [
        {
          size: "S",
          price: 31,
          stock: 4,
        },
        {
          size: "M",
          price: 37,
          stock: 8,
        },
        {
          size: "L",
          price: 45,
          stock: 5,
        },
        {
          size: "XL",
          price: 53,
          stock: 5,
        },
      ],
      image: [
        "https://www.myhomenature.com/cdn/shop/products/micro_landscape_terrarium_11_1_1_ee40a506-84b5-4f07-b633-b05d1bca2dac.jpg?v=1692875680&width=990",
        "https://www.myhomenature.com/cdn/shop/products/drop_shape_micro_landscape_terrarium_with_led_grow_light_1_1_11d7a069-8702-4ed1-9338-56310ffc05e0.jpg?v=1692875680&width=990",
        "https://www.myhomenature.com/cdn/shop/products/micro_landscape_terrarium_1_1_1_86642e50-d5d1-4778-a794-e2f7555176c9.jpg?v=1692875680&width=990"
      ],
      description: "Decorative tabletop terrarium with pebbles, moss, and miniature greenery.",
      isFeatured: false,
    },
  ],
  gardening: [
    {
      name: "Premium Potting Mix 10L",
      slug: "premium-potting-mix-10l",
      price: 14,
      oldPrice: 18,
      stock: 80,
      variants: [
        {
          size: "S",
          price: 8,
          stock: 16,
        },
        {
          size: "M",
          price: 14,
          stock: 32,
        },
        {
          size: "L",
          price: 22,
          stock: 20,
        },
        {
          size: "XL",
          price: 30,
          stock: 12,
        },
      ],
      image: [
        "https://www.mitre10.com.au/media/catalog/product/5/6/5653365-0.jpg?optimize=high&fit=bounds&height=560&width=560&canvas=560:560",
      ],
      description: "Airy, nutrient-rich blend for indoor and patio container plants.",
      isFeatured: false,
    },
    {
      name: "Organic Plant Food",
      slug: "organic-plant-food",
      price: 12,
      oldPrice: 0,
      stock: 63,
      variants: [
        {
          size: "S",
          price: 6,
          stock: 12,
        },
        {
          size: "M",
          price: 12,
          stock: 25,
        },
        {
          size: "L",
          price: 20,
          stock: 15,
        },
        {
          size: "XL",
          price: 28,
          stock: 11,
        },
      ],
      image: [
        "https://m.media-amazon.com/images/I/61o-6jAw8EL._AC_UF894,1000_QL80_.jpg",
      ],
      description: "Balanced liquid fertilizer for greener leaves and stronger roots.",
      isFeatured: true,
    },
    {
      name: "Coco Coir Brick",
      slug: "coco-coir-brick",
      price: 9,
      oldPrice: 11,
      stock: 75,
      variants: [
        {
          size: "S",
          price: 3,
          stock: 15,
        },
        {
          size: "M",
          price: 9,
          stock: 30,
        },
        {
          size: "L",
          price: 17,
          stock: 18,
        },
        {
          size: "XL",
          price: 25,
          stock: 12,
        },
      ],
      image: [
        "https://m.media-amazon.com/images/I/91pZrbFZLjL._AC_UF894,1000_QL80_.jpg",
      ],
      description: "Compressed coir substrate that expands for seed starting and soil amendment.",
      isFeatured: false,
    },
    {
      name: "Bamboo Plant Stakes Set",
      slug: "bamboo-plant-stakes-set",
      price: 11,
      oldPrice: 0,
      stock: 58,
      variants: [
        {
          size: "S",
          price: 5,
          stock: 11,
        },
        {
          size: "M",
          price: 11,
          stock: 23,
        },
        {
          size: "L",
          price: 19,
          stock: 14,
        },
        {
          size: "XL",
          price: 27,
          stock: 10,
        },
      ],
      image: [
        "https://m.media-amazon.com/images/I/71laOsA28qL._AC_UF894,1000_QL80_.jpg",
      ],
      description: "Durable support stakes for climbing vines and leggy stems.",
      isFeatured: false,
    },
    {
      name: "Neem Leaf Spray",
      slug: "neem-leaf-spray",
      price: 13,
      oldPrice: 16,
      stock: 41,
      variants: [
        {
          size: "S",
          price: 7,
          stock: 8,
        },
        {
          size: "M",
          price: 13,
          stock: 16,
        },
        {
          size: "L",
          price: 21,
          stock: 10,
        },
        {
          size: "XL",
          price: 29,
          stock: 7,
        },
      ],
      image: [
        "https://m.media-amazon.com/images/I/61STyAtyrKL._AC_UF894,1000_QL80_.jpg",
      ],
      description: "Ready-to-use leaf spray for routine plant care and pest prevention.",
      isFeatured: true,
    },
  ],
  accessories: [
    {
      name: "Brass Watering Can",
      slug: "brass-watering-can",
      price: 32,
      oldPrice: 39,
      stock: 27,
      variants: [
        {
          size: "S",
          price: 26,
          stock: 5,
        },
        {
          size: "M",
          price: 32,
          stock: 10,
        },
        {
          size: "L",
          price: 40,
          stock: 6,
        },
        {
          size: "XL",
          price: 48,
          stock: 6,
        },
      ],
      image: [
        "https://m.media-amazon.com/images/I/61NVs+LEGWL._AC_UF350,350_QL80_.jpg",
        "https://m.media-amazon.com/images/I/619n0jaIPhL._AC_SX679_.jpg"
      ],
      description: "Elegant long-spout watering can for precise indoor watering.",
      isFeatured: true,
    },
    {
      name: "Pruning Shears Pro",
      slug: "pruning-shears-pro",
      price: 18,
      oldPrice: 22,
      stock: 48,
      variants: [
        {
          size: "S",
          price: 12,
          stock: 9,
        },
        {
          size: "M",
          price: 18,
          stock: 19,
        },
        {
          size: "L",
          price: 26,
          stock: 12,
        },
        {
          size: "XL",
          price: 34,
          stock: 8,
        },
      ],
      image: [
        "https://m.media-amazon.com/images/I/51cqsJiDR4S._AC_SX679_.jpg",
        "https://m.media-amazon.com/images/I/61wiS+LZMiL._AC_SX679_.jpg",
        
      ],
      description: "Sharp stainless shears for clean pruning cuts and healthy growth.",
      isFeatured: false,
    },
    {
      name: "Moisture Meter Stick",
      slug: "moisture-meter-stick",
      price: 15,
      oldPrice: 0,
      stock: 53,
      variants: [
        {
          size: "S",
          price: 9,
          stock: 10,
        },
        {
          size: "M",
          price: 15,
          stock: 21,
        },
        {
          size: "L",
          price: 23,
          stock: 13,
        },
        {
          size: "XL",
          price: 31,
          stock: 9,
        },
      ],
      image: [
        "https://m.media-amazon.com/images/I/71JOM0MJecL._AC_SX679_.jpg",
        "https://m.media-amazon.com/images/I/71-PJrMhsWL._AC_SX679_.jpg",
        "https://m.media-amazon.com/images/I/81dVuRG0HRL._AC_SX679_.jpg"
      ],
      description: "Analog probe meter to quickly check root-zone moisture before watering.",
      isFeatured: false,
    },
    {
      name: "Plant Mister Glass",
      slug: "plant-mister-glass",
      price: 14,
      oldPrice: 17,
      stock: 36,
      variants: [
        {
          size: "S",
          price: 8,
          stock: 7,
        },
        {
          size: "M",
          price: 14,
          stock: 14,
        },
        {
          size: "L",
          price: 22,
          stock: 9,
        },
        {
          size: "XL",
          price: 30,
          stock: 6,
        },
      ],
      image: [
        "https://m.media-amazon.com/images/I/71Sz9Sz58oL._AC_SX679_.jpg",
        "https://m.media-amazon.com/images/I/71C4DpvT9yL._AC_SX679_.jpg",
        "https://m.media-amazon.com/images/I/61x8fPV4bOL._AC_SX679_.jpg"
      ],
      description: "Fine-mist atomizer for humidity-loving foliage and terrarium care.",
      isFeatured: true,
    },
    {
      name: "Cotton Macrame Hanger",
      slug: "cotton-macrame-hanger",
      price: 16,
      oldPrice: 19,
      stock: 42,
      variants: [
        {
          size: "S",
          price: 10,
          stock: 8,
        },
        {
          size: "M",
          price: 16,
          stock: 16,
        },
        {
          size: "L",
          price: 24,
          stock: 10,
        },
        {
          size: "XL",
          price: 32,
          stock: 8,
        },
      ],
      image: [
        "https://m.media-amazon.com/images/I/71jZiDmDJlL._AC_SX679_.jpg",
        "https://m.media-amazon.com/images/I/71cijEb+ANL._AC_SX679_.jpg",
        "https://m.media-amazon.com/images/I/71GMoqAPRYL._AC_SX679_.jpg"
      ],
      description: "Hand-knotted cotton hanger to display trailing plants stylishly.",
      isFeatured: false,
    },
  ],
};

const validateSeedIntegrity = (rows) => {
  if (rows.length !== 45) {
    throw new Error(`Expected 45 products, received ${rows.length}`);
  }

  const categoryCounter = rows.reduce((acc, row) => {
    acc[row.categorySlug] = (acc[row.categorySlug] || 0) + 1;
    return acc;
  }, {});

  const categories = Object.keys(CATEGORY_SLUG_TO_NAME);
  for (const slug of categories) {
    if (categoryCounter[slug] !== 5) {
      throw new Error(`Category ${slug} must contain exactly 5 products`);
    }
  }

  const seen = new Set();
  for (const row of rows) {
    if (seen.has(row.slug)) {
      throw new Error(`Duplicate slug found: ${row.slug}`);
    }
    seen.add(row.slug);
  }
};

const toSkuBase = (slug) => {
  const base = String(slug || "PRODUCT")
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return base.slice(0, 18) || "PRODUCT";
};

const randomSkuSuffix = () => String(Math.floor(10000 + Math.random() * 900000));

const buildVariantSku = (productSlug, size) => {
  const normalizedSize = String(size || "M").trim().toUpperCase() || "M";
  return `${toSkuBase(productSlug)}-${normalizedSize}-${randomSkuSuffix()}`;
};

const normalizeVariantsForProduct = (product, categorySlug) => {
  const isAccessoriesCategory = String(categorySlug || "").toLowerCase() === "accessories";

  if (isAccessoriesCategory) {
    const sourceVariants = Array.isArray(product.variants) ? product.variants : [];
    const defaultSourceVariant = sourceVariants.find((variant) => variant?.isDefault) || sourceVariants[0] || null;
    const totalStock = sourceVariants.length
      ? sourceVariants.reduce((sum, variant) => sum + Number(variant?.stock || 0), 0)
      : Math.max(0, Number(product.stock || 0));

    return [
      {
        size: "",
        price: Number(defaultSourceVariant?.price || product.price || 0),
        discountPrice: Number(defaultSourceVariant?.discountPrice || product.oldPrice || 0),
        stock: Number(totalStock || 0),
        sku: buildVariantSku(product.slug, "STD"),
        isDefault: true,
        isActive: defaultSourceVariant?.isActive !== false,
      },
    ];
  }

  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants.map((variant, variantIndex) => {
      const normalizedSize = String(variant.size || "M").trim().toUpperCase();

      return {
      size: normalizedSize,
      price: Number(variant.price || 0),
      discountPrice: Number(variant.discountPrice || product.oldPrice || 0),
      stock: Number(variant.stock || 0),
      sku: buildVariantSku(product.slug, normalizedSize),
      isDefault: Boolean(variant.isDefault ?? variantIndex === 0),
      isActive: typeof variant.isActive === "boolean" ? variant.isActive : true,
    };
    });
  }

  // Auto-create 4 variants so all products share the same shape.
  const basePrice = Number(product.price || 0);
  const totalStock = Math.max(0, Number(product.stock || 0));
  const sStock = Math.floor(totalStock * 0.2);
  const mStock = Math.floor(totalStock * 0.4);
  const lStock = Math.floor(totalStock * 0.25);
  const xlStock = Math.max(0, totalStock - sStock - mStock - lStock);

  return [
    {
      size: "S",
      price: Number(Math.max(0, basePrice - 6)),
      discountPrice: Number(product.oldPrice || 0),
      stock: sStock,
      sku: buildVariantSku(product.slug, "S"),
      isDefault: true,
      isActive: true,
    },
    {
      size: "M",
      price: Number(Math.max(0, basePrice)),
      discountPrice: Number(product.oldPrice || 0),
      stock: mStock,
      sku: buildVariantSku(product.slug, "M"),
      isDefault: false,
      isActive: true,
    },
    {
      size: "L",
      price: Number(Math.max(0, basePrice + 8)),
      discountPrice: Number(product.oldPrice || 0),
      stock: lStock,
      sku: buildVariantSku(product.slug, "L"),
      isDefault: false,
      isActive: true,
    },
    {
      size: "XL",
      price: Number(Math.max(0, basePrice + 16)),
      discountPrice: Number(product.oldPrice || 0),
      stock: xlStock,
      sku: buildVariantSku(product.slug, "XL"),
      isDefault: false,
      isActive: true,
    },
  ];
};

const STOCK_POOL = [20, 22, 25, 27, 30, 34, 38, 41, 45, 50];
const DISCOUNT_PERCENT_POOL = [10, 12, 15, 18, 20, 25, 30, 35, 40, 50, 60, 70];

const pickRandomStock = () => STOCK_POOL[Math.floor(Math.random() * STOCK_POOL.length)] || 20;
const pickRandomDiscountPercent = () => DISCOUNT_PERCENT_POOL[Math.floor(Math.random() * DISCOUNT_PERCENT_POOL.length)] || 20;

const CATEGORY_MEDIUM_PREMIUM_PRICES = {
  "house-plants": [49, 56, 63, 71, 79],
  "potter-plants": [38, 44, 49, 56, 63],
  seeds: [24, 28, 32, 36, 40],
  "small-plants": [42, 48, 55, 62, 69],
  "big-plants": [149, 169, 189, 219, 249],
  succulents: [34, 39, 45, 51, 58],
  terrariums: [89, 99, 119, 129, 149],
  gardening: [35, 41, 47, 53, 60],
  accessories: [39, 45, 52, 59, 66],
};

const toDeterministicNumber = (value) =>
  String(value || "")
    .split("")
    .reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 3), 0);

const computeComparePriceFromPercent = (price, discountPercent) => {
  const safePrice = Math.max(1, Number(price || 0));
  const safePercent = Math.max(10, Math.min(70, Number(discountPercent || 20)));
  const multiplier = 1 / (1 - safePercent / 100);
  return Math.round(safePrice * multiplier);
};

const splitStockAcrossSizes = (totalStock) => {
  const safeTotal = Math.max(20, Math.min(50, Number(totalStock || 20)));
  const distributionTemplates = [
    [0.22, 0.28, 0.25, 0.25],
    [0.18, 0.34, 0.26, 0.22],
    [0.24, 0.27, 0.23, 0.26],
    [0.2, 0.31, 0.29, 0.2],
  ];

  const hash = toDeterministicNumber(`stock-${safeTotal}`);
  const selectedTemplate = distributionTemplates[hash % distributionTemplates.length];

  const bucketKeys = ["S", "M", "L", "XL"];
  const buckets = {
    S: Math.max(2, Math.floor(safeTotal * selectedTemplate[0])),
    M: Math.max(3, Math.floor(safeTotal * selectedTemplate[1])),
    L: Math.max(3, Math.floor(safeTotal * selectedTemplate[2])),
    XL: Math.max(2, Math.floor(safeTotal * selectedTemplate[3])),
  };

  let used = buckets.S + buckets.M + buckets.L + buckets.XL;
  let remainder = Math.max(0, safeTotal - used);

  while (remainder > 0) {
    const key = bucketKeys[(hash + remainder) % bucketKeys.length];
    buckets[key] += 1;
    remainder -= 1;
  }

  if (used > safeTotal) {
    let toRemove = used - safeTotal;
    const removalOrder = ["XL", "S", "L", "M"];
    for (const key of removalOrder) {
      while (toRemove > 0 && buckets[key] > 2) {
        buckets[key] -= 1;
        toRemove -= 1;
      }
      if (toRemove <= 0) break;
    }
  }

  return {
    S: buckets.S,
    M: buckets.M,
    L: buckets.L,
    XL: buckets.XL,
  };
};

const splitStockAcrossUnits = (totalStock, units) => {
  const safeTotal = Math.max(20, Math.min(50, Number(totalStock || 20)));
  const safeUnits = Array.isArray(units) && units.length > 0 ? units : ["500 g", "1 kg", "2 kg"];
  const buckets = Object.fromEntries(safeUnits.map((unit) => [unit, 0]));
  const count = safeUnits.length;

  const base = Math.floor(safeTotal / count);
  let remainder = safeTotal - base * count;

  for (const unit of safeUnits) {
    buckets[unit] = base;
  }

  let cursor = toDeterministicNumber(`units-${safeTotal}-${safeUnits.join("|")}`) % count;
  while (remainder > 0) {
    const unit = safeUnits[cursor % count];
    buckets[unit] += 1;
    remainder -= 1;
    cursor += 1;
  }

  return buckets;
};

const buildCatalogPricingProfile = (product, categorySlug, productIndex) => {
  const categoryPriceList = CATEGORY_MEDIUM_PREMIUM_PRICES[categorySlug] || [39, 45, 52, 58, 66];
  const hash = toDeterministicNumber(product.slug || product.name || `${categorySlug}-${productIndex}`);
  const selectedBasePrice = Number(categoryPriceList[(hash + productIndex) % categoryPriceList.length] || 39);
  const stock = pickRandomStock();
  const discountPercent = pickRandomDiscountPercent();

  if (categorySlug === "accessories") {
    const oldPrice = computeComparePriceFromPercent(selectedBasePrice, discountPercent);
    return {
      ...product,
      price: selectedBasePrice,
      discountPercent,
      oldPrice,
      stock,
      variants: [
        {
          size: "",
          price: selectedBasePrice,
          stock,
          isDefault: true,
          discountPrice: oldPrice,
        },
      ],
    };
  }

  if (categorySlug === "gardening") {
    const unitSets = [
      ["250 g", "500 g", "1 kg"],
      ["500 g", "1 kg", "2 kg"],
      ["1 kg", "2 kg", "5 kg"],
      ["2 kg", "5 kg", "10 kg"],
      ["500 g", "1 kg", "2 kg", "5 kg"],
    ];
    const selectedUnits = unitSets[(hash + productIndex) % unitSets.length];
    const unitWeights = {
      "250 g": 0.25,
      "500 g": 0.5,
      "1 kg": 1,
      "2 kg": 2,
      "5 kg": 5,
      "10 kg": 10,
    };
    const stockSplit = splitStockAcrossUnits(stock, selectedUnits);
    const defaultUnit = selectedUnits[(hash + productIndex * 2) % selectedUnits.length];
    const basePerKgPrice = Math.max(8, Number(selectedBasePrice || 35));

    const variants = selectedUnits.map((unit) => {
      const weight = unitWeights[unit] || 1;
      const rawPrice = Math.round(basePerKgPrice * weight);
      const price = Math.max(6, rawPrice);
      return {
        size: unit,
        price,
        stock: stockSplit[unit],
        isDefault: unit === defaultUnit,
        discountPrice: computeComparePriceFromPercent(price, discountPercent),
      };
    });

    const defaultVariant = variants.find((variant) => variant.isDefault) || variants[0];
    const oldPrice = computeComparePriceFromPercent(defaultVariant.price, discountPercent);

    return {
      ...product,
      price: selectedBasePrice,
      discountPercent,
      oldPrice,
      stock,
      variants,
    };
  }

  const stockSplit = splitStockAcrossSizes(stock);
  const sizeOrder = ["S", "M", "L", "XL"];
  const defaultSize = sizeOrder[(hash + productIndex) % sizeOrder.length];
  const variants = [
    {
      size: "S",
      price: Number(Math.round(selectedBasePrice * 0.88)),
      stock: stockSplit.S,
      isDefault: defaultSize === "S",
    },
    {
      size: "M",
      price: Number(Math.round(selectedBasePrice)),
      stock: stockSplit.M,
      isDefault: defaultSize === "M",
    },
    {
      size: "L",
      price: Number(Math.round(selectedBasePrice * 1.2)),
      stock: stockSplit.L,
      isDefault: defaultSize === "L",
    },
    {
      size: "XL",
      price: Number(Math.round(selectedBasePrice * 1.35)),
      stock: stockSplit.XL,
      isDefault: defaultSize === "XL",
    },
  ].map((variant) => ({
    ...variant,
    discountPrice: computeComparePriceFromPercent(variant.price, discountPercent),
  }));
  const defaultVariant = variants.find((variant) => variant.isDefault) || variants[0];
  const oldPrice = computeComparePriceFromPercent(defaultVariant.price, discountPercent);

  return {
    ...product,
    price: selectedBasePrice,
    discountPercent,
    oldPrice,
    stock,
    variants,
  };
};

const resolveSeedImage = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;

  const withoutPublicPrefix = raw.replace(/^public[\\/]/i, "").replace(/\\/g, "/");
  if (!withoutPublicPrefix) return "";
  return withoutPublicPrefix.startsWith("/") ? withoutPublicPrefix : `/${withoutPublicPrefix}`;
};

const buildProducts = (categories) => {
  const categoryMap = Object.fromEntries(categories.map((category) => [category.slug, category._id]));
  const rows = [];

  for (const [categorySlug, products] of Object.entries(PRODUCTS_BY_CATEGORY)) {
    const categoryId = categoryMap[categorySlug];
    if (!categoryId) {
      throw new Error(`Missing category in DB: ${categorySlug}`);
    }

    for (const [index, product] of products.entries()) {
      const catalogProduct = buildCatalogPricingProfile(product, categorySlug, index);

      const resolvedImages = Array.isArray(catalogProduct.image)
        ? catalogProduct.image
        : Array.isArray(catalogProduct.images)
          ? catalogProduct.images
          : [catalogProduct.image];
      const sanitizedImages = resolvedImages
        .map((item) => resolveSeedImage(item))
        .filter(Boolean);
      const primaryImage = sanitizedImages[0] || "";
      const variants = normalizeVariantsForProduct(catalogProduct, categorySlug);
      const defaultVariant = variants.find((variant) => variant.isDefault) || variants[0];
      const totalVariantStock = variants.reduce((sum, variant) => sum + Number(variant.stock || 0), 0);

      rows.push({
        name: catalogProduct.name,
        slug: catalogProduct.slug,
        sku: `GM-${categorySlug.replace(/-/g, "").slice(0, 4).toUpperCase()}-${String(index + 1).padStart(3, "0")}`,
        categorySlug,
        category: categoryId,
        description: catalogProduct.description,
        shortDescription: catalogProduct.description,
        price: Number(defaultVariant?.price || catalogProduct.price || 0),
        oldPrice: catalogProduct.oldPrice,
        comparePrice: catalogProduct.oldPrice,
        discountPercent: Number(catalogProduct.discountPercent || 0),
        stock: Number(totalVariantStock || catalogProduct.stock || 0),
        lowStockThreshold: 8,
        image: primaryImage,
        images: sanitizedImages,
        variants,
        isFeatured: Boolean(catalogProduct.isFeatured),
        isBestSeller: Boolean(catalogProduct.isFeatured),
        status: "active",
        isActive: true,
        tags: [CATEGORY_SLUG_TO_NAME[categorySlug], "greenmind"],
      });
    }
  }

  validateSeedIntegrity(rows);
  return rows;
};

const REVIEWER_NAMES = [
  "Murad Suleymanov",
  "Aysel Mammadova",
  "Kamran Aliyev",
  "Leyla Hasanli",
  "Nigar Rasulova",
  "Farid Huseynov",
  "Rashad Karimov",
  "Gunel Abbasova",
  "Tural Ismayilov",
  "Zahra Ahmadli",
  "Emma Johnson",
  "Daniel Carter",
  "Michael Brown",
  "Olivia Wilson",
  "Ethan Miller",
  "Sophia Davis",
  "Noah Anderson",
  "Mia Thompson",
  "Liam Walker",
  "Chloe Harris",
  "Ivan Smirnov",
  "Olga Morozova",
  "Sofia Petrova",
  "Dmitry Volkov",
  "Anastasia Orlova",
  "Sergey Kuznetsov",
  "Nikita Romanov",
  "Alina Belova",
  "Kenji Sato",
  "Amira Hassan",
  "Luca Bianchi",
  "Diego Martinez",
];

const REVIEW_RATINGS = [5, 4.5, 4, 3.5, 4.5, 5, 4, 3.5, 4.5, 4, 5, 4];

const REVIEW_COMMENTS = [
  "Cücərməsi yaxşı oldu, toxumlar təzə idi.",
  "Good seed quality, fast delivery.",
  "Упаковка аккуратная, семена нормальные.",
  "Expected a bit more, but overall good germination.",
  "Qiymətinə görə dəyər, nəticə məni razı saldı.",
  "Sprouted in a few days, very happy with the result.",
  "Всё выросло ровно, без проблем.",
  "Packaging was neat and moisture-proof.",
  "Ürəyi elədi, çox bəyəndim, yenidən alaram.",
  "Some seeds were slower, but final growth was fine.",
  "Dostumun məsləhəti ilə aldım, doğru seçim imiş.",
  "Fresh seeds, strong seedlings, worth it.",
  "Доставка быстрая, качество хорошее.",
  "Cücərməsi orta idi, amma ümumilikdə yaxşıdır.",
  "Nice value pack for home garden use.",
  "Bir neçə gündə ilk nəticəni gördüm.",
  "Çox bəyəndim, keyfiyyəti yaxşıdır.",
  "Ürəyi elədi, yenə alaram.",
  "Fast delivery, product looks premium.",
  "Смотрится красиво, качество хорошее.",
  "Pis deyil, amma biraz baha idi.",
  "Healthy plant, arrived in good condition.",
  "Bitki sağlam gəldi, qablaşdırma da səliqəli idi.",
  "Looks exactly like photos, very satisfied.",
  "Доставили вовремя, всё в хорошем состоянии.",
  "Top quality material, feels durable.",
  "Məhsul premium görünür, ev dekoruna çox yaraşdı.",
  "Leaves were fresh and vibrant on arrival.",
  "Размер подошел идеально, доволен покупкой.",
  "Great value for this quality level.",
  "Sifariş tez çatdı, məhsul gözlədiyimdən yaxşıdır.",
  "The pot finish is clean and elegant.",
  "В реальности выглядит даже лучше, чем на фото.",
  "Stock was fresh and easy to use.",
  "Çatdırılma sürətli idi, məhsul problemsiz gəldi.",
  "Very happy with the build and packaging.",
  "Качество на уровне, рекомендую.",
  "Uzun müddətdir istifadə edirəm, nəticəsi yaxşıdır.",
  "Beautiful texture and healthy roots.",
  "Цена немного выше, но качество оправдывает.",
];

const toSeedNumber = (value) =>
  String(value || "")
    .split("")
    .reduce((sum, ch, index) => sum + ch.charCodeAt(0) * (index + 1), 0);

const pickUniqueIndices = (length, count, seed) => {
  const targetCount = Math.max(1, Math.min(count, length));
  const picked = [];
  const used = new Set();
  let cursor = seed % length;

  while (picked.length < targetCount) {
    if (!used.has(cursor)) {
      used.add(cursor);
      picked.push(cursor);
    }

    cursor = (cursor + 7 + picked.length) % length;
  }

  return picked;
};

const buildReviewsForProduct = (product, productIndex) => {
  const seedNumber = toSeedNumber(`${product.slug || product.name || product._id}-${productIndex}`);
  const reviewCount = 3 + (seedNumber % 2); // 3 or 4 reviews
  const baseDate = new Date("2026-03-25T10:00:00.000Z").getTime();
  const nameIndices = pickUniqueIndices(REVIEWER_NAMES.length, reviewCount, seedNumber * 11 + productIndex * 17);
  const commentIndices = pickUniqueIndices(REVIEW_COMMENTS.length, reviewCount, seedNumber * 13 + productIndex * 19);

  const rows = [];
  for (let i = 0; i < reviewCount; i += 1) {
    const nameIdx = nameIndices[i % nameIndices.length];
    const commentIdx = commentIndices[i % commentIndices.length];
    const ratingIdx = (seedNumber * 7 + i * 5 + productIndex * 3) % REVIEW_RATINGS.length;

    rows.push({
      product: product._id,
      user: null,
      name: REVIEWER_NAMES[nameIdx],
      email: "",
      title: "",
      rating: REVIEW_RATINGS[ratingIdx],
      comment: REVIEW_COMMENTS[commentIdx],
      status: "approved",
      createdAt: new Date(baseDate - (productIndex * 5 + i + 1) * 86400000),
      updatedAt: new Date(baseDate - (productIndex * 5 + i + 1) * 86400000),
    });
  }

  return rows;
};

const seedReviewsForAllProducts = async (insertedProducts) => {
  const productIds = insertedProducts.map((item) => item._id);

  if (productIds.length === 0) {
    return { productsCount: 0, reviewsCount: 0 };
  }

  await Review.deleteMany({ product: { $in: productIds } });

  const reviewDocs = insertedProducts.flatMap((product, index) => buildReviewsForProduct(product, index));
  if (reviewDocs.length === 0) {
    return { productsCount: 0, reviewsCount: 0 };
  }

  await Review.insertMany(reviewDocs, { ordered: true });
  return { productsCount: insertedProducts.length, reviewsCount: reviewDocs.length };
};

const productsSeed = async (ProductModel = Product, categoriesInput = null) => {
  const categories = categoriesInput || (await Category.find({ slug: { $in: Object.keys(CATEGORY_SLUG_TO_NAME) } }));
  const products = buildProducts(categories);

  // Full reseed: clear product reviews first so stale/orphaned reviews don't survive between runs.
  await Review.deleteMany({});
  await ProductModel.deleteMany({});
  const inserted = await ProductModel.insertMany(products, { ordered: true });
  const reviewsSummary = await seedReviewsForAllProducts(inserted);

  console.log(`[products.seed] Deleted old products and inserted ${inserted.length} products.`);
  console.log("[products.seed] Distribution: 5 products per category across 9 categories.");
  console.log(
    `[products.seed] Seeded ${reviewsSummary.reviewsCount} reviews across ${reviewsSummary.productsCount} products.`
  );

  return inserted;
};

module.exports = productsSeed;

if (require.main === module) {
  (async () => {
    try {
      await connectDb();
      const inserted = await productsSeed(Product);
      console.log(`[products.seed] Success. Total inserted: ${inserted.length}`);
      process.exit(0);
    } catch (error) {
      console.error("[products.seed] Failed to seed products.");
      console.error(error);
      process.exit(1);
    }
  })();
}
