# Fish Hunt 2027 roadmap

## Playable today

Gumtree Bend has two lakes connected by a signed walking trail, jetty, fishing from both banks, two player cameras, mouse and touch input, six fish species, animated tackle, an in-game shop, coin rewards and a photo journal. Three.js and the fish models run locally. The Blender source is included.

The skybox, three mountain ridges, instanced eucalyptus canopy, baked terrain ambient occlusion and slow ripples form the current scenery baseline. The simulation includes a two-hour day, wind, changing clouds, fog and rain. The inline weather panel reports simulated values.

## 1. Living underwater ecosystem — in progress

The first version shares fish identity and movement between surface and underwater views. Seven schools patrol Gumtree Bend and Fernwater. Predators chase small fish, fish shelter by logs and a redfin can approach the actual lure. Select Dive while waiting for a bite. The surface and underwater camera share a contoured lake bed with a deeper channel, rocks and weed patches. The cast marker reports water depth and the line responds to a light simulated drift.

- Implemented in the second batch — four distinct bait models, a side-on pursuit camera, feeding cues, faster minnow escapes and longer shelter periods in rain.
- Local drift, separate lake habitats and species-specific peak feeding hours are implemented. Next add spawning seasons and nine more species. Author fish in Blender, export through fish.py and validate scale and animation in both cameras.
- Finish when players can track one fish from its school through a strike and landing, and different habitats reward different tackle.

## 2. Dynamic weather and environments — in progress

- Implemented — temperature preferences, time of day, rain and wind effects on feeding. Next add distinct weather fronts, sheltered coves, sunset colours and weather audio.
- Low, Medium, High and Ultra presets adjust pixel density, reflection resolution, grass density and shadows. Benchmark the lake, reflections and vegetation on a physical iPad and PC. Optimise foliage and water before expanding the map.
- Check that target markers and fish remain readable in fog, rain and low light.

## 3. Physical tackle shops

Build a walk-in lakeside store and interactive displays for rods, reels, lures and bait. Reuse the tackle catalogue, owned items, wallet and equip logic. Verify that buying in person and using the quick menu cannot double-charge or lose gear.

## 4. Boat dealerships and exploration

Start with a low-cost kayak, then add powered boats and a tournament fishing boat. Build water collision, buoyancy, launch ramps, moorings, a dealership and persistent ownership. Verify fishing, netting and safe disembarking from every boat.

## 5. Fishing competitions

Add NPC anglers, timed species and largest-catch events, trophies and fictional prize coins. Use the same lake and catch rules for every angler. Check ties, interrupted sessions and duplicate rewards.

## 6. Home, personal aquarium and trophy room

- Build an accessible house. Choose eligible fish for a custom aquarium with substrate, plants, lighting and saved layouts.
- Display replicas of the biggest catches alongside dated photographs and competition trophies. Link displays to the journal so a new record updates the correct species.
- Test save migration with older journals and missing photos.

## 7. Camping and remote fishing

Build connected roads, a drivable ute, campsites and remote waters. Add tent placement, cooking dinner and overnight rest that advances weather and fish schedules. Test leaving and returning with all owned gear intact.

## Release gates

Run the movement, fishing, retrieval, camera, journal and save tests after every batch. Check PC and real iPad performance separately. Before a public build, provide installation and offline caching, save backup and restore, asset credits and regression results. The larger Gippsland open world, vehicles and installable app remain planned.


## Web app milestone

GitHub Pages deployment, standalone app manifest, home-screen icons and versioned offline cache. Confirm installation and storage behaviour on a physical iPad before claiming iPad validation. Save transfer between devices remains planned.


