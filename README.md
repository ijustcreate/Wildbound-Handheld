# Wildbound Worlds · Handheld Edition

*A living pixel-art adventure, made for the palm of your hand.*

**[▶ Play Wildbound Handheld Web Alpha](https://ijustcreate.github.io/Wildbound-Handheld/alpha-handheld/)**

[Main Wildbound repository](https://github.com/ijustcreate/Wildbound) · [Regular Wildbound Web Alpha](https://ijustcreate.github.io/Wildbound/alpha/) · [Project presentation](https://wildbound-worlds-pitch.felix13.chatgpt.site/) · [Share a bug or idea](https://ijustcreate.github.io/Wildbound/feedback/)

## Current Alpha · East Forest renderer hotfix

**v0.1.8-candidate8** is the dedicated 720 × 480 handheld browser release. The regular browser edition remains at its own permanent Alpha address. Both editions share the game’s ongoing development, but they keep separate local saves.

Explore **Moonblossom Sanctum**, a moonlit magical garden, and **Verdant Glasshouse**, a greenhouse-inspired botanical refuge. Both are reached through the Floo network with their own map, encounters and return hearth, and preserve their state on revisit.

The violet Moonblossom Sanctum now includes a large, wall-dwelling Stalker that emerges and retreats through its openings, five aggressive Hive Stalkers, and a larger Hive Queen. Original Wildbound-native eight-direction creature art and animation support stalking, movement, clearly readable attack windups and strikes, reactions and defeat; visual anatomy has genre-inspired influences, not redistributed donor model files or copied animation tracks. The creatures preserve encounter progress on save and revisit, and new hive spawns also seed correctly in existing expeditions.

The Hive Queen’s head and layered crest retain the revised original art from playtest feedback.

Moonblossom now has three persistent brood eggs with animated emergence and eight-direction skitterlings, telegraphed acid puddles that dry out, and spreading hive floor that slows grounded explorers and recedes when the hive is cleared. The existing hive creatures and both Floo areas remain in place. Melee weapons now follow movement-facing rather than the right stick or mouse, queued combos use the latest movement direction, and ranged aim remains independent.

The East Forest railway rendering fix replaces worker-transferred floor ImageBitmaps with locally owned raster surfaces using the same raw RGBA pixels. Actual Windows GPU control tests restored the train and railway without changing the artwork or disabling acceleration; the browser and native sources share the tested correction. All Hive Infestation and melee improvements remain included.

This playtest update includes the Burrow Blitz and beach encounter revisions, companion and status-effect fixes, improved map/reader and controller interaction, vehicle and scooter controls, mountain and Mermaid Lagoon art/pathing, Vixen Queen motion and gear, defeat/chess interface corrections, staircase sounds, shoreline camp clearance, plant performance and individual Bullywug appearance, lobby Floo visits and character-switch confirmation, castle rendering/interaction, and clearer frog-duel cues.

The handheld edition is tuned for the small display, not a promise of 30 FPS on every H700 device. Physical ROCKNIX/RetSurf compatibility and performance are still being tested. The [native QA download page](https://ijustcreate.github.io/Wildbound-Handheld/alpha-handheld/downloads/) includes checksum-pinned source-delta packages for exact matching baselines; these are not standalone installers or firmware. The [browser release manifest](https://ijustcreate.github.io/Wildbound-Handheld/alpha-handheld/release-info.json) records the actual target and version.

The prior [v0.1.7-candidate7 browser release](https://ijustcreate.github.io/Wildbound-Handheld/alpha-handheld/releases/v0.1.7-candidate7/) remains playable as a fallback. The [candidate6 archive notice](https://ijustcreate.github.io/Wildbound-Handheld/alpha-handheld/releases/v0.1.6-candidate6/) links to its [exact immutable historical source tree](https://github.com/ijustcreate/Wildbound-Handheld/tree/d53ff5c6efd78236637d1bedbc2e49f860ea20d3/alpha-handheld/releases/v0.1.6-candidate6). The older [candidate5](https://ijustcreate.github.io/Wildbound-Handheld/alpha-handheld/releases/v0.1.5-candidate5/), [candidate4](https://ijustcreate.github.io/Wildbound-Handheld/alpha-handheld/releases/v0.1.4-candidate4/), [candidate3](https://ijustcreate.github.io/Wildbound-Handheld/alpha-handheld/releases/v0.1.3-candidate3/) and [candidate2](https://ijustcreate.github.io/Wildbound-Handheld/alpha-handheld/releases/v0.1.0-candidate2/) archive notices still link to their historical commits. Older full hosted runtimes were rotated out of the active Pages artifact to stay below its size limit; nothing was removed from Git history and all native prerequisite downloads remain available.

## About Wildbound

Wildbound is a storybook pixel adventure where the roll of a living board brings imagination to life. Create an explorer, roll the dice, and step into a world full of creatures, hidden paths, puzzles, strange encounters, and discoveries.

Play at your own pace: there will be adventures where you fight monsters and collect equipment, but also places to sit by a campfire, catch a train through the wilderness, read a book, look through a telescope, or stop at the arcade for another game. The world is meant to be played with, not just beaten.

Wildbound began as a small, board-game-inspired prototype and grew into a connected world of adventures, original pixel-art characters, interactive environments, and creative tools. It's an AI-assisted independent game project built by Felix Embree, with an emphasis on imagination, experimentation, and sharing the creative process.

## Two ways to play

| Edition | Best for | Play |
| --- | --- | --- |
| **Handheld Web Alpha** | Small 3:2 screens, single-player exploration and controller-first play | [Launch Handheld Alpha](https://ijustcreate.github.io/Wildbound-Handheld/alpha-handheld/) |
| **Regular Web Alpha** | Desktop browsers, larger displays, touch play and local co-op | [Launch Wildbound Alpha](https://ijustcreate.github.io/Wildbound/alpha/) |

The handheld edition has its own release channel, screen layout and save namespace. This repository publishes that dedicated edition; the [main Wildbound repository](https://github.com/ijustcreate/Wildbound) remains the home of the game, its source and creative tools.

## An adventure beyond the board

| Mode | How it plays |
| --- | --- |
| **Wildbound** | Begin at the Homestead board and unlock new adventures. |
| **Classic** | Roll the board and face encounters in a chosen destination. |
| **The Wilds** | Explore the Wild Lands on foot or by train. |
| **Worlds** | Create persistent local worlds from a seed and world pack. |

- **Explore living places.** Discover forests, beaches, icy regions, villages, caves and secret passages. Encounter changing weather, wildlife, light and time of day.
- **Make your explorer your own.** Customize your appearance, collect outfits and equipment, find treasure, and develop your abilities.
- **Fight, befriend and discover.** Learn combat and magic, encounter creatures and bosses, and bring companions along.
- **Take the scenic route.** Ride the railway, browse shops, investigate hidden rooms, or explore what lies beyond the next portal.
- **Take a break at Felix's Arcade.** Play pixel-art arcade games, chess and other diversions inside the world.

## Built for handheld play

The H700 handheld target is designed around a **720 × 480 (3:2)** screen, particularly the Anbernic RG34XXSP running ROCKNIX. The goal is to preserve Wildbound's richly detailed pixel art and gameplay while making it easier to read, navigate and play on a small display.

- Controller-first menus and button prompts.
- Compact HUD, maps, inventory and dialogue, with layouts tailored to the small screen.
- Room for the actual gameplay, especially in the arcade and reading interfaces.
- Reduced-resolution internal rendering, crisp nearest-neighbor scaling, and ongoing memory and rendering optimization.
- Dedicated handheld browser saves and separately packaged native ROCKNIX updates.

This is an **active Alpha**, not a final performance-certified release. Layout improvements and performance work are tested on reference systems and handheld hardware as it becomes available. Actual frame rate and device compatibility can vary.

## Getting started

1. Open the [Handheld Web Alpha](https://ijustcreate.github.io/Wildbound-Handheld/alpha-handheld/) in a compatible browser.
2. Press a controller button, choose or create your explorer, and enter the lobby.
3. Try the movement and interaction controls, select a difficulty and adventure at the board, then ready up.
4. Use **Camp → Controls** to review your bindings.

A controller is recommended. The browser edition requires no account. Characters and progress are saved locally in your browser profile; clearing site data can remove them. The regular web edition, handheld browser edition and native handheld installation have distinct save profiles.

For ROCKNIX, use the verified native handheld package and updater for your installed version; the browser link above is not a ROCKNIX firmware image. Keep your existing system card and saves intact when updating.

## Development and creative tools

Wildbound's [main source branch](https://github.com/ijustcreate/Wildbound/tree/Wildbound_worlds) contains the game engine, art, world packs, and Studio tools for creating characters, creatures, rigs, environments, dialogue and adventures.

- [Main project README and development history](https://github.com/ijustcreate/Wildbound#readme)
- [Local worlds and content packs](https://github.com/ijustcreate/Wildbound/blob/Wildbound_worlds/docs/LOCAL_WORLDS.md)
- [Rig workflow](https://github.com/ijustcreate/Wildbound/blob/Wildbound_worlds/RIG_WORKFLOW.md)
- [Railway controls and workshop](https://github.com/ijustcreate/Wildbound/blob/Wildbound_worlds/docs/railway-system.md)

This companion repository holds the published handheld web edition and release artifacts. Game development belongs in the main repository so improvements can reach both editions where applicable.

## Help shape Wildbound

I want Wildbound to be a place where imagination turns into something you can explore, and where the creative process is worth sharing. Try the game, tell me what feels good, show me what breaks, and bring your own ideas.

[Share feedback](https://ijustcreate.github.io/Wildbound/feedback/) · [Browse the main repository](https://github.com/ijustcreate/Wildbound) · [Play the handheld edition](https://ijustcreate.github.io/Wildbound-Handheld/alpha-handheld/)
