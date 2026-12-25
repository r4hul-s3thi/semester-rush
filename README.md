# SEMESTER RUSH

**[Play in your browser](https://r4hul-s3thi.github.io/semester-rush/)**

It's 8:45 AM. Your B.Tech exam starts at 9. Race four backbenchers down Hostel Road, through the market and across the finish line at **IIT MAHURA**.

Phase 3 is a 320 m street race with three optional lifts. Choose a runner, enter a name and press Start run. The runner moves forward automatically. The exam clock advances one minute every four seconds of play.

| Move | Keyboard | Touch |
| --- | --- | --- |
| Steer | A / D or left / right arrows | Swipe left / right |
| Sprint | Hold W | Hold the play area |
| Jump | Space | Swipe up |
| Slide | S | Swipe down |
| Vault | Sprint and jump at a barricade | Hold and swipe up at a barricade |
| Wall run | Sprint near the striped wall and jump | Hold by the wall and swipe up |
| Take a lift | E | Tap Take lift |
| Hop off a bike or car | E | Tap Hop off |
| Pedal a cycle | Tap E repeatedly | Tap Pedal repeatedly |
| Return a cycle | Hold E | Hold Pedal |
| Pause | Esc | Tap pause |

Move early to avoid autos and the professor. Time your jump or slide as the prompt turns yellow. String together close calls and clean moves for a combo and short speed boosts. Hits break the combo and slow you down. Collect the ID card, hall ticket and pen inside the gold rings. In this phase the collection appears in your results. Gate checks come later.

## Catch a lift

Flag a ride when the yellow control appears. Each offer expires as its bar runs out. Let it pass to keep running. Each driver has a drop point and you can hop off early.

- **Friend’s bike** arrives near the start. Steer and jump over the first barricade. Hitting an obstacle ends the ride.
- **Senior’s car** appears after the first low rail. The senior drives through the market and protects you from hazards. Stay for the traffic jam or get out and run.
- **Junior’s cycle** arrives after the first wall run. Tap to build speed, dodge the auto and duck under the next rail. The meter shows your remaining pedal power.

The speaker button and pause menu have separate music and effects sliders. The audio starts when you begin a run. The game stores the runner, sound levels and fastest street time in local storage.

## Sources

All runner rigs, street models, animation, UI graphics, lighting effects, music and sound effects were authored for this project. The four illustrations were generated with OpenAI image generation. See the [asset credits and prompts](CREDITS.md) for full details. Local dependencies include [Three.js](https://www.npmjs.com/package/three/v/0.180.0), [Anton](https://www.npmjs.com/package/@fontsource/anton/v/6.0.0), [Barlow](https://www.npmjs.com/package/@fontsource/barlow/v/6.0.0), [Barlow Condensed](https://www.npmjs.com/package/@fontsource/barlow-condensed/v/6.0.0) and [Bangers](https://www.npmjs.com/package/@fontsource/bangers/v/6.0.0).

## Run locally

Serve this directory over HTTP with a static server, for example `python -m http.server 8000 --bind 127.0.0.1`, and open [localhost](http://127.0.0.1:8000/). Use a browser with WebGL 2. Three.js, the fonts and all artwork are bundled locally.

GitHub Pages serves the root of the `main` branch. The site uses relative paths and needs no build step.

[Vibe coded by r4hul.py](https://www.instagram.com/r4hul.py/) · [Credits and licenses](CREDITS.md)
