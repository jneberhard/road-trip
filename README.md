# Tour of Utah

A Utah road trip game for one to eight human and computer drivers. Players visit the randomly dealt destinations, answer trivia at each stop, and return to Salt Lake City. The game includes the supplied 80 destination cards and 479 questions.

## Run locally

Requires Node.js 22 or newer.

```sh
pnpm install
pnpm dev
```

Local computer games work without a database. To test online rooms, create a Neon Postgres database, set `DATABASE_URL` in the environment, apply the schema with `pnpm db:migrate`, then use **Create online room**.

## Deploy to Vercel

1. Import `jneberhard/road-trip` in Vercel and set the project root to the repository root.
2. Connect a Neon database from Vercel Marketplace. It should add `DATABASE_URL` to the Vercel project’s environment variables.
3. Set the Vercel Framework Preset to **Other** if the project still has the Next.js preset selected. Use the `pnpm build` command in `vercel.json` and leave Output Directory unset so Vercel can use Nitro’s generated `.vercel/output` Build Output API manifest.
4. Deploy. The Vercel build uses Vinext with Nitro’s Vercel adapter; online game rooms use Neon Postgres.
5. Apply both SQL migrations in `drizzle-postgres/` to the Neon database. You can run `pnpm db:migrate` with `DATABASE_URL` set locally, or run `0000_luxuriant_shaman.sql` followed by `0001_global_map_settings.sql` in the Neon SQL editor.
6. To enable the shared map editor, add `MAP_ADMIN_PASSWORD` as a Vercel environment variable for Production (and Preview if needed), then redeploy. Open `/admin/map`, sign in with that password, drag place-name labels, and choose **Save for deployed game**. Roads and travel dots follow the shared game network and cannot be recolored or moved independently. Label edits are stored in Neon and appear in game boards automatically.

The migrations create the `rooms` and `map_settings` tables. Game room state and the shared admin map are stored in Neon. Do not commit a database connection string or the map admin password.

## Rules and source cards

The printable rule book is at `/rules`. The board is schematic and intended for playtesting, not navigation. Destination questions do not include an answer key, so players judge responses together.

### Board roads and estimated driving time

The board is selective, not a street-by-street map. Imported OpenStreetMap/OSRM road paths and UGRC local-road geometry are used for play; a real road junction or a destination can be closer than the 15–20 minute target. Each colored line uses the same road category as the moves allowed by the game. Some longer legs use a distance and typical-speed estimate rather than live traffic. The audited ramps and causeway paths in `lib/verified-road-links.json` come from OSRM driving routes. Source data and colors are not affected by saved cosmetic label edits.

### Interstate map colors

