# Fish Hunt 2027 • Gameplay and features roadmap

[Play the current build](https://jaxonb1216-star.github.io/Fishing-Game/) · [Controls and installation](README.md) · [Update rules](AGENTS.md)

## Save rewards

- [x] Offer the $20,000 code to everyone in Career and Free Roam. Remember redemption in the save and local profile to prevent repeat credits.

## Outer shelf

- [x] Extend boat travel to 650 m offshore, add outer shelf terrain and support deep swimming and separate saltwater rig depth.
- [x] Introduce southern bluefin tuna, broaden species size ranges, and scale swimming fish, netted fish and catch photos by length.
- [x] Test a tuna over 2 m, a 128 m rig setting and a 120 m dive.

## Offshore fishing and wildlife

- [x] Add Summit Carbon, Headland Pro, Shelf Hunter and Bluewater Elite rods. Unlock at Career levels 5, 6, 6 and 8 respectively.
- [x] Restrict snapper and kingfish to offshore boat fishing, vary bite timing and let players recover from short tension spikes.
- [x] Move wildlife away from vehicle paths and keep roads clear.
- [x] Display dollars in both modes, including tablet shops, rewards and old journal entries.

## Discovery and pricing

- [x] Guide players to mystery markers, reveal names on arrival and unlock fast travel.
- [x] Apply current tackle and vehicle prices to both modes. Deduct only the historical cost for owned items on legacy saves.

## Tablet update

- [x] Add a manual update check with a save and restart option, remember the welcome screen across sessions and label shop prices by mode.
- [x] Lighten above-water fog. Batch shop fixtures and adapt touch rendering resolution to frame time. Keep camera input independent of the reflection refresh rate.
- [ ] Measure frame times on physical iPads at the jetty, in town and underwater. Touch rendering targets 30 fps with a higher resolution floor.

## Reserve update

- [x] Start a named save or continue. Keep existing profiles and prior purchase costs.
- [x] Earn Career levels, reputation, daily and weekly bonuses, four-event season rewards and equipment unlocks. Find two legendary variants during their feeding windows.
- [x] Buy the South Camp plot, build a cabin, extend it with a garage and add benches, an aquarium and a record display.
- [x] Set back the four shops, add approach paths, illustrate stock and simplify the right-hand controls. Show Swim near water when the rod is stowed.
- [x] Add changing weather, moonlight, stars, wind in the grass, detailed jetties, lakeside campsites and stronger tree joins.
- [ ] Expand the house layout and decoration options, add more aquarium habitats and playtest the price curve over multiple seasons.

**The goal** is a single-player Australian fishing adventure. Start beside a Gippsland river, catch a fish within reach of camp, discover new waters, earn better gear, travel further and bring your favourite catches home. A player who just wants to fish can skip the career.

This plan combines the original 28-section design, the first-carp story and subsequent playtesting. It uses the published Fernwater build (7f632b5) as its baseline. Checked items describe playable features. Open items describe remaining work. The order below is a suggested way to group updates. The graphics pass has its own section at the end.

## Photo menu and navigation

- [x] Add a full-screen pause menu with original in-game pictures, keyboard and gamepad references, and a landscape tablet diagram with selectable touch targets.
- [x] Separate trip overview, campsite actions, settings and save transfer. Add a heading tape with waypoint direction.
- [x] Save parked vehicles, board them nearby, call them from Garage and jump on foot.
- [x] Replace overlapping road strips with one distance field applied directly to terrain. Layer two grass photos, tint blade roots and use curved leaf clusters and forked branches.
- [x] First fish pass adds ray-supported fins, gill covers, shading and eye highlights.
- [x] Refine fish silhouettes, scale relief, mouth and eye details, gill plates and fin motion. Add close and distant mesh detail levels.
- [x] Add depth-based ocean lighting, drifting silt, light shafts, bubble streams, reef clusters and four shoals of ambient baitfish. Face a school on entering lake swimming when there is room.
- [ ] Match the new runtime geometry in the editable Blender assets and check sustained underwater performance on real tablets.

## Field journal, exploration and career progression

- [x] Add player names, a main menu, input guides, standard gamepad support, backpack, flashlight and separate journal pages for species, hunting and statistics.
- [x] Track fishing time and distance by travel mode. Add four repeatable fishing jobs, higher Career vehicle prices and a permanent tent upgrade with shape, color and pattern options.
- [x] Add fires that can be extinguished, bed prompts, tableware and storage. Add outfit and tackle customization and ten more performance items.
- [x] Introduce first-person swimming, ocean seabed, coral, seaweed, turtles, crabs, snapper and kingfish. Add false taps, a longer strike buildup, slower winding, articulated rod grips and shallows visibility.
- [x] Add seated motorboat and ute poses, bike rider alignment, vehicle lean, hill pitch, steering inertia and braking. Update CC0 terrain materials and bird flight paths.
- [ ] Continue with full-body swimming and seamless shore entry, distinct sculpted species meshes, detailed character rigs, wheel suspension, more surface wear, further touch and physical controller testing and Career balance playtesting.

## Staffed shops

- [x] Add four animated shopkeepers with counter interactions, advice and purchase confirmations for keyboard and touch.
- [ ] Add staff schedules and off-duty activities.

## Reserve, competitions and casting

- [x] Add seven bank anglers and three free timed formats with live scores, tie handling, results and saved winnings.
- [x] Keep the reserve at 1 km². Widen the tracks, link additional districts, mark nine travel stops, add guide arrows and connect the south edge to Breakwater Beach on foot.
- [x] Add adjustable depth, short and long casts, a release band, surface leaps and optional sales of carp and coastal catches.
- [x] Add a trail bike, three launch ramps, docking, wind drift, cargo meals, tyre debris and wakes. Park to continue onto the beach.
- [x] Add Wattle Grove and Dune Camp, a portable tent, meals, cooking and selected sleep hours.
- [x] Add scope controls, automatic reload, debris, water impacts and temporary surface marks. Preserve the protected species.
- [x] Dress the shops, adjust daylight and cloud lighting, and bundle five offline Poly Haven textures.
- [ ] Add varied resident schedules, persistent tournament seasons, more vehicle cargo, physical line snags and aquarium transfers. Profile the new textures and particles on physical iPad hardware.

## Controls and camera fixes

- [x] Keep Space releases working across map open and close. Cancel the cast if released in the map and stop winding when the map opens.
- [x] Restore float tracking after panning at the beach and take the shortest rotation when resetting the view.
- [x] Restore the camera perspective and zoom after wildlife photography or hunting.

## Fish fights

- [x] Replace the repeating tug with runs, turns, dives, head shakes, rest periods and a possible final run at the net.
- [x] Connect fish size, species, stamina, drag and tackle to line payout, slack, rod bend and spool sounds.
- [x] Check line breaks, slack escapes and landing all ten species at three simulation time steps.

## Breakwater Beach

- [x] Fish from shore and anchored boats. Follow surf ripples, land three saltwater species and save catch photos, rewards and records.

- [x] Add Worlds to the side controls, with round trips between the lakes and a coastal walking and boating area.
- [x] Add sand dunes, shell scatter, offshore rocks, moving surf, breaking foam, boat pitch and roll and wakes for all three boats.
- [ ] Test wave rendering and frame rate on physical iPad hardware.

## Kayak handling

- [x] Seat the player in the Reed kayak, animate two-handed paddle strokes with movement, lower the camera and stow the paddle while fishing.

## Gumtree Hunting Store

- [x] Build a timber store with a lit entrance and display shelves south of Boat Sales.
- [x] Add field glasses and quiet boots, with purchases saved per mode.
- [x] Add larger 8-point and 12-point bucks with branching antlers, textured coats, distinct rewards and a best-rack record. Include equipment and buck records in transfers.

## Outdoors and deep water

- [x] Add two dealerships south of the jetty, three boats, two utes, saved ownership and fishing from anchored boats.
- [x] Add roaming fallow deer, deer-only hunting, protected wildlife and a five-species photo album.
- [x] Deepen every basin, adjust bottom rigs and fish depths, approximate refraction near shore and add underwater shadows.
- [x] Detail terrain, plants and animals, cache nearby vegetation and improve obstacle avoidance.
- [x] Export and restore each mode with photos, preview imports and undo the last replacement.
- [ ] Measure frame times and memory on a physical iPad during long drives and repeated dives. Check landscape and portrait controls and transferring files through Safari.

## Hidden water update

- [x] Added a secluded fishing spot with four additional schools, large Australian bass and freshwater catfish. The bank can be reached on foot. Mystery markers hide three locations until discovery. Four new stops add a fire tower, picnic ground, water tank and windpump.
- [x] Added a custom whiskered catfish model, species-specific bait responses, record tracking and a browser test covering both catches, release, journal entries and map secrecy. The fictional catfish is an extra species outside the original collection plan.

## Lake spacing, wildlife and quick travel

- [x] Separate the eastern lakes, extend Reed Creek and revise the trails. Increase walking and running speed on both desktop and touch.
- [x] Unlock eight destinations through visits, retain discoveries per mode and prevent travel while fishing.
- [x] Add wallabies, Pacific black ducks and a lakebed camera with freshwater shrimp and creek crayfish. Keep these additions observational. Regional references include the [Victorian Fisheries Authority](https://vfa.vic.gov.au/operational-policy/fisheries-management-plans/west-gippsland-fishery-management-plan/west-gippsland-fishery-management-plan-Jul-2008) and [Museums Victoria](https://collections.museumsvictoria.com.au/specimens/2394861).
- [x] Improve surface reflections, shallow water, rain rings, moving underwater light, weed motion, sand and gravel. Add 1024-pixel procedural textures and extra angler and equipment detail.
- [ ] Profile physical iPad frame times and memory on long runs. Reduce vegetation rebuild spikes, check camera clipping near foliage and refine animal movement around obstacles. Add a save export and restore workflow.

## Gippsland Reserve release

- [x] Explore 1 km² with seeded hills and woodland, grass, wildflowers, trails, timber fences, rabbits and birds. Enter the lit tent at South Camp, about 180 metres south of the jetty.
- [x] Enlarge the original lakes. Walk west to Lake Wattle and Blackwood Dam, linked by fishable Reed Creek. Switch between the reserve map, eastern lake guide and western school locations.
- [x] Six species populate 47 schools with 141 fish. Session variation changes feeding grounds, with a reliable practice school opposite the jetty.
- [x] Choose from 30 tackle items. Restore aim for the next cast and begin retrieving idle casts with no fish in pursuit. In Career, earn an extra A$150 for landing fish from any three lakes.
- [ ] Extend the trail system to new settlements, add wildlife sound and more species, and test performance on a physical iPad.

## Silver Reach release

This batch advances five milestones. The unchecked items below remain planned.

- [x] **1** Trip menu with separate Career and Free Roam saves, optional tips, manual saving, automatic saving and a campsite where you can rest until morning. Free Roam uses the existing browser save.
- [x] **2** Stow the rod, follow the line through five guides, pause or resume a slow retrieve and finish quickly. Fight time, rarity, rig and line appear in new journal entries. Timber and high tension wear the line during a fight.
- [x] **3** A moving lure attracts a second fish from nearby schools. Silver Reach adds three schools and a north track from Fernwater.
- [x] **4** The jetty counter and Tackle menu sell lines and rigs. Career starts with A$250 and pays first-catch and discovery bonuses.
- [x] **10** Stow and Trip buttons, keyboard shortcuts, contextual tips, line condition display and adjustable sound effects for casts, bites, reeling and landings.

## At a glance

| Area | Playable today | Next milestone |
|---|---|---|
| Fishing | Aim, charge, cast, strike, fight, net, release and photograph | Physical snags, aquarium transfers and additional species |
| Ecosystem | 10 playable species including 6 from the original 15, 51 freshwater schools and coastal fishing | Connect river, creek and estuary habitats to the other nine species |
| World | Five lakes, creek, 4 km² reserve, South Camp, tackle counter and Breakwater Beach | Riverside camp, first town, winding river and discoverable waypoints |
| Progress | Two saved modes, career bonuses, gear purchases, records and photos | Named saves, tutorial, missions and achievements |
| Transport | Walking, running, bike, boats, ramps, utes and dealerships | Vehicle upgrades and additional cargo |
| Life around fishing | Weather, day and night, journal, deer hunting and wildlife photography | Residents, seasonal events, homes, aquarium and trophy room |
| Platforms | Installable offline web app, PC and touch controls, portable saves | Storage recovery and physical iPad validation |

## 1. The first morning and saved games

**Player goal** — Start a trip, learn the basics or skip ahead, and return to the same place later.

- [x] Free Roam opens on Gumtree Jetty. All five lakes can be fished immediately. Purchases, balance, catches, photos and graphics settings persist locally.
- [ ] Add a main menu with New Game, Continue, mode and save selection, settings, controls and a clear loading indicator.
- [ ] **Career** begins at a riverside campsite with an older Australian ute, tent and camping supplies, a decent rod, spinning reel, basic line, tackle box, hooks, sinkers, floats, worms, soft plastics, other bait and lures, and a landing net.
- [ ] **Free Roam** allows relaxed exploration and fishing without required objectives. Give it independent save slots. Preserve the existing sandbox as an importable save.
- [ ] Offer a skippable interactive lesson covering movement, selecting tackle, aiming and casting, detecting bites, managing tension and landing a fish. Let the player make the first cast within one minute.
- [ ] Add manual saves, autosaves, multiple named slots, versioned migrations and export/import with photos. Persist time, position, mode, settings, inventory, money, vehicles, properties, aquarium, records, event results and missions. Recover gracefully from unavailable storage, full storage and interrupted writes.

**Check** — Quit halfway through the first trip, resume offline, then start Free Roam without overwriting Career. Import an old journal and equipment collection without duplicate rewards.

## 2. Fishing from first nibble to landing

- [x] Right-drag to aim. The water marker shows distance, depth and nearby fish. Hold left mouse or Cast to lock the marker. The target stays fixed while release timing changes flight speed and landing distance.
- [x] Animated rod and spinning reel, visible line, float, lure flight, ripples and school clues. Strike a bite, adjust drag, reel in bursts, monitor stamina and tension, avoid snapping the line, then scoop with the net. F starts a slow retrieve, finishes a retrieve or gives up an active fight.
- [ ] Add adjustable rig depth, weighted casts, floating and sinking tackle, lure retrieves, entry splashes, subtle nibbles, false takes and full float dips. Add rod lifts alongside slow retrieval.
- [ ] Let fish make sharp runs, break the surface, change direction and seek snags. Let rod angle steer fish away from branches. Model line strength, abrasion, remaining condition, slack and sensitivity. Show elapsed fight time and distance alongside the compact tension and stamina indicators.
- [ ] Keep the species uncertain until sighted or landed. Give a size estimate on surfacing, followed by a final run and net choice. Show rarity, measurements, records, location, time, gear, duration and photograph on the catch card.
- [ ] Allow release, retention for sale or transfer to an aquarium where eligible. Give protected and observation-only fish clear rules. Use labelled fictional game rules unless regulations have been verified. Award each catch once.

**Check** — A fish can take line under loose drag, be guided away from a snag, tire and be netted. A missed strike, snapped line or cancelled cast returns control without a payout. New players still get reasonable bite opportunities.

## 3. Living waters and the 15-species collection

- [x] Fish swim in schools, hunt minnows and seek submerged logs. Dive or U shows the same fish approaching the actual bait. Sand, plants, stones, logs, suspended particles, depth contours and changing visibility give the player clues.
- [x] Bites vary with the species, location, bait or lure, depth, temperature, time, weather and activity. There is light local drift and a daily feeding peak for each species.
- [ ] Add independent roaming fish, obstacle avoidance, stronger schooling, spawning areas and seasonal schedules. Introduce mud, shallow reed beds, river channels, flowing pools and tidal cover. Let measured local current and clarity affect bait drift and detection. Reduce simulation detail far from the player.
- [ ] Give each species a field entry with appearance, typical size range, habitat, feeding and activity patterns, speed, fighting strength, rarity and retention eligibility. Track observation separately from capture. Keep natural variation in size and markings.

### Species register

The first six entries are playable. Four additional species outside the original list bring the total to ten, including yellowfin bream, Australian salmon and tailor. Black bream remains a separate planned species. The remaining habitats are proposed game placements. The original European carp is the current Common carp entry and counts once.

| # | Species | Water or proposed habitat | Status |
|---|---|---|---|
| 1 | Common carp | Gumtree Bend | Playable |
| 2 | Rainbow trout | Gumtree Bend | Playable |
| 3 | Redfin perch | Gumtree Bend | Playable |
| 4 | Australian bass | Fernwater | Playable |
| 5 | Golden perch | Fernwater | Playable |
| 6 | Brown trout | Fernwater | Playable |
| 7 | Murray cod | Deep river bends and timber | Planned |
| 8 | River blackfish | Shaded creek pools | Planned |
| 9 | Common galaxias | Creek margins and schools | Planned |
| 10 | Australian grayling | Flowing river reaches, observation candidate | Planned |
| 11 | Short-finned eel | Slow backwaters | Planned |
| 12 | Long-finned eel | Deep pools and cover | Planned |
| 13 | Estuary perch | Estuary snags | Planned |
| 14 | Black bream | Brackish channels and jetties | Planned |
| 15 | Flathead | Sandy estuary flats | Planned |

**Check** — Follow a redfin from school to lure to journal. Switching cameras must preserve its identity. Observation-only entries must count toward the collection without requiring retention.

## 4. Tackle, the town shop and career economy

- [x] Tackle menu with five rods, five spinning reels, five line options, five rigs and ten reusable bait or lure choices. Rods change range and flexibility, reels change retrieval speed, and fish react differently to worms, spinners, sweetcorn and silver minnows.
- [ ] Build **Gippsland Bait & Tackle** as a walk-in store. Add a shopkeeper who recognises milestones, shelf browsing, comparisons, quantities, cart total, checkout and leave. Preserve the quick shop and share one inventory with the physical store.
- [ ] Add baitcasting reels, selectable line strengths, hooks, sinkers, floats, soft plastics, hard-body lures, spinnerbaits, simulated live bait, nets of different sizes, spare tackle boxes and a fish finder. Organise, save and upgrade compatible rigs.
- [ ] Decide whether consumable packs belong only in Career. Keep existing purchases usable.
- [ ] Earn through eligible fish sales, species challenges, fishing missions, achievements and competitions. Balance prices against ordinary trips. Keep every transaction in-game with no real-money purchases.
- [ ] Career milestones progress from first catch and species discovery to gear, tournaments, vehicles, boat ownership, a home, aquarium expansion and major fishing achievements.

### First-trip playtest from the original story

Use this as a repeatable example for testing pacing and rewards. Ordinary catches remain unpredictable.

1. Start on Day 1 at 6:30 am, clear skies and 17°C. Offer fishing, a riverbank walk, exploring camp or driving to town.
2. Cast a worm 18 m beside a log in 2.4 m of water. The float dips twice. Waiting five seconds triggers a downstream run in the example.
3. Start at 24 m with 72% tension and 96% stamina. Loosening drag gives another 8 m of line and drops tension to 38%. The golden tail surfaces. Guide it clear of timber, tighten slightly and bring it back to 12 m.
4. Net a 68 cm, 5.4 kg carp after 3 min 42 sec. Mark the size uncommon. Award **The First of Many** once and A$100, bringing the example balance to A$350. Record discovery 1 of 15, trophy photo, angler, worm, Day 1 and 6:38 am.
5. Offer another cast or a seven-minute in-game drive to the shop. Let the shopkeeper mention the catch.

**Original price examples in fictional A$** — 20 worms 8, soft-plastic pack 15, hard-body lure 22, spinnerbait 18, upgraded line 25, spinning reel 95, carbon-fibre rod 120, premium combo 220, large net 45, fish finder 180 and spare tackle box 35. These are balancing references for the future store.

## 5. Explore Gippsland

- [x] Gumtree Bend and Fernwater have a signed connecting trail, distinct fish populations, walkable banks and an M map showing player position, schools, depth preferences, tackle tips and feeding times.
- [ ] Expand in playable districts toward the original **10 × 10 km, 100 km²** fictional Gippsland region in Victoria. Begin with the campsite, winding river, small creeks and first town. Extend to freshwater lakes, estuary, forests, farmland and remote fishing areas. The current two-lake map is a small starting area.
- [ ] Join towns, houses, fishing shops and dealerships by country roads, bridges and dirt tracks. Mark fishable banks, jetties, ramps and campsites. Add discoveries, named waypoints, distances, routes and a way to return to camp if stuck.
- [ ] Combine procedural terrain with hand-placed landmarks and stream nearby districts. Keep named spots, owned items, habitats and parked vehicles stable across boundaries.
- [x] Walk, run, look around, hold tackle and switch between first and third person. Gravity and collision keep the angler on land.
- [ ] Add crouching, sitting, smooth camera transitions, context actions, doors and entering or leaving vehicles. Test steep slopes, obstructed cameras, buildings and recovery from blocked exits.

**Check** — Walk from camp to a river, set a waypoint for the tackle shop, reach it by road, then find the original fishing spot after reloading.

## 6. Vehicles, boats and dealerships

- [ ] Give Career players an old ute at camp. Add modern utes, four-wheel drives and bicycles. Support accessible steering, suspension, braking, engine sounds, parking, storage and entry or exit on both control schemes.
- [ ] Use vehicle dealerships for browsing, purchase and selection. Transfer fishing and camping supplies between player, property and vehicle. Save ownership, storage and parking locations.
- [ ] Open a boat dealership. Start with an affordable kayak, then small fishing boats, larger recreational boats and a tournament fishing boat. Include upgrades, moorings, launch ramps and a working fish finder.
- [ ] Model buoyancy, waves, drift, wakes, grounding, docking and safe disembarking. Adapt aiming, line behaviour, fighting and netting to a moving boat.

**Check** — Buy a kayak, launch at a ramp, fish offshore, return, save and recover the same boat and gear. Prevent purchases or cargo from duplicating.

## 7. Camp, weather and the passing day

- [x] One day lasts two real hours. Dawn, morning, midday, afternoon, sunset and night change light and fish activity. A compact offline weather display expands to show conditions, air and water temperature, wind speed, direction, gusts and visibility.
- [x] Clear periods, clouds, rain, fog and wind affect the lake. Sheltered areas and regional weather differences still need work.
- [ ] Discover campsites, unload the ute, pitch a tent, sit in a chair, manage food and stored gear, cook dinner and use an in-game campfire. Keep camping interactions simple.
- [ ] Sleep at camp or at home until a selected hour. Advance light, weather, feeding, shop hours, NPC schedules and events consistently. Make dawn fishing worth planning around.
- [ ] Add weather fronts, local shelter and gusts that change water conditions, boat handling, fish behaviour and sound. Keep the simulation fully available offline.

**Check** — Drive to a remote spot, camp overnight, wake before sunrise and catch a fish during its feeding window. Confirm supplies and time survive a reload.

## 8. Town life and fishing competitions

- [ ] Give shopkeepers, residents, anglers and competitors daily schedules, natural movement and relevant interactions. Let anglers choose spots, visibly cast, wait, reel in and occasionally land fish. Simulate distant characters cheaply.
- [ ] Add biggest fish, most fish and species-specific challenges, timed events and seasonal tournaments. Vary NPC skill, tackle and decisions. Use the same eligible waters, catch rules and time limits for everyone.
- [ ] Build an event screen for rules, entry, countdown, live standings, tie resolution, results, leaderboards, fictional prizes and trophies. Save event history and award prizes once.

**Check** — Finish an event against simulated anglers, reload the standings and display the trophy without repeating the payout. Free Roam remains available without entering.

## 9. Journal, home, aquarium and trophies

- [x] A paged field journal shows dated photos, catch location, measurements, gear, earnings, personal bests, longest and heaviest catches and collection progress. Earlier entries without photos have labelled illustrations. Catch photos can be downloaded.
- [ ] Add an angler profile, game day, rarity, fight duration, per-species catch counts, discovery history, full species notes, record achievements and collection completion. Support photo mode for both scenery and catches with optional hidden controls.
- [ ] Progress from tent to a walkable house with a bedroom, living area, kitchen, gear storage, garage and aquarium area. Purchase and upgrade properties, garages, furniture and storage.
- [ ] Build and decorate indoor aquariums with animated specimens, substrate, plants, rocks, lights, filtration and species information. Enforce simulated suitability, capacity and retention rules. Save individual fish and layouts.
- [ ] Create a trophy room with replicas of record fish, tournament trophies and journal photographs. Preserve previous records and allow display changes after a new personal best.

**Check** — Land a suitable fish, keep it once, transfer it to a tank, place a replica beside its journal photo and reload. A released fish can have a replica without appearing in the tank.

## 10. Controls, interface and sound

| Activity | Current controls | Remaining work |
|---|---|---|
| Move and look | WASD, Shift, right-drag, arrows, V, wheel and R. Touch joystick, Run, swipe, pinch and camera toggle | Rebinding, crouch, sit, contextual actions and driving |
| Fish | Hold and release left mouse or Space, strike, hold to reel, wheel for drag, Shift-wheel for zoom, F to recall, click to net | Rig controls, rod steering, line wear and clearer feedback during snags |
| Explore | M for map, U for underwater, T for tackle, Journal and weather buttons | Waypoints, inventory, vehicle selection, aquarium tools and photo mode |
| Touch | Simultaneous joystick and camera, cast, reel, drag, net, map and shop controls | Physical iPad testing, large vehicle and interaction controls, landscape layout and safe areas |

- [ ] Keep the normal screen uncluttered. Surface only relevant actions. Keep menus scrollable while suppressing accidental page scrolling, selection and zoom during play. Preserve the locked target while casting.
- [ ] Add locally stored, licensed or original ambience for rivers, wind through eucalyptus, Australian birds, rain, camp and nighttime. Add footsteps, splashes, drag, reel, line and vehicle sounds. Separate volume controls for ambience, effects, music and vehicles. Support mute and remember levels.
- [ ] Controller support came up in the wider brainstorm. Treat it as optional after PC and iPad controls are reliable.

## Next graphics pass

Keep the gameplay milestones above intact while improving the look of the game. Start with views players see every trip.

1. **Jetty and banks.** Compare the same sunrise, midday, sunset and rain views. Improve timber, wet rocks, logs, fallen branches, native ground cover, eucalyptus bark and leaves, terrain transitions, atmospheric fog, shadows and ambient occlusion. Keep the skybox and distant mountain layers.
2. **Rod, hands and fish.** Refine grips, reel rotation, line guides, bend and character animation. Improve species silhouettes, fins, eyes, scales, tail motion and trophy poses. Replace remaining stand-ins when suitable.
3. **Water and underwater light.** Keep slow local ripples and translucent shallows. Improve reflections, wind response, cast and landing splashes, depth colour, plant movement, visibility and underwater light. Preserve readable bite cues in glare and rain.
4. **Later locations.** Match visual quality across town interiors, camp, boats, vehicles, homes and aquariums. Add vehicle interiors where practical.
5. **Review.** Compare matched screenshots from first person, third person, underwater, landscape tablet and the catch journal. Measure frame time, memory and load cost before and after on PC and physical iPad. Avoid unmeasured frame-rate promises.

## Production and release checklist

- [x] Three.js, local assets, editable Blender fish source, Python export, GLB, GitHub Pages, installable manifest, versioned service-worker cache and local photo storage. Playable offline after initial caching.
- [ ] The original technical proposal included TypeScript, Vite and Rapier or equivalent. The current build uses JavaScript, direct Three.js and custom movement physics. Evaluate migration before streamed terrain and vehicles. Preserve offline play and old saves.
- [ ] Maintain editable Blender files for fish, rods, reels, lures, utes, boats, bikes, buildings, camping equipment, plants, rocks and props. Use consistent real-world dimensions, origins, PBR materials, preview renders, near and distant detail levels and optimised GLB exports. Keep asset and audio licences, credits and sources. Require approval for paid services or assets.
- [x] Low, Medium, High and Ultra presets adjust resolution, reflection budget, shadows and vegetation density.
- [ ] Add terrain streaming, distance-based detail, frustum culling checks, texture compression, pooling, spatial partitioning, adaptive quality and simplified distant simulation. Retain instanced greenery and efficient water shaders.
- [x] Chrome checks for both lake circuits, three Fernwater catches, movement, gravity, camera controls, simulated multi-touch, fishing, shops, rewards, journal photo readback and offline reload passed on the Fernwater build. Physical iPad performance remains unverified.
- [ ] Before each release, test cold start, missing assets, unavailable storage, save migration, input conflicts and all implemented menus. Repeat the cast-to-journal loop, inspect screenshots and test offline reload after installing updates. Add vehicle, property, camping and event tests as those features land.
- [ ] Ship source, production build, editable assets, asset credits, release notes, known issues, test results and README instructions for PC, iPad, installation and recovery. Keep the project isolated from unrelated files.
- [ ] Batch compatible work, test, fix regressions, commit and push. Publish game changes and verify the live build. If blocked, note the exact limitation and next action.

### Original brief coverage

| Original sections | Where to track them |
|---|---|
| 1–3 · Goal, technology, visuals | Overview, graphics pass, production checklist |
| 4–6 · World, start, movement | 1 and 5 |
| 7–10 · Fishing, species, underwater, gear | 2–4 and first-trip playtest |
| 11–14 · Transport, economy, homes, camping | 4, 6, 7 and 9 |
| 15–17 · Modes, competitions, journal | 1, 4, 8 and 9 |
| 18–22 · Weather, people, sound, interface, controls | 7, 8 and 10 |
| 23–25 · Saves, Blender, performance | 1, graphics pass and production checklist |
| 26–28 · Development stages, testing, handover | Milestones 1–10 and production checklist |

### Tackle expansion - shipped
- Added 18 rods, 20 species-targeted baits and 12 reusable hooks. Search rods by name and baits by species.
- Hook choice changes strike time and slack tolerance. Journal entries record the hook. Existing loadouts use the Standard J until upgraded.

### Live bait and fish fights
- Added cast nets, saved livewells, auto-equipping and underwater live bait movement.
- Added faster runs, sharper turns, deeper dives, higher jumps, rod kicks and speed feedback. Check motion comfort and touch reach on physical tablets.

### Daily life and camp polish
- Seven local anglers have individual schedules, shoreline routes, camps and rest periods. Nell drives between South Camp and Gumtree, and Ash walks to the tackle counter. Shop staff take staggered breaks.
- New facial details, articulated knees, cooking stoves, sleeping shelters, glowing coals, smoke, sparks and animated flames.
- Proposed two-player private trips are described in CO-OP.md. Networking remains future work.
- Seven fire rings work independently of tents. Thirteen switchable lamp posts at camps and piers attract insects at night.

### Hunting and ute maintenance
- Reworked the existing rifle view, added direct equip at Gumtree Hunting Store, and fixed reload input timing.
- Added speed-dependent steering, progressive braking, wheel movement and damped body tilt to utes.
- Updated sunlight, canopy shading and ute detail. Batched bodywork and deer coats, split scenery by shoreline and reduced redundant reflection passes.

### Model and material detail
- Bundled eight photographic materials for offline play. Updated clothing, camping equipment, cabin windows and trim, shop displays, transport and wildlife. Repeated hardware and cladding use instanced meshes.
- Offline verification checks that all eight new material maps decode successfully.

### Reserve expansion and hunting land
- Expanded to 2 km × 2 km. The central road view retains the original map scale. New perimeter roads connect four properties and the existing highway network.
- Buy a 300 m square property through Map → Hunting land. The sign unlocks the travel stop when visited. Each purchase unlocks deer hunting there. Public hunting, home upgrades and earlier travel numbers are preserved.
- Added save transfer coverage for ownership and locations outside the old boundary.

## Habitat and lighting pass

- [x] Blend dry slopes, woodland and fern gullies. Add granite, deadwood, stones, flowers, swaying foliage, nearby procedural trunks and a matching terrain height blend.
- [x] Animate freshwater plants and marine fronds, cull distant reef sections, move the sun and moon, add drifting pollen and volume-controlled wind and surf.
- [x] Give the existing reels individual housing, spool and grip proportions. Reuse metal, linen and leather surfaces.
- [ ] Profile the jetty and reef on a physical iPad at the 30 fps target.

## Close scenery and riding

- [x] Keep 3D trunks, branches and fixed leaf clusters at every distance, with simpler geometry farther away. Replace flat grass strips with wind-blown blade geometry and add finer terrain textures.
- [x] Widen the default vertical field of view to 66 degrees. Use E for nearby actions, Space for jumping and C for casting.
- [x] Keep rocks and bushes passable on foot and in vehicles. Keep manual hops, wheelies, whips and tabletops on the Outback MX 250.

- [x] Vary branch patterns, curve nearby leaf clusters and smooth canopy lighting across the 3D trees.
