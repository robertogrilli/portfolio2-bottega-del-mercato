import { fal } from "@fal-ai/client";
import { writeFile, readFile } from "fs/promises";
import { existsSync, mkdirSync } from "fs";

// Config
fal.config({ credentials: process.env.FAL_KEY });
const IMG_DIR = "./img";
if (!existsSync(IMG_DIR)) mkdirSync(IMG_DIR, { recursive: true });

// Which batch to generate (pass as arg: node generate.mjs 0)
// Optional --force flag to overwrite existing images
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const force = process.argv.includes('--force');
const batchIndex = parseInt(args[0] || "0");

// ============================================================
// ALL DISHES — prompts written per-dish, trattoria style
// ============================================================
const dishes = [
  // === BATCH 0: I 5 iconici ===
  {
    id: "cacio-e-pepe",
    file: "cacio-e-pepe.jpg",
    prompt: "Overhead shot of a plate of tonnarelli cacio e pepe pasta on a rustic white ceramic plate, thick hand-cut pasta coated in creamy pecorino romano sauce with generous coarse black pepper visible, served on a worn wooden table in a Roman market trattoria, warm natural light from the side, breadcrumbs on the table, a glass of white wine slightly out of focus in the background, authentic Italian food photography, not styled or perfect, lived-in and real, shallow depth of field, warm golden tones"
  },
  {
    id: "carbonara",
    file: "carbonara.jpg",
    prompt: "Close-up three-quarter angle of rigatoni alla carbonara on a simple white plate, thick tubes of pasta coated in glossy egg yolk and pecorino cream, crispy pieces of guanciale scattered on top with visible rendered fat, fresh cracked black pepper, the plate sits on a scratched wooden counter of a small Roman kitchen, a chef's hand with a towel visible at the edge of frame, steam rising slightly, natural warm overhead light, authentic trattoria atmosphere, photojournalistic food photography, not overly styled"
  },
  {
    id: "amatriciana",
    file: "amatriciana.jpg",
    prompt: "A deep plate of bucatini all'amatriciana in a traditional white ceramic bowl, long hollow pasta tubes tangled and coated in rich red San Marzano tomato sauce with pieces of crispy golden guanciale, grated pecorino romano dusted on top, on a rustic wooden table with a checkered cloth napkin to the side, warm afternoon light streaming from a window, a half-empty bottle of red house wine behind, Roman trattoria setting, authentic and slightly messy, food photography with natural lighting and warm earth tones"
  },
  {
    id: "coda-vaccinara",
    file: "coda-vaccinara.jpg",
    prompt: "A hearty portion of coda alla vaccinara (Roman braised oxtail stew) in a deep terracotta bowl, fall-off-the-bone tender oxtail pieces in a rich dark tomato and celery sauce, glistening with rendered collagen, served with a piece of crusty bread on the side, on a heavy wooden table in a dim market eatery, warm tungsten light from above, a glass of robust red wine nearby, the dish looks home-cooked and generous, not refined, authentic Roman quinto quarto cuisine, photojournalistic style, warm dark moody tones"
  },
  {
    id: "carciofi-giudia",
    file: "carciofi-giudia.jpg",
    prompt: "A single carciofo alla giudia (Jewish-style fried artichoke) on a small white plate, the artichoke is twice-fried until deep golden brown and completely opened like a crispy flower with delicate leaves spread outward, lightly salted, lemon wedge on the side, served on a marble counter of a Roman market food stall, natural daylight, oil spots on parchment paper underneath, authentic street food feel, not styled, warm Mediterranean light, close-up food photography with shallow depth of field"
  },

  // === BATCH 1: Antipasti signature ===
  {
    id: "suppli",
    file: "suppli.jpg",
    prompt: "Two supplì al telefono (Roman fried rice croquettes) cut in half showing the stretchy melting mozzarella string connecting the two halves, golden crispy exterior with visible breadcrumb texture, on a small white plate with a sheet of parchment paper, a Roman market counter background slightly blurred, warm natural light, casual street food presentation, not overly clean, oil spots visible, authentic Italian food photography"
  },
  {
    id: "polpette",
    file: "polpette.jpg",
    prompt: "A rustic plate of polpette al sugo — four handmade beef meatballs in a rich slow-cooked tomato sauce in a deep white ceramic bowl, the meatballs are irregular in shape showing they're handmade, thick sauce pooling around them, a torn piece of bread dipped in the sauce on the plate edge, wooden table in a small Roman trattoria, warm side light, homestyle Italian comfort food, lived-in atmosphere, food photography with natural warm tones"
  },
  {
    id: "fiori-zucca",
    file: "fiori-zucca.jpg",
    prompt: "Three fiori di zucca fritti (fried zucchini flowers stuffed with mozzarella and anchovy) on a white plate lined with a small sheet of parchment paper, golden battered exterior slightly translucent showing the orange flower inside, one bitten open revealing the melting mozzarella filling, lemon wedge, on a weathered wooden table, natural warm light from the side, Roman trattoria ambiance, casual and authentic, not sterile, food photography"
  },
  {
    id: "bruschetta",
    file: "bruschetta.jpg",
    prompt: "Three pieces of bruschetta romana on a wooden cutting board — thick slices of toasted rustic bread topped with chopped ripe red tomatoes, fresh basil leaves, garlic, and a generous drizzle of extra virgin olive oil glistening, coarse salt crystals visible, on a worn wooden table with a small olive oil cruet in the background, warm natural light, authentic Italian antipasto, casual trattoria presentation, warm color palette"
  },
  {
    id: "tagliere-salumi",
    file: "tagliere-salumi.jpg",
    prompt: "An overhead shot of a tagliere di salumi romani (Roman charcuterie board) on a large wooden cutting board — thinly sliced guanciale with its distinctive pink and white marbling, sliced coppa, lonza, chunks of aged pecorino romano cheese with visible crystals, a few green olives, rustic breadsticks, on a wooden table in a market setting, natural warm light, generous and abundant presentation, not overly arranged, authentic Roman appetizer, food photography with warm earth tones"
  },

  // === BATCH 2: Primi restanti ===
  {
    id: "gricia",
    file: "gricia.jpg",
    prompt: "A plate of penne alla gricia on a simple white ceramic plate, short pasta tubes coated in a glossy sauce of rendered guanciale fat and melted pecorino romano, visible crispy guanciale pieces, generous pecorino, on a worn wooden counter of a Roman market kitchen, a pepper mill and a hunk of pecorino visible in background, warm natural side light, minimal and honest presentation, authentic Roman pasta, food photography with golden warm tones"
  },
  {
    id: "funghi-porcini",
    file: "funghi-porcini.jpg",
    prompt: "A plate of fresh fettuccine ai funghi porcini — wide egg pasta ribbons with sliced porcini mushrooms in a light garlic and parsley sauce, the pasta is golden from the egg yolks, mushroom slices are thick and earthy, a sprinkle of chopped parsley on top, white ceramic plate on a wooden table, warm autumn-toned lighting, a glass of red wine slightly blurred behind, rustic trattoria atmosphere, authentic Italian food photography"
  },
  {
    id: "gnocchi-sorrentina",
    file: "gnocchi-sorrentina.jpg",
    prompt: "Gnocchi alla sorrentina served in a small clay baking dish straight from the oven, pillowy potato gnocchi in bubbling tomato sauce with stretchy melted mozzarella on top, fresh basil leaves, golden browned cheese edges, steam rising, on a wooden trivet on a rustic table, warm overhead light, comfort food presentation, hearty and inviting, a fork resting on the edge, authentic Italian home cooking style, food photography"
  },
  {
    id: "pasta-ceci",
    file: "pasta-ceci.jpg",
    prompt: "A deep ceramic bowl of pasta e ceci — a thick soupy mixture of small mixed pasta shapes and chickpeas in a rich broth, a generous drizzle of green extra virgin olive oil on top with a sprig of rosemary, the texture is thick and rustic, served with a piece of crusty bread on the side, on a wooden table in a warm-lit trattoria, winter comfort food, not pretty but deeply satisfying looking, warm golden tones, food photography"
  },
  {
    id: "zuppa-giorno",
    file: "zuppa-giorno.jpg",
    prompt: "A rustic bowl of Italian vegetable soup (minestrone-style) in a deep white ceramic bowl, chunky vegetables visible — carrots, potatoes, beans, greens — in a rich broth, a swirl of olive oil on top, a piece of toasted bread balanced on the rim, on a worn wooden table with a cloth napkin, warm natural window light, homestyle Italian cooking, a Roman market trattoria in the background slightly blurred, cozy and authentic food photography"
  },

  // === BATCH 3: Secondi ===
  {
    id: "trippa",
    file: "trippa.jpg",
    prompt: "A portion of trippa alla romana in a deep terracotta bowl — honeycomb tripe strips in a rich tomato sauce with wild mint leaves (mentuccia) and a generous dusting of grated pecorino romano on top, the sauce is thick and the tripe is tender, on a heavy wooden table, a piece of crusty bread torn on the side, warm overhead tungsten light, Roman working-class comfort food, authentic and unapologetic, not fancy, warm dark tones, food photography"
  },
  {
    id: "saltimbocca",
    file: "saltimbocca.jpg",
    prompt: "Saltimbocca alla romana on a white ceramic plate — thin veal escalopes topped with prosciutto crudo and fresh sage leaves, pan-fried in golden butter, a light white wine sauce pooling on the plate, served with a small pile of sautéed spinach on the side, on a wooden table with a glass of white wine, warm natural light from the side, elegant but not pretentious, classic Roman secondo, food photography with warm tones"
  },
  {
    id: "abbacchio",
    file: "abbacchio.jpg",
    prompt: "Abbacchio a scottadito — grilled lamb chops on a white plate, the small rib chops are charred on the edges with visible grill marks, pink in the center, seasoned with rosemary and olive oil, a lemon wedge on the side, a few roasted potatoes alongside, on a rustic wooden table in a simple Roman eatery, warm natural light, the meat looks juicy and slightly smoky, authentic and rustic Italian grilled meat, food photography"
  },
  {
    id: "pollo-cacciatora",
    file: "pollo-cacciatora.jpg",
    prompt: "Pollo alla cacciatora in a deep ceramic serving dish — bone-in chicken pieces braised with red and yellow bell peppers, black olives, tomato sauce, and rosemary, the sauce is rich and thick, the chicken is falling off the bone, on a wooden table with a basket of bread nearby, warm tungsten kitchen light, home-cooked Italian comfort food, generous portion, a ladle resting in the dish, not styled, authentic trattoria presentation, food photography"
  },
  {
    id: "baccala",
    file: "baccala.jpg",
    prompt: "Baccalà alla romana — two pieces of salt cod in golden crispy batter on a white plate with parchment paper, the batter is light and puffy, slightly irregular showing it's hand-dipped, a lemon wedge and a small pile of fried zucchini on the side, on a marble counter in a Roman market stall, natural daylight, Friday fish tradition, casual and authentic presentation, warm Mediterranean tones, food photography"
  },

  // === BATCH 4: Contorni ===
  {
    id: "cicoria",
    file: "cicoria.jpg",
    prompt: "A small plate of cicoria ripassata — dark green wild chicory sautéed with garlic and red chili flakes in olive oil, glistening, on a simple small white plate, on a wooden table, a lemon wedge on the side, warm natural light, simple and honest Roman vegetable side dish, the greens look slightly bitter and savory, not fancy, authentic trattoria contorno, food photography with warm tones"
  },
  {
    id: "patate-forno",
    file: "patate-forno.jpg",
    prompt: "Roasted potatoes (patate al forno) in a small ceramic baking dish — golden crispy wedges with visible rosemary needles and garlic cloves, slightly charred edges, glistening with olive oil, coarse salt visible, on a wooden trivet on a rustic table, warm oven light feel, simple but perfectly executed, Italian home-style side dish, food photography with warm golden tones"
  },
  {
    id: "puntarelle",
    file: "puntarelle.jpg",
    prompt: "A plate of puntarelle alla romana — curly crisp chicory shoots dressed in an anchovy, garlic, oil and vinegar dressing, the pale green shoots are curled and crunchy looking, served on a white plate, on a wooden table with a small cruet of olive oil, cool winter daylight coming from a window, a classic Roman winter salad, refreshing and sharp, authentic trattoria presentation, food photography"
  },

  // === BATCH 5: Dolci ===
  {
    id: "tiramisu",
    file: "tiramisu.jpg",
    prompt: "A generous slice of homemade tiramisù on a small white plate — visible layers of espresso-soaked savoiardi ladyfingers and thick mascarpone cream, dusted heavily with dark cocoa powder on top, a spoon has taken one bite revealing the creamy cross-section, on a wooden table with an espresso cup in the background, warm soft light, not perfect or geometric — homemade and slightly messy, authentic Italian dessert, food photography with warm dark tones"
  },
  {
    id: "crostata-ricotta",
    file: "crostata-ricotta.jpg",
    prompt: "A slice of crostata di ricotta e visciole on a small white plate — a rustic tart with a golden shortcrust pastry base filled with white ricotta cream and dark red sour cherry jam swirled through it, the pastry lattice on top is golden and slightly irregular, on a wooden table, a dusting of powdered sugar, warm afternoon light, traditional Roman Jewish dessert, homemade and charming, food photography with warm tones"
  },
  {
    id: "maritozzo",
    file: "maritozzo.jpg",
    prompt: "A single maritozzo con la panna on a small plate — a soft golden brioche bun split open and overflowing with a generous mountain of fresh whipped cream, the cream is abundant and slightly spilling out, powdered sugar dusted on top, on a marble café counter, warm morning light, a cappuccino slightly blurred in the background, the quintessential Roman breakfast pastry, inviting and indulgent, food photography with soft warm tones"
  }
];

// ============================================================
// GENERATE ONE BATCH (5 dishes)
// ============================================================
const BATCH_SIZE = 5;
const start = batchIndex * BATCH_SIZE;
const batch = dishes.slice(start, start + BATCH_SIZE);

if (batch.length === 0) {
  console.log("No more dishes to generate. All done!");
  process.exit(0);
}

console.log(`\n🍝 BATCH ${batchIndex} — Generating ${batch.length} images...\n`);

for (const dish of batch) {
  const outPath = `${IMG_DIR}/${dish.file}`;
  if (!force && existsSync(outPath)) {
    console.log(`  ⏭️  ${dish.id} already exists, skipping (use --force to regenerate)`);
    continue;
  }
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

    // Download image
    const resp = await fetch(imageUrl);
    const buffer = Buffer.from(await resp.arrayBuffer());
    await writeFile(outPath, buffer);

    console.log(`  ✅ ${dish.id} → ${outPath} (${(buffer.length / 1024).toFixed(0)}KB)`);
  } catch (err) {
    console.error(`  ❌ ${dish.id} FAILED:`, err.message || err);
  }
}

console.log(`\n✅ Batch ${batchIndex} complete! Images saved in ${IMG_DIR}/\n`);
