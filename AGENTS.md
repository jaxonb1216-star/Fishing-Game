# Fish Hunt 2027 development rules

- Group as many compatible roadmap improvements as can be implemented and tested together into each update. Prioritise a playable result. Separate unrelated high-risk work so it can be rolled back independently.
- Before completing a batch, update ROADMAP.md, run the browser tests, inspect changed visuals and fix regressions. Report any untested devices or limitations.
- Commit each verified batch locally. Push verified batches to main on origin (https://github.com/jaxonb1216-star/Fishing-Game). Check remote history first and preserve existing work. After pushing a game update, run node publish.cjs and verify the live Pages build with node verify-web.cjs --live. Never create a remote, publish a repository or force-push without explicit approval.
- Continue with the next ready roadmap work when asked to progress the project. Keep save data backwards compatible. Keep test profiles and generated checks out of commits.
- Preserve offline play, keyboard and mouse controls, touch input, and the existing fishing loop. Use original or appropriately licensed assets.


