# SEMESTER RUSH

**[Play in your browser](https://r4hul-s3thi.github.io/semester-rush/)**

It's 8:45 AM. Your B.Tech exam starts at 9. Race four backbenchers down Hostel Road, through the market and across the finish line at **IIT MAHURA**.

Phase 2 is a 320 m street race. Choose a runner, enter a name and press Start run. The runner moves forward automatically. The exam clock advances one minute every four seconds of play.

| Move | Keyboard | Touch |
| --- | --- | --- |
| Steer | A / D or left / right arrows | Swipe left / right |
| Sprint | Hold W | Hold the play area |
| Jump | Space | Swipe up |
| Slide | S | Swipe down |
| Vault | Sprint and jump at a barricade | Hold and swipe up at a barricade |
| Wall run | Sprint near the striped wall and jump | Hold by the wall and swipe up |
| Pause | Esc | Tap pause |

Move early to avoid autos and the professor. Time your jump or slide as the prompt turns yellow. String together close calls and clean moves for a combo and short speed boosts. Hits break the combo and slow you down. Collect the ID card, hall ticket and pen inside the gold rings. In this phase the collection appears in your results. Gate checks and ride mechanics are for later phases.

The speaker button and pause menu have separate music and effects sliders. The audio starts when you begin a run. The game stores the runner, sound levels and fastest street time in local storage.

## Sources

All runner rigs, street models, animation, UI graphics, lighting effects, music and sound effects were authored for this project. The four illustrations were generated with OpenAI image generation. See the [asset credits and prompts](CREDITS.md) for full details. Local dependencies include [Three.js](https://www.npmjs.com/package/three/v/0.180.0), [Anton](https://www.npmjs.com/package/@fontsource/anton/v/6.0.0), [Barlow](https://www.npmjs.com/package/@fontsource/barlow/v/6.0.0), [Barlow Condensed](https://www.npmjs.com/package/@fontsource/barlow-condensed/v/6.0.0) and [Bangers](https://www.npmjs.com/package/@fontsource/bangers/v/6.0.0).

## Run locally

Serve this directory over HTTP with a static server, for example `python -m http.server 8000 --bind 127.0.0.1`, and open [localhost](http://127.0.0.1:8000/). Use a browser with WebGL 2. Three.js, the fonts and all artwork are bundled locally.

GitHub Pages serves the root of the `main` branch. The site uses relative paths and needs no build step.

[Vibe coded by r4hul.py](https://www.instagram.com/r4hul.py/) · [Credits and licenses](CREDITS.md)
