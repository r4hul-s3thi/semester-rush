# SEMESTER RUSH

**[Play in your browser](https://r4hul-s3thi.github.io/semester-rush/)**

It's 8:45 AM. Your B.Tech exam starts at 9. Race four backbenchers across 2.14 km to seat 42 at **IIT MAHURA**. Select a runner, edit the name and press the yellow route button to begin. The runner moves forward automatically.

## Campaign

| Stage | Distance | What to watch for |
| --- | ---: | --- |
| Hostel Rush | 400 m | Climb the stairs, duck under rooftop laundry and jump the LAN cables. |
| Market Mayhem | 640 m | Weave through the rainy bazaar and watch for lift offers. |
| Main Gate | 300 m | Get through the security checkpoint without attracting attention. |
| Campus Sprint | 560 m | Race across campus past the festival stalls and lawns. |
| Exam Hall Finale | 240 m | Vault desks, avoid the professor and reach seat 42. |

The clock advances a minute every 20 seconds of running. Choose **Next stage** to carry your time forward. Pauses, introductions and results stop the clock. A finish before the bell unlocks the next map. Retries and map selection use your best saved checkpoint with enough time left for another attempt. The Maps menu also offers **Endless** right away. Each 640 m lap gets faster until you hit the speed limit. The third hit ends the run.

Beat the stage par, complete your three-item kit and avoid hits to earn all three stars. At the Main Gate the third star rewards passing undetected. The results show each objective separately.

## Controls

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
| Use the gate action | E | Tap the yellow action button |
| Pause | Esc | Tap pause |

Move early to avoid autos and the professor. Time your jump or slide as the prompt turns yellow. String together close calls and clean moves for a combo and short speed boosts. Hits break the combo and slow you down. The strict professor in the final hall gives a longer penalty.

## Past the guard

Collect the ID card, hall ticket and pen inside the gold rings. Items from completed hostel and market runs count toward the gate check. Missing items increase how far the guard can see and hear you and how quickly suspicion builds.

Release sprint to sneak. Stay outside the cone or press the gate action when you see **Hide** behind a parked auto or **Blend in** near the group. Sprint again to leave cover. When **Throw paper** appears, use your one distraction to turn the guard away, then dash past him. If his meter fills, sprint after the scolding to escape detention.

## Catch a lift

Look for five offers in Market Mayhem, Campus Sprint and each endless lap. Flag a ride when the yellow control appears. Each offer expires as its bar runs out. Let it pass to keep running. Each driver has a drop point and you can hop off early.

- **Friend’s bike** arrives near the start. Steer and jump over the first barricade. Hitting an obstacle ends the ride.
- **Senior’s car** appears after the first low rail. The senior drives through the market and protects you from hazards. Stay for the traffic jam or get out and run.
- **Junior’s cycle** arrives after the first wall run. Tap to build speed, dodge the auto and duck under the next rail. The meter shows your remaining pedal power.

The speaker button and pause menu have separate music and effects sliders. Web Audio starts when you begin a run. Each map has its own score, and the tempo rises as the bell approaches. The game saves your runner, mix, route, unlocked stages, gate items, checkpoints, stars, best times and endless record in local storage for this browser and site.

## Sources

All runner rigs, street models, animation, UI graphics, lighting effects, music and sound effects were authored for this project. The four illustrations were generated with OpenAI image generation. See the [asset credits and prompts](CREDITS.md) for full details. Local dependencies include [Three.js](https://www.npmjs.com/package/three/v/0.180.0), [Anton](https://www.npmjs.com/package/@fontsource/anton/v/6.0.0), [Barlow](https://www.npmjs.com/package/@fontsource/barlow/v/6.0.0), [Barlow Condensed](https://www.npmjs.com/package/@fontsource/barlow-condensed/v/6.0.0) and [Bangers](https://www.npmjs.com/package/@fontsource/bangers/v/6.0.0).

## Run locally

Serve this directory over HTTP with a static server, for example `python -m http.server 8000 --bind 127.0.0.1`, and open [localhost](http://127.0.0.1:8000/). Use a browser with WebGL 2. Three.js, the fonts and all artwork are bundled locally.

The renderer automatically reduces resolution, anti-aliasing and some effects when frame times rise. Actual speed depends on the device. Market reflections use a reduced-resolution camera and refresh every second or third frame.

## Deploy on GitHub Pages

1. Commit the contents of this directory to the root of the repository on `main`. Keep `index.html`, `style.css`, `src/`, `assets/`, `vendor/` and the license files together.
2. In **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/ (root)**, then save.
3. Wait for the Pages deployment to finish in **Actions**. Open the published URL and press **Hostel Rush**. Later pushes to the branch redeploy automatically.

All game paths are relative. There is no build step, server application or remote asset service.

[Vibe coded by r4hul.py](https://www.instagram.com/r4hul.py/) · [Credits and licenses](CREDITS.md)

## Voice clips (optional)

Record MP3s into `assets/voices/`. Missing files are skipped silently. Suggested lines:

| File | Line |
|---|---|
| syllabus.mp3 | भाई, सिलेबस क्या है? |
| notes.mp3 | मेरे नोट्स! बस दो ही पन्ने! |
| block.mp3 | भाई, गलत ब्लॉक! |
| proxy.mp3 | प्रॉक्सी लगा दे! |
| roll.mp3 | रोल नंबर याद है? |
| one_night.mp3 | एक रात काफ़ी नहीं थी! |
| wait.mp3 | अरे रुक जा! |
| wrong_subject.mp3 | मैंने गलत सब्जेक्ट पढ़ लिया! |
