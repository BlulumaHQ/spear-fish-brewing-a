// Every fact on this site comes from the client's old preview (legacy branch: src/data/beers.ts,
// src/data/menu.ts, About, Footer), which was copied from spearfishbrewing.com.
// No reviews, no invented numbers. Change facts here, never in the pages.

export const FACTS = {
  name: "Spearfish Brewing Company",
  short: "Spearfish Brewing",
  tagline: "Black Hills Craft Beer",
  intro: "A modern brewery and taproom located downtown Spearfish, South Dakota.",
  street: "741 N Main St Suite 130",
  city: "Spearfish, SD 57783",
  phone: "605-717-6999",
  phoneHref: "tel:+16057176999",
  email: "hailey@spearfishbrewing.com",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=741+N+Main+St+Suite+130+Spearfish+SD+57783",
  shopUrl: "https://spearfish-brewing.square.site/",
  facebook: "https://www.facebook.com/spearfishbrewing",
  instagram: "https://www.instagram.com/spearfishbrewing",
  taps: 16,
  seating: "Indoor and outdoor seating",
  vision:
    "The vision of Spearfish Brewing is to brew American beer styles that appeal to all beer drinkers. We want to create beers for those who appreciate the clean, crisp flavor of domestic light lagers and hop-head craft fanatics alike.",
  brewery:
    "Our brewery features South Dakota's first horizontal lagering tanks and a three-stage reverse osmosis water filtration system that allow us to create clean award-winning lagers.",
  brewmaster: {
    name: "Nathan Venner",
    line: "Our brewmaster, Nathan Venner, is a Pierre native. He started his professional brewing career in Laramie, Wyoming at the Altitude Chophouse, then took on the brewmaster position at the Lander Brewing Company.",
  },
  kitchen: {
    title: "SBC Kitchen",
    line: "Paninis, flatbreads, wings, nachos & more",
    body: "A flavorful pub menu built for sharing with friends and family. Available to-go.",
  },
};

/** Opening hours. Spearfish is on Mountain Time. 0 = Sunday. [open hour, close hour] 24h. */
export const HOURS: { days: string; open: string; close: string }[] = [
  { days: "Sun – Thu", open: "11am", close: "10pm" },
  { days: "Fri – Sat", open: "11am", close: "11pm" },
];
export const HOURS_BY_DAY: [number, number][] = [
  [11, 22], [11, 22], [11, 22], [11, 22], [11, 22], [11, 23], [11, 23],
];
export const TIMEZONE = "America/Denver";

/** Open now? Uses Spearfish time. */
export function openState(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TIMEZONE, weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(now);
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.find((p) => p.type === "weekday")!.value);
  const h = Number(parts.find((p) => p.type === "hour")!.value) + Number(parts.find((p) => p.type === "minute")!.value) / 60;
  const [o, c] = HOURS_BY_DAY[wd]!;
  const open = h >= o && h < c;
  const fmt = (x: number) => (x === 12 ? "12pm" : x > 12 ? `${x - 12}pm` : `${x}am`);
  return { open, hour: h, label: open ? `Open now · until ${fmt(c)}` : h < o ? `Opens today at ${fmt(o)}` : `Closed · opens ${fmt(HOURS_BY_DAY[(wd + 1) % 7]![0])} tomorrow` };
}

export type Beer = { name: string; style: string; abv: number; note: string; award?: string; color: string; family: "light" | "gold" | "amber" | "dark" | "sour" | "hazy" | "clear" };