The board's baseline routes are simplified from OpenStreetMap. The audited
spans in `lib/interstate-board-spans.json` identify board routes whose existing
geometry follows an interstate as well as local or US routes. The reference is
[UDOT's Functional Class layer](https://roads.udot.utah.gov/server/rest/services/Public/Functional_Class/MapServer/0),
filtered to Interstate mainlines for I-15, I-70, I-80, I-84 and I-215 (route IDs
ending in NM/PM, excluding ramps). Each `start>end` key names an existing
board segment; its entries are start/end fractions of projected line length
and the matching Interstate numbers. Original dots stay put; changes of
class inside a leg get an access dot. These are board-scale approximations,
not turn-by-turn navigation. Freeways are painted last so parallel destination
routes and their outlines cannot cover them.

### Board relief and hydrography

The illustrated mountain symbols follow generalized range locations, including
USGS GNIS Landform mapped coordinates in `lib/utah-mountain-ranges.json`.
Canyon symbols use documented NPS/BLM/USGS locations in `lib/canyon-features.json`;
their artwork and dimensions are schematic, not measured canyon boundaries.
Bear Lake's shoreline is generalized from OpenStreetMap waterbody relation
19626553. Lake Powell uses a generalized USGS National Hydrography Dataset
mapped shoreline, not a live reservoir-level boundary. River centerlines
follow generalized, connected USGS NLDI/NHDPlus hydrography, including the
Colorado through Moab, Canyonlands and Glen Canyon; the Green through Flaming
Gorge and Green River; the San Juan; the Sevier; and the Price River.
Flaming Gorge Reservoir uses the UGRC/USGS NHD shoreline; Sevier Lake uses
[OpenStreetMap way 99982063](https://www.openstreetmap.org/way/99982063) (intermittent terminal playa, not permanent water; [© OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright)).
Colorado/Green/San Juan and Price/Green junctions preserve the actual hydrologic
connections. River lines are drawn beneath lake/reservoir polygons and never
snapped to road spaces or destination icons. The source data and citations
are in the corresponding JSON files. These graphic layers do not create,
block or modify road spaces.

At Bonneville Salt Flats, the real parking access is so short relative to
the destination marker that it is visually enlarged on the board. The
schematic spur is still one county-road move from the real I-80 Exit 4
junction and retains the original geographic route and drive time.

Halls Crossing branches off the actual SR-95/SR-276 junction before
Natural Bridges and follows SR-276 to the Halls Crossing launch-ramp
access at Lake Powell (six approximately 18.6-minute moves); it no longer
uses an inland destination pin or duplicates the connecting SR-95 road.

US-89 is a continuous red highway from Page through Kanab and Panguitch
to Circleville. The SR-12, SR-20, Hancock Road and House Rock Valley Road
turnoffs use shared mapped junctions, rather than duplicating highway
geometry in another road color. Glen Canyon Dam is on the US-89 crossing.
Signed route references and coordinates were checked with OpenStreetMap
road geometry and OSRM driving directions.

Dot 343 is the actual US-89/SR-28 intersection in Gunnison. SR-28
continues as a green state road via Levan to Nephi (dot 6), with the Yuba
State Park spur joining at its real turnoff. The old interstate-route
spaces and destination IDs are retained. A black diamond now denotes a
playable split with three or more distinct connected spaces; two-edge
road-color transitions such as dot 531 are still playable circular dots.

Dots 116 and 443 join via the real I-15 Exit 244 at Santaquin and US-6
to Goshen. The former freeway-midpoint #116 is now the interchange;
the connector is one red highway move, approximately 11.7 minutes.

Great Salt Lake uses the generalized official UGRC/USGS Utah Lakes NHD
average mapped shoreline, including both arms, bays and islands; not
the lake's live water level. The old schematic Antelope Island overlay
is removed because the mapped water polygon already preserves island land.

Dot 14 at Tremonton reaches Golden Spike via the mapped I-84 exit and
SR-102/SR-83; Golden Spike Drive and the gravel route to Spiral Jetty
use county/local road spaces. Retired duplicate route dots migrate
to legitimate nearby spaces on loading saved games.

Lehi's label has a reserved nearby placement. Spanish Fork's closely
spaced verified interchange/access points stay playable, but render
as regular small dots beside the central junction diamond.

The statewide board now displays a clickable Salt Lake County square
covering its approximate Census county bounds. The separate interactive
SVG county map draws the same real game road centerlines and existing
space IDs, with smaller local markers, compact location labels, and
padded boundary connections. The subtle dashed US-89 reference is for
geographic context only, not a playable road. The Back to Utah control
restores the statewide map view; touch and keyboard controls are supported.

US-40 is continuous red from Heber City through Duchesne and Roosevelt
to Vernal. Duchesne is anchored at the actual downtown US-40/US-191
junction; shared highway portions of the previous local/state paths
are joined at their real turnoffs rather than painted a second color.

The Colorado River follows USGS mapped mainstem through Arizona and the
Grand Canyon into Lake Mead. Lake Mead uses [OpenStreetMap relation
1275469](https://www.openstreetmap.org/relation/1275469) generalized
shoreline, not a live lake-level report. The line terminates within the
reservoir; the original map bounds and playable road graph are unchanged.

I-84 continues north and west from the Idaho state line on its actual
freeway centerline, ending at the existing western board edge after nine
blue moves of about 17.3 minutes each. The previous border overshoot is
removed; Boise remains retired, with no new city/destination cards.
Previously published visible dot numbers are reserved before assigning
the new freeway dots.

The Grand Canyon relief follows the real Colorado path from Glen Canyon
Dam to the Lake Mead entrance, with layered sandstone strata and paired
bank symbols oriented along river bends. It is illustrative terrain,
not navigational topography, and does not change road positions or bounds.

Bryce Canyon is a real park-access spur at the SR-12/SR-63 junction;
the green SR-12 through route no longer detours via the visitor center.
Hovering over a destination star on either map shows its location name
and matching bundled card picture, without blocking route selection.

Numbered dot 218 is at the real SR-24 / Temple Mountain Road turnoff
toward Goblin Valley. The approach follows the charcoal county road
and the final green SR-303 park access to the overlook, without
duplicating the main state highway.

Road-number markers are shown at detail zoom (US and state routes, sourced
from UDOT Functional Class mainlines and verified neighboring OSRM route
references). They are reference graphics, not extra movement spaces.
Selecting an itinerary stop highlights all corresponding destination stars
and centers the nearest playable hub, including opening the Salt Lake
regional map when appropriate; the adjacent card control still opens details.
Starvation Reservoir now has a single green SR-311 movement from Duchesne
to the actual boat ramp. Fairfield's name stays near Fairfield, and the
requested Myton/Price/Scofield/Nine Mile and Nephi–Spanish Fork marker
shapes are round dots without changing legal road connections.

The closely adjacent Goshen town and movie-set stop, Page and Glen Canyon
Dam, and Scofield town/access have been consolidated into their destination
stars to avoid redundant game moves. Real road approaches and saved
positions/cones are preserved or migrated. Scipio–Salina now shows one
US-50 midpoint and two approximately 17-minute moves. The overlapping
Parowan I-15/SR-20 board paths share one blue mainline with actual
interchange points 537 and 28; redundant access dots are retired.
Requested individual diamonds render as ordinary round travel dots.

The nearby Ephraim stop is consolidated into Snow College's destination
star, retaining all four road approaches and saved-game recovery.
Educational destination cards (73–80) use yellow stars in both maps;
state park destinations use red stars, national parks and monuments use green stars, and other destinations stay purple. Star colors change appearance only,
not the normal one-space movement or destination trivia rules.

Dot 334 marks the shared SR-29/SR-57 Wilberg Mine turnoff; the mine
is a single green-road spur rather than two overlapping approaches.
San Rafael Swell replaces dot 499; dots 38, 41 and 512 remain round road junctions.

Flaming Gorge replaces Dutch John dot 444 and the duplicate roads that
retraced the same Manila corridor. Mountain View connects at Manila.
Dot 366 is at the US-40/SR-149 turnoff, with red US-40 continuing
eastward to Colorado and a separate green monument spur. Vernal #5 is round.

Myton #56 is the single round red-road through space at the actual town
turnoff, replacing nearby duplicate #561. Requested city dots 5, 8, 9,
10, 12, 30 and Goblin Valley turnoff #218 are circular.

Natural Bridges and the neighboring southeastern destination stars are
visually separated from individual road dots while keeping real road
anchors. The redundant SR-95 dot 474 merges into the actual SR-95/SR-276
junction 564. Kayenta #60 and junction #564 are round.

Southern Utah University, Fort Kanab and Grand Staircase replace the
overlapping town dots 437, 438 and 439, retaining city names, road
approaches and normal destination behavior.

Grantsville #42, Tooele #23 and Vernon #37 use ordinary round dots.

Lagoon replaces the neighboring Farmington dot 440, retaining the town label and all approaches.

Heber Valley Railroad is the Heber City through destination, replacing the nearby redundant town and highway junction; Soldier Hollow is one road move west.

The separate Salt Lake map now includes the complete playable I-215 blue
belt from the eastern I-80 interchange to the northern I-15 interchange,
with real south I-15 and west I-80 connections. I-15 and I-215 labels
are placed on their official UDOT centerlines. Bangerter Highway (SR-154)
is green from Draper's I-15 interchange, connecting via 11400 South and
Daybreak/11800 South to the existing Bingham Canyon Mine approach.
I-84/SR-30 dot 16 uses the official interchange, replacing the redundant
state-line dot 15 and duplicated access; Malad dot 18 is at the real I-15
exit, removing the downtown loop. Tremonton 14 and Preston 20 are circular.

Click a home-base name in the itinerary, active-driver panel, or crew list to focus and highlight it on the appropriate board map, without taking a move.

A playable US-160 shortcut connects the real AZ-98 junction (#325) via Tuba City to US-89 just south of #179. Dot 326 now marks the actual turnoff toward Rainbow Bridge access, sharing the green AZ-98 road and avoiding parallel duplicate dots.

Dot 362 marks the actual US-163/Navajo Mountain Road turnoff, consolidating nearby shared-highway duplicate dots.

Home-base cities use ordinary black dots rather than permanent yellow markers; clicking their names still highlights them.

All junction markers are ordinary round dots. Audited UDOT US-191 mainline and destination-route overlaps use red highway edges; actual side roads keep their colors and interstate overlaps remain blue.
