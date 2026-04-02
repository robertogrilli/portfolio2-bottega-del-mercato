import { fal } from "@fal-ai/client";
import { writeFile } from "fs/promises";
import { mkdirSync } from "fs";

fal.config({ credentials: process.env.FAL_KEY });
const IMG_DIR = "./img";
mkdirSync(IMG_DIR, { recursive: true });

const fixes = [
  {
    id: "carciofi-romana",
    file: "carciofi-romana.jpg",
    prompt: "A plate of carciofi alla romana — whole artichokes braised and stewed until very tender, dark olive-green in color, swimming in a pool of fragrant olive oil with wild mint (mentuccia) and garlic, served in a white ceramic bowl, on a wooden table in a Roman trattoria, warm natural side light, soft and yielding texture visible, distinctly different from fried artichokes — these are braised and moist, authentic Roman cucina, food photography with warm tones"
  },
  {
    id: "mozzarella-bufala",
    file: "mozzarella-bufala.jpg",
    prompt: "A fresh mozzarella di bufala on a white plate — a large ivory-white ball of buffalo mozzarella torn open revealing its soft creamy interior, surrounded by halved cherry tomatoes, a generous drizzle of golden extra virgin olive oil, fresh basil leaves on top, a few grains of sea salt, on a marble surface in a bright Italian kitchen, fresh and simple presentation, natural daylight, food photography with clean bright tones"
  },
  {
    id: "pasta-ceci-fix",
    file: "pasta-ceci.jpg",
    prompt: "A deep ceramic bowl of pasta e ceci — a thick rustic soup of small mixed pasta shapes and soft chickpeas in a golden-brown broth, drizzled with a few drops of warm amber-colored extra virgin olive oil (not green, not bright — warm golden brown olive oil), a sprig of fresh rosemary on top, coarse black pepper, a piece of crusty bread on the side, on a worn wooden table in a Roman trattoria, warm autumn light, winter comfort food, food photography with warm earth tones, no green oil"
  },
  {
    id: "verdure-grigliate",
    file: "verdure-grigliate.jpg",
    prompt: "A plate of verdure grigliate — grilled vegetables arranged on a white ceramic plate: thick slices of zucchini with charred grill marks, halved eggplant slices dark and caramelized, strips of red and yellow bell peppers lightly charred, a drizzle of olive oil, fresh parsley, coarse salt, on a wooden table in an Italian trattoria, warm natural side light, colorful and rustic, authentic Italian side dish, food photography with warm Mediterranean tones"
  },
  {
    id: "insalata-mista",
    file: "insalata-mista.jpg",
    prompt: "A simple fresh insalata mista in a white bowl — mixed green salad with lettuce leaves, sliced ripe tomatoes, thin cucumber rounds, a few black olives, dressed with olive oil and white wine vinegar, on a wooden table in a casual Italian trattoria, bright natural daylight, simple and honest presentation, refreshing summer salad, food photography with fresh bright tones"
  },
  {
    id: "panna-cotta",
    file: "panna-cotta.jpg",
    prompt: "A single panna cotta on a small white plate — a pale ivory cream pudding that has been unmolded and sits perfectly, topped with a glossy dark red forest berry coulis (mixed berries — raspberries, blueberries) drizzled over the top and pooling on the plate, the dessert is smooth and slightly jiggly looking, elegant and simple, on a white marble surface, soft diffused natural light, classic Italian dessert, food photography with clean elegant tones"
  },
  {
    id: "vino-rosso",
    file: "vino-rosso.jpg",
    prompt: "A glass of deep ruby red house wine on a worn wooden table in a small Roman trattoria, the wine glows warmly in the candlelight, a simple unlabeled glass carafe of red wine in the background, rustic ceramic bread plate visible, warm tungsten light, authentic Italian osteria atmosphere, food and drink photography with warm amber tones"
  },
  {
    id: "vino-bianco",
    file: "vino-bianco.jpg",
    prompt: "A glass of pale golden white wine (Frascati) on a marble counter in an Italian trattoria, the wine is clear and bright with tiny condensation droplets on the outside of the glass, a simple ceramic carafe of white wine in the background, warm natural light, a piece of bread visible, fresh and inviting, Roman osteria atmosphere, food photography with warm light tones"
  },
  {
    id: "birra",
    file: "birra.jpg",
    prompt: "A single 33cl bottle of Italian craft beer with a golden label, slightly sweating with condensation, next to a full glass with a foamy white head, on a wooden counter of a Roman market trattoria, warm ambient light, casual Italian bar atmosphere, authentic and unpretentious, food and drink photography with warm tones"
  },
  {
    id: "acqua",
    file: "acqua.jpg",
    prompt: "A 750ml glass bottle of Italian mineral water (sparkling) on a white tablecloth, with a simple drinking glass filled with clear sparkling water and ice, lemon slice on the rim, on a restaurant table, clean and fresh, natural daylight, minimal and elegant, Italian trattoria table setting, food photography with clean bright tones"
  },
  {
    id: "caffe",
    file: "caffe.jpg",
    prompt: "A small white espresso cup on a white saucer with a tiny spoon, filled with a perfect Italian espresso — dark brown crema on top, on a marble bar counter, a single sugar packet on the saucer, a small glass of water alongside, warm morning light, authentic Roman bar atmosphere, classic Italian caffè experience, food photography with warm tones"
  },
  {
    id: "digestivi",
    file: "digestivi.jpg",
    prompt: "Three small shot glasses on a wooden tray — one with dark brown amaro liqueur, one with bright yellow limoncello, one with clear grappa, on a wooden counter of an Italian trattoria at the end of a meal, warm candlelight, rustic and inviting, the glasses are simple and unpretentious, an authentic Italian after-dinner ritual, food and drink photography with warm dark moody tones"
  }
];

console.log(`\n🔧 GENERATING ${fixes.length} CORRECTION IMAGES...\n`);

for (const dish of fixes) {
  const outPath = `${IMG_DIR}/${dish.file}`;
  console.log(`  ⏳ ${dish.id}...`);
  try {
    const result = await fal.subscribe("fal-ai/flux-2-pro", {
      input: {
        prompt: dish.prompt,
        image_size: "landscape_4_3",
        safety_tolerance: "5",
        enable_safety_checker: false
      },
      logs: false
    });
    const imageUrl = result.data.images[0].url;
    const resp = await fetch(imageUrl);
    const buffer = Buffer.from(await resp.arrayBuffer());
    await writeFile(outPath, buffer);
    console.log(`  ✅ ${dish.id} → ${outPath} (${(buffer.length / 1024).toFixed(0)}KB)`);
  } catch (err) {
    console.error(`  ❌ ${dish.id} FAILED:`, err.message || err);
  }
}

console.log(`\n✅ All corrections done!\n`);