/** A selection from the client's own list. color = what the beer looks like in the glass (for drawings only). */
export const BEERS: Beer[] = [
  { name: "Venner Beer", style: "Premium Light Lager", abv: 4.2, note: "Light golden color, sweet malty aroma, and subtle herbal notes. Crisp, clean, and complex.", color: "#F2D46B", family: "light" },
  { name: "Copper Midge", style: "American Amber Lager", abv: 5.4, note: "Glowing copper color, toasted malt and caramel sweetness on the palate, gentle floral hop finish.", award: "2023 GABF Gold", color: "#B8561F", family: "amber" },
  { name: "Festbier", style: "German Strong Lager", abv: 7.1, note: "This classic German strong lager is brewed with traditional German grains and hops.", award: "2020 US Beer Open Gold", color: "#DE9A2E", family: "gold" },
  { name: "Termes Beer", style: "American Wheat", abv: 5.7, note: "Hazy pale gold with white head, sweet malt and bread flavors, medium body, soft mouthfeel.", color: "#EBC55A", family: "hazy" },
  { name: "Thiol By Combat", style: "Hazy IPA", abv: 6, note: "Hazy IPA with thiolized yeast bringing tropical fruit flavors & aromas to this hop-heavy beer.", color: "#E8B847", family: "hazy" },
  { name: "Bobcat Logic", style: "Kettle Sour", abv: 6.4, note: "Fermented with lactobacillus, dry with strong lemon tartness, flavors of lemon, alcohol, and champagne.", award: "2020 US Beer Open Gold", color: "#F0DA7A", family: "sour" },
  { name: "ADVENTUREPANTS!", style: "Double IPA", abv: 10.2, note: "Huge American hop additions! Golden with hop haze, funky pineapple and tropical fruit hop aroma, boozy.", award: "2020 US Beer Open Gold", color: "#D98F22", family: "gold" },
  { name: "The Inferno", style: "Chili Ale", abv: 5.7, note: "Inspired by Terry Peak's Historic Inferno Bar: blackberry sweetness followed by heat from Habanero, Serrano & Poblano peppers.", color: "#8E2A2A", family: "amber" },
  { name: "Big Bird Bones", style: "Barrel-Aged Imperial Stout", abv: 16.5, note: "Our Bird Bones Imperial Stout aged in malted whiskey barrels for 6 months, then blended. Smooth, lightly carbonated & bold.", color: "#1E120B", family: "dark" },
  { name: "Chinook Water", style: "Non-Alcoholic Hop Water", abv: 0, note: "Our house-made sparkling hop water w/ Chinook & other rotating hops. 0% ABV & available to any age.", color: "#EEF2E4", family: "clear" },
];

export const AWARDS: { beer: string; award: string; medal: "gold" | "silver" | "bronze" | "top" }[] = [
  { beer: "Spearfish Brewing", award: "Brewery of the Year Top Ten, 2020 US Beer Open Championships", medal: "top" },
  { beer: "Copper Midge", award: "2023 Great American Beer Festival Gold (Kellerbier or Zwickelbier)", medal: "gold" },
  { beer: "The Hills Have Ryes", award: "2024 World Beer Cup Silver (Rye Beer)", medal: "silver" },
  { beer: "The Hills Have Ryes", award: "2023 World Beer Cup Gold (Rye Beer)", medal: "gold" },
  { beer: "The Hills Have Ryes", award: "2024 US Beer Open Championship Gold (Rye Beer)", medal: "gold" },
  { beer: "Thiol by Combat", award: "2024 International Beer Awards Silver (Hazy or Juicy Strong Pale Ale)", medal: "silver" },
  { beer: "Aggressive Goat", award: "2024 US Beer Open Championship Gold (Strong Bock)", medal: "gold" },
  { beer: "Bird Bones", award: "2021 Great American Beer Festival Bronze (Imperial Stout)", medal: "bronze" },
  { beer: "Termes Beer", award: "2019 Great American Beer Festival Bronze (American-Style Wheat Beer)", medal: "bronze" },
];
/** Number of awards in the client's full archive (legacy src/data/beers.ts → fullAwards). */
export const AWARD_ARCHIVE_COUNT = 27;

export const MENU: { name: string; price: string; note: string }[] = [
  { name: "Pretzel Bites", price: "$12", note: "German pretzel bites from Anke's Bakery in Belle Fourche, salted, with white queso & stone-ground mustard." },
  { name: "Cheese Curds", price: "$11", note: "Breaded white cheddar curds with chipotle ranch." },
  { name: "Paninis", price: "$14", note: "Italian, Cuban, Smoked Turkey Bacon or Pappy John's on sourdough, with kettle chips & a pickle." },
  { name: "Flatbreads", price: "$10–14", note: "Cheese, Pepperoni, The Balboa, Buffalo or Pickle. Gluten-free crust +$3." },
  { name: "Wings", price: "$12", note: "8 bone-in, with BBQ, Garlic Parmesan, Sweet Chili Gochujang, Classic Buffalo or dry rub." },
  { name: "Nachos", price: "$14 / $20", note: "Chicken or pulled pork, queso, house pico, sour cream & jalapeños." },
];

export const NAV = [
  { href: "/beers", label: "Beers" },
  { href: "/menu", label: "SBC Kitchen" },
  { href: "/about", label: "About" },
  { href: "/contact-us", label: "Contact" },
];
