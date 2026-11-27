/**
 * Every photo and clip shown on the site, grouped the way guests think about
 * the place. The gallery renders all of it; other pages pick out a group.
 *
 * Files live in public/media and are pre-optimised (the static export cannot
 * resize on demand): each photo has a 2000px `.webp` and a 900px `-sm.webp`,
 * each clip a 720p `.mp4` with a `.webp` poster. Raw originals stay out of the
 * deploy in media-originals/.
 */

export interface MediaItem {
  kind: "image" | "video"
  /** Full-size image, or the clip itself. */
  src: string
  /** Grid-size image, or the clip's poster frame. */
  thumb: string
  width: number
  height: number
  alt: string
  caption: string
}

export interface MediaGroup {
  id: string
  title: string
  /** Short name for filters. */
  label: string
  eyebrow: string
  blurb: string
  items: MediaItem[]
}

const PORTRAIT = { width: 1125, height: 2000 }
const LANDSCAPE = { width: 2000, height: 1125 }

function photo(
  path: string,
  alt: string,
  caption: string,
  size: { width: number; height: number } = PORTRAIT,
): MediaItem {
  return { kind: "image", src: `/media/${path}.webp`, thumb: `/media/${path}-sm.webp`, ...size, alt, caption }
}

function clip(path: string, alt: string, caption: string): MediaItem {
  return { kind: "video", src: `/media/${path}.mp4`, thumb: `/media/${path}.webp`, width: 720, height: 1280, alt, caption }
}

/** An older photo with no separate thumbnail: blob storage or public/photos. */
function single(src: string, alt: string, caption: string, size: { width: number; height: number }): MediaItem {
  return { kind: "image", src, thumb: src, ...size, alt, caption }
}

const BLOB = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com"

export const MOUNTAIN_VIEW_ROOM: MediaGroup = {
  id: "mountain-view-room",
  label: "Mountain View Room",
  title: "The Mountain View Room",
  eyebrow: "King room",
  blurb: "Upstairs under a vaulted roof, with tall doors onto a balcony that hangs over the valley.",
  items: [
    photo("rooms/mountain-view-3", "Tall doors opening from the bedroom onto the balcony and the hills", "Tall doors open straight onto the balcony"),
    photo("rooms/mountain-view-1", "King bed with a timber headboard and wall lamp", "The king bed"),
    photo("rooms/mountain-view-6", "View from the balcony over the pond to distant hills", "Over the pond to the far hills"),
    photo("rooms/mountain-view-2", "King bed with fresh linen and a brown throw", "Fresh linen, every day of your stay"),
    photo("rooms/mountain-view-4", "Chandelier beneath the vaulted ceiling above the balcony doors", "A chandelier under the vaulted roof"),
    photo("rooms/mountain-view-5", "Wide balcony with iron railing looking out to the mountains", "The balcony, and the valley beyond it"),
    photo("rooms/mountain-view-7", "Mist rolling over the balcony railing at night", "When the mist comes in after dark"),
    photo("rooms/mountain-view-8", "The balcony lit at night with trees beyond", "The balcony at night"),
    photo("rooms/mountain-view-9", "Tiled bathroom with basin and toilet", "The attached bathroom"),
  ],
}

export const GARDEN_ROOM: MediaGroup = {
  id: "garden-room",
  label: "Garden Room",
  title: "The Garden Room",
  eyebrow: "Queen room",
  blurb: "On the ground floor behind thick stone walls, with its own door onto the lawn.",
  items: [
    photo("rooms/garden-1", "Queen bed with a checked throw beside a tall window", "The queen bed, by the window"),
    photo("rooms/garden-4", "Stepping stones across the lawn to the room's front door and verandah chairs", "Stepping stones across the lawn to the door"),
    photo("rooms/garden-2", "Tall curtained window set into a dark stone wall", "Tall windows set into the stone", { width: 1522, height: 2000 }),
    photo("rooms/garden-3", "Stone verandah with white windows and hats hung by the door", "The stone verandah outside"),
    photo("rooms/garden-5", "Bathroom with a mirror, basin and polished concrete walls", "The attached bathroom"),
  ],
}

export const DORMITORY: MediaGroup = {
  id: "dormitory",
  label: "Dormitory",
  title: "The Dormitory",
  eyebrow: "For groups",
  blurb: "Up in the eaves, with daybeds tucked under open louvres and a window seat at the gable end.",
  items: [
    photo("rooms/dormitory-1", "Long attic room with timber floor and a cushioned window seat", "The dormitory, under the eaves"),
    photo("rooms/dormitory-3", "Daybed beneath open slatted louvres with trees beyond", "Daybeds along the open louvres", LANDSCAPE),
    photo("rooms/dormitory-4", "Made-up daybed with a woven throw under the louvres", "Made up and ready", LANDSCAPE),
    clip("rooms/dormitory-louvres", "Slow pan across a daybed towards the trees outside", "Morning through the louvres"),
    photo("rooms/dormitory-2", "Window seat with pink cushions at the gable end of the attic", "A window seat at the gable end"),
    photo("rooms/dormitory-5", "Daybed with a dark throw beneath the slatted wall", "Room for everyone", LANDSCAPE),
  ],
}

export const ROOMS = [MOUNTAIN_VIEW_ROOM, GARDEN_ROOM, DORMITORY]

export const SHARED_SPACES: MediaGroup = {
  id: "shared-spaces",
  label: "Shared spaces",
  title: "Shared spaces",
  eyebrow: "Living & dining",
  blurb: "Where the day happens between meals: the dining room, the terrace and the verandah.",
  items: [
    photo("spaces/dining-2", "Round dining table with blue chairs beside a stone fireplace", "The dining room, by the fireplace"),
    photo("spaces/terrace-2", "White iron garden furniture on a stone terrace overlooking the hills", "The terrace, looking out to the hills"),
    photo("spaces/verandah", "Verandah with chairs and a round table, open to the pond and hills", "The verandah, open to the pond"),
    photo("spaces/dining-1", "Dining table set with blue placemats under tall windows", "Tall windows over the table"),
    photo("spaces/terrace-1", "Garden table and chairs under a creeper-covered pergola", "Morning coffee under the creepers"),
  ],
}

