import { fal } from "@fal-ai/client";
import { writeFile } from "fs/promises";

fal.config({ credentials: process.env.FAL_KEY });

const prompt = `Wide cinematic photograph of the interior of a small authentic Roman market trattoria, shot at dusk from a low angle. A rustic open kitchen visible in the background through a pass-through window, warm tungsten light glowing from inside the kitchen, a chef's silhouette partially visible. The foreground is a worn wooden table with a half-eaten plate of pasta, a glass of red wine, and a flickering candle casting a warm pool of light. The bottom third of the image is very dark — deep shadow, almost black — so that white text can be placed over it. The upper portion is rich with warm amber and ochre tones, the texture of old plaster walls, hanging copper pots, garlic braids. The atmosphere is intimate, authentic, lived-in. A market stall setting, not a fancy restaurant. 16:9 cinematic aspect ratio, shallow depth of field, film grain, warm color grading, dark moody tones in the lower half`;

console.log("Generating hero image...");

const result = await fal.subscribe("fal-ai/flux-pro/v1.1", {
  input: {
    prompt,
    image_size: "landscape_16_9",
    safety_tolerance: "5",
    enable_safety_checker: false
  },
  logs: false
});

const url = result.data.images[0].url;
const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
await writeFile("./img/hero.jpg", buf);
console.log(`✅ Hero saved: ./img/hero.jpg (${(buf.length/1024).toFixed(0)}KB)`);
