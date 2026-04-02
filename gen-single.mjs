import { fal } from "@fal-ai/client";
import { writeFile } from "fs/promises";

fal.config({ credentials: process.env.FAL_KEY });

const dish = {
  id: "parmigiana-melanzane",
  file: "./img/parmigiana-melanzane.jpg",
  prompt: "A rustic slice of parmigiana di melanzane on a small white ceramic plate — layers of fried aubergine, thick tomato sauce, melted mozzarella and grated parmigiano visible in cross-section, the top is golden-brown and slightly crispy with caramelized edges, a basil leaf on top, a pool of tomato sauce on the plate, on a worn wooden table in a Roman trattoria, warm side light, homemade and hearty, not restaurant-perfect, authentic Italian comfort food, food photography with warm earth tones"
};

console.log(`Generating ${dish.id}...`);
const result = await fal.subscribe("fal-ai/flux-pro/v1.1", {
  input: {
    prompt: dish.prompt,
    image_size: "landscape_4_3",
    safety_tolerance: "5"
  },
  logs: false
});

const url = result.data.images[0].url;
const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
await writeFile(dish.file, buf);
console.log(`✅ Saved: ${dish.file} (${(buf.length/1024).toFixed(0)}KB)`);