export const FOOD: MediaGroup = {
  id: "food",
  label: "Food & fire",
  title: "Food & fire",
  eyebrow: "At the table",
  blurb: "Rice and curry at lunch, and in the evening whatever comes off the grill.",
  items: [
    clip("food/rice-and-curry", "Bowls of rice, curries and beetroot laid out on the dining table", "Rice and curry, laid out for lunch"),
    clip("food/chicken-on-the-coals", "Marinated chicken grilling over coals at night", "Chicken over the coals after dark"),
    clip("food/grill", "A barbecue grill loaded with chicken, sausages and foil parcels", "Everything on the grill at once"),
    single(`${BLOB}/IMG_7058-EIMmCbIwriLVLH8vMQ76qN966vyCgS.jpg`, "Evening barbecue under the trees", "Feasts prepared over open flame", { width: 2268, height: 4032 }),
    single("/photos/bonfire.jpg", "The evening bonfire", "The bonfire, every evening", { width: 1350, height: 1800 }),
  ],
}

export const ROAD: MediaGroup = {
  id: "the-road",
  label: "The road",
  title: "The road up",
  eyebrow: "Getting here",
  blurb: "Rock, mud and a stream to ford. It is half the adventure, and it needs a proper 4x4.",
  items: [
    clip("road/stream-crossing", "A 4x4 driving through a stream below a small waterfall", "Across the stream below the falls"),
    clip("road/the-track", "Close view of a 4x4's tyres on a muddy, rocky track", "Mud, rock and leaf litter"),
    {
      kind: "video",
      src: "/videos/mountain-road.mp4",
      thumb: "/videos/mountain-road-poster.jpg",
      width: 540,
      height: 960,
      alt: "The mountain track with a stream running over the rock",
      caption: "The track after rain",
    },
  ],
}

/** The bungalow today. Also the "now" in the story's then-and-now. */
export const BUNGALOW_AT_NIGHT = photo(
  "estate/bungalow-at-night",
  "Murk Nature Resort bungalow lit up at night, reflected in the pond",
  "The bungalow glows softly in the darkness",
  LANDSCAPE,
)

export const GROUNDS: MediaGroup = {
  id: "the-grounds",
  label: "The grounds",
  title: "The grounds",
  eyebrow: "Pool & views",
  blurb: "A secluded stone-and-timber bungalow on a mountain top, with the hills on every side.",
  items: [
    BUNGALOW_AT_NIGHT,
    photo("estate/stone-house", "Stone walls and a timber balcony on the side of the house", "Stone walls, timber balconies"),
    single(`${BLOB}/IMG_9917%202.JPG-SuFTBvzuFQLm1tx94LnMt0vJPQMhdI.jpeg`, "Natural swimming pool with mountain views", "Mountain-fed water, endless horizons", { width: 2268, height: 4032 }),
    single(`${BLOB}/IMG_0770-8tzaMiTXBWhiOW7Xg6YndsosFa9b4N.jpg`, "Sunset over the mountains", "Each sunset paints a new picture", { width: 2268, height: 4032 }),
    single("/photos/mountain-view-dawn.jpg", "Hills coming out of the mist at dawn", "The hills at dawn", { width: 1012, height: 1800 }),
  ],
}

const STORY_LANDSCAPE = { width: 1600, height: 1200 }

/** How the place was built, in rough order. The /story page tells it in full. */
export const STORY: MediaGroup = {
  id: "the-story",
  label: "How it was built",
  title: "How it was built",
  eyebrow: "Our story",
  blurb: "From open grassland to a bungalow beside the water — the land, the earthworks and the finish.",
  items: [
    photo("story/01-the-land", "Open grassland on a hillside with a few scattered trees", "The land as we found it", STORY_LANDSCAPE),
    photo("story/02-clearing", "An excavator clearing and levelling earth on the hillside", "Clearing the slope", STORY_LANDSCAPE),
    photo("story/03-terraces", "Newly cut terraces edged with stone across the bare hillside", "Shaping the terraces", STORY_LANDSCAPE),
    photo("story/04-digging-the-pond", "A freshly dug pit with stones piled beside it and water at the bottom", "Digging for the water", { width: 1200, height: 1600 }),
    photo("story/05-first-water", "A new concrete-walled pool with its first water, surrounded by bare earth", "The first water", STORY_LANDSCAPE),
    photo("story/06-the-house-rises", "A muddy pond in the foreground with a house under construction behind it", "The house rises behind the pond", STORY_LANDSCAPE),
    photo("story/07-grass-returns", "The filled pond with fresh grass growing along its banks", "Grass returns to the banks", STORY_LANDSCAPE),
    photo("story/08-paths-and-planting", "A view across the site with paths, new planting and buildings among the trees", "Paths and planting", STORY_LANDSCAPE),
    photo("story/09-stone-banks", "Clear water edged with stone and tall grass under a blue sky", "Stone-edged banks", STORY_LANDSCAPE),
    photo("story/10-finished", "The finished bungalow reflected in the pond, with lawns and trees around", "Finished: the bungalow by the water", STORY_LANDSCAPE),
  ],
}

/** Gallery order. */
export const GALLERY: MediaGroup[] = [MOUNTAIN_VIEW_ROOM, GARDEN_ROOM, DORMITORY, SHARED_SPACES, FOOD, ROAD, GROUNDS, STORY]
