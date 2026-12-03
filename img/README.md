# images · PINK NOISE

## Photos

Drop a file with one of these names (jpg, png or webp) and it appears; until then the slot shows its name.

**The photos keep their own colours** (they're already pink) and have **no grain**: the originals are small, so `tools/print.py` cleans them (a soft denoise), enlarges them for retina screens and sharpens them a little. Duotone only where the ref is one colour: the green frame (Neon Blanco), the grey day hall, the grey crowd for the lights switch. The originals stay in `_raw/` (not on git): put a new photo in the right `_raw/` folder with the right name and run `python3 tools/print.py`. It also makes the extra versions: `crowd-day.jpg` (the grey crowd for the lights switch) and `dj-green.jpg` (the green Neon Blanco frame). Day and night of the hall are done differently on purpose: day = flat grey with a little fog, night = the photo darker with the windows burning pink.

| file | where | what |
|---|---|---|
| `img/HOME/crowd.jpg` | 01, the big photo | the crowd under the pink light, from above, hands up |
| `img/HOME/dj.jpg` | 03 | whoever plays: at the decks or on the floor, close, flash |
| `img/HOME/day.jpg` | 04, in the starburst | the warehouse by day: grey, broken windows, nobody |
| `img/HOME/night.jpg` | 04, after LIGHTS ON? | the same warehouse at night, windows pink |
| `img/HOME/detail.jpg` | 05, the grid | close up: studs, a leather jacket, a stamp on a wrist |
| `img/HOME/faces.jpg` | 09 | three faces in the crowd, flash, close (printed out of focus, with a flash ghost) |
| `img/NIGHTS/stage.jpg` | nights 01, big left frame | the band on the floor, no stage, from low |
| `img/NIGHTS/band.jpg` | nights 01, right frame | the guitarist mid jump, flash |
| `img/NIGHTS/amp.jpg` | nights 01, small | an amp, close |
| `img/NIGHTS/hands.jpg` | nights 01, bottom strip | hands on a guitar neck, or on a mixer |
| `img/HALL/door.jpg` | hall 02 | the door: steel, a pink bulb above it, nothing written |
| `img/HALL/corridor.jpg` | hall 02 | the corridor: long, concrete, pink light at the end |
| `img/HALL/floor.jpg` | hall 02 | the floor: the big hall, crowd, pink light from the windows |
| `img/HALL/yard.jpg` | hall 02 | the yard: outside, the river, people smoking, pink windows behind |
| `img/FIND/station.jpg` | find 02, 0' | Warschauer Straße at night, tracks, a bit of pink |
| `img/FIND/bridge.jpg` | find 02, 4' | the river at night, pink windows far away |
| `img/FIND/underpass.jpg` | find 02, 7' | a concrete underpass, graffiti, a red/pink light (like the -100 ref) |
| `img/FIND/street.jpg` | find 02, 9' | a dark back street, an old building, one pink window (like -101) |
| `img/FIND/door.jpg` | find 02, 11' | the door, pink light inside, stickers (like -104) |

`img/HALL/day.jpg` + `night.jpg` = the hall hero (same facade by day and by night, they cross-fade as you scroll). For new photos: originals in `_raw/HOME`, `_raw/NIGHTS`, `_raw/HALL` or `_raw/FIND`, then `python3 tools/print.py`.

## Drawings

Transparent PNGs, sticker style (pink, thick black line, cream cut-out edge). Until a file exists its spot shows a dashed frame with its name. All are in.

| file | where | idea | style |
|---|---|---|---|
| `img/DRAW/decks.png` | 06, the big middle | a character at the decks (like the Inkheart poster) | black ink on white |
| `img/DRAW/door.png` | 07, bottom left | the bouncer, sunglasses, thumbs up (like "Available now") | black + cream, cut-out edge |
| `img/DRAW/boots.png` | 08, over the rules | a pair of boots (like the Vans) | pink line on black |
| `img/DRAW/earplugs.png` | 08, small, left | earplugs | pink line |
| `img/DRAW/lighter.png` | 08, small, right | a lighter, or a can | pink line |
| `img/DRAW/tribal.png` | nights 03, right half | pink tribal swirls (like Faith based) | flat pink, transparent |
| `img/DRAW/pfand.png` | nights 04 | Pfand: punk, spiky hair, a bag of bottles (like Von) | cream + black, cut-out edge |
| `img/DRAW/megavoid.png` | nights 04 | Mega Void: very tall, long hair, a bass | same |
| `img/DRAW/nullnull.png` | nights 04 | Nullnull: headphones, never looks up | same |
| `img/DRAW/konrad.png` | nights 04 + rules 03 | Konrad at the door, arms crossed | same |
| `img/DRAW/bye.png` | **footer of every page**, top left | someone going home at 04:00: sleepy, waving, shoes in hand | black ink + pink, cut-out edge |
| `img/DRAW/bunny.png` | nights 02, on the dashed line above NEXT 12 NIGHTS | a pink bunny head, tongue out, x eyes (like the -95 ref) | flat pink, thick black line |
| `img/DRAW/cat.png` | noise 01, bottom right of N01SE | a pink cat sitting, covering its ears (like "pink and black pfp") | flat pink, black line |
| `img/DRAW/fish.png` | hall 04, top right of the years | a fish with headphones: the cold store's old tenant | black ink on pink |
| `img/DRAW/skull.png` | rules 02, left of THE NINE | a pink skull with a star for an eye (like ONE OK ROCK) | flat pink |
| `img/DRAW/shirt.png` | rules 04, under the list | someone in a pink awareness shirt, arms open | black ink on pink |
| `img/DRAW/kitty.png` | find 01, top right | a pink cat head with spiral eyes (like electric kitty) | flat pink + yellow eyes, black line |
| `img/DRAW/guitar.png` | find 04, under the info | a punk girl with a flying-v (like GUITAR CHAOS) | black ink on white, cut-out edge |

Behind every drawing there's a pink shape that turns slowly (burst, blob, dot, spark, scallop), so they don't sit flat: it's `data-bg="burst"` on the slot, change the word to change the shape.

The drawings in `img/DRAW/` are trimmed, shrunk to 1000px and 128 colours by the same script (they're flat ink, it doesn't show).

