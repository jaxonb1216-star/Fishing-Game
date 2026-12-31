# Two-player co-op proposal

This is a design for a future update. The current game runs locally.

## First playable milestone

Keep solo play and the offline cache intact. Add Play with a friend to the menu with Create private trip and Join trip. The creator shares a short-lived invitation. Run a small Node.js game server on a separate host with secure WebSockets. Keep the game itself on the existing static site. Start with one region around Gumtree Bend, two player slots, and no account or public matchmaking requirement.

Extract one player state object from the single globals in game.js. Keep the camera, touch controls, graphics settings and menus on each device. Send movement inputs with sequence numbers to the server. Simulate the shared world at a fixed 20 steps per second, send snapshots 10 times a second initially, and measure bandwidth and frame time on iPad. Predict local steps, correct against confirmed positions and interpolate remote poses between updates. Send the player outfit and name on join or change. Clone a character rig once on each device and animate it from movement and activity.

Send shared game time, world seed, weather and NPC schedule version on join. Use localDay in reserve.js to reconstruct the same routine on each device. Send exceptions such as road delays as world events. Opening a journal or shop must stop only local controls. Require both players to accept a time skip or a region change.

**Acceptance test** Join from desktop and iPad. Walk past each other at the jetty. One player opens the journal while the other keeps moving. Both see the same angler and time on closing it.

## Fish together

Move the cast, bite, fight, landing and reward transitions into a shared simulation module without DOM dependencies. Give each cast its own line, hook, tension, drag, catch ID and input sequence. The server assigns fish IDs and resolves competing strikes. Replicate the rod tip, float and fish positions for the friend. Keep water effects, spray and rod movement local. Each person keeps their own livewell and journal. Use a separate co-op inventory during the prototype. Record a landing once by catch ID even on reconnect.

**Acceptance test** Cast at the same school simultaneously. One player misses while the other lands a fish. Check that both lines clear, only the correct journal changes, and reconnecting cannot duplicate a catch.

## Share a ute or boat

Replace the single ride reference with a vehicle registry keyed by ID and a seat map. Define driver and passenger attachment points per model in expedition.js. Keep single-seat craft and bikes solo. The server approves entry by proximity and reserves an empty seat atomically. Only the driver can steer. Replicate the vehicle transform, speed and seat IDs together, then position both characters relative to the same vehicle. Use coast.js for local wave motion on the shared hull.

Allow the passenger to cast from a boat at low speed. Require lines in before accelerating. Stop safely on driver disconnect, let the passenger take the helm after stopping, and preserve the parked location. Check exits against land, water, obstacles and occupied seats. Reject auto-call while either player is aboard.

**Acceptance test** Race for the same seat, drive together, swap drivers, launch a boat, fish from both seats, and disconnect mid-trip. Repeat under latency and packet stalls. Verify that returning to solo preserves the original save.

