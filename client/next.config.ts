import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "i.pinimg.com",
      },
      {
        protocol: "https",
        hostname: "www.parkseed.com",
      },
      {
        protocol: "https",
        hostname: "allaboutplanties.com",
      },
      {
        protocol: "https",
        hostname: "gardengoodsdirect.com",
      },
      {
        protocol: "https",
        hostname: "www.plantvine.com",
      },
      {
        protocol: "https",
        hostname: "i.etsystatic.com",
      },
      {
        protocol: "https",
        hostname: "www.livelyroot.com",
      },
      {
        protocol: "https",
        hostname: "www.myhomenature.com",
      },
      {
        protocol: "https",
        hostname: "promisesupply.ca",
      },
      {
        protocol: "https",
        hostname: "www.maxifleur-artificial-plants.co.uk",
      },
      {
        protocol: "https",
        hostname: "green-bubble.com",
      },
      {
        protocol: "https",
        hostname: "www.dahingplants.com",
      },
      {
        protocol: "https",
        hostname: "growurban.uk",
      },
      {
        protocol: "https",
        hostname: "www.nurserywarehouse.com.au",
      },
      {
        protocol: "https",
        hostname: "www.succulentsdepot.com",
      },
      {
        protocol: "https",
        hostname: "www.gardens4you.ie",
      },
      {
        protocol: "https",
        hostname: "theurbanbotanist.co.uk",
      },
      {
        protocol: "https",
        hostname: "www.mitre10.com.au",
      },
      {
        protocol: "https",
        hostname: "m.media-amazon.com",
      }
    ],
  },
};

export default nextConfig;
