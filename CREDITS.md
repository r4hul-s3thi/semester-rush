# Semester Rush · IIT MAHURA

## Character models and animation

The two selectable student rigs and the four classmate variants are original procedural 3D models. The geometry, skeletons, weights, clothing and motion curves are defined in `src/runner.js`. These model and animation assets are offered under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). They are assembled in memory and use Three.js bones and skinned meshes.

## Environment and artwork

- The motorcycle, helmet, convertible and bicycle in `src/vehicles.js` are original CC0 1.0 models. The wheel, door and pedal animation uses Three.js transforms. Boarding and dismounts in `src/lifts.js` blend with the procedural skeleton in `src/runner.js`. Vehicle engines, horn, cycle bell, pedal, latch and skid sounds are synthesized locally.

- The auto-rickshaw, animals, roadside characters, shop stalls, collectibles, archway and other street models in `src/street.js` are original procedural assets offered under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The post-processing shader and pooled particles in `src/effects.js` were created for this game.
- The guard rig, cap, security posts, corridor architecture, furniture, desk props and campus decorations in `src/runner.js`, `src/security.js` and `src/scenery.js` are original CC0 1.0 models. The security cone, rain and wet-road reflection shader are procedural.
- The five campaign scores, endless score, percussion, ambient effects and sound cues are synthesized by `src/audio.js` with Web Audio. All music and effects are original and use no external sound recordings.
- `src/course.js` generates the pavement texture, planting beds, architecture, clock, signs and street furniture. `src/game.js` creates the exam papers and contact shadows. The wordmark and controls use original SVG shapes and local fonts.
- The four PNG illustrations in `assets/` were created with the built-in OpenAI image generation tool for this game. The portrait sheet used the cover as its character reference. The complete prompt set follows below.
- [Sora Drift](https://somnath-07.github.io/sora-drift/) was viewed as a visual benchmark. No code, characters, audio or art from it are included.

## Local dependencies

| Files in vendor | Source | License |
| --- | --- | --- |
| three.core.min.js, three.module.min.js | [Three.js 0.180.0](https://www.npmjs.com/package/three/v/0.180.0) | MIT, three-LICENSE.txt |
| anton.woff2 | [Anton regular](https://www.npmjs.com/package/@fontsource/anton/v/6.0.0) | SIL OFL, anton-OFL.txt |
| barlow.woff2 | [Barlow 800](https://www.npmjs.com/package/@fontsource/barlow/v/6.0.0) | SIL OFL, barlow-OFL.txt |
| barlow-condensed.woff2 | [Barlow Condensed 800](https://www.npmjs.com/package/@fontsource/barlow-condensed/v/6.0.0) | SIL OFL, barlow-condensed-OFL.txt |
| bangers.woff2 | [Bangers regular](https://www.npmjs.com/package/@fontsource/bangers/v/6.0.0) | SIL OFL, bangers-OFL.txt |

## Image prompts

### assets/cover.png

```text
Use case: illustration-story. Create an extraordinary full-bleed landscape 16:9 wide anime game key visual, no text, for a sunny Indian college comedy parkour racing game. Hand drawn premium theatrical anime film poster with beautiful intricate ink linework, cel shadows, intense warm sun rim-light highlights and luminous hand painted background. Full-bleed single scene, the RIGHT 60% is the focus, the left 40% is clear environmental negative space for future title type. TWO charismatic original Indian B.Tech college students aged 21 are running frantically towards the viewer and slightly to the left, dynamic close 3/4 view, limbs foreshortened, breezy motion, running late for exams. Closest large main hero on the RIGHT at x=70%, face around 33% from top, handsome brown-skinned Indian anime college boy, very expressive wide amber brown eyes, tousled spiky dark navy black hair windblown, comically alarmed open mouth and tiny sweat drops. Open cobalt blue rolled-sleeve button-down shirt with fluttering tails over a white crew neck T-shirt, dark blue jeans, vivid tangerine orange backpack with dark straps, ID badge swinging on a red lanyard, dark wristwatch. His fist reaches toward the viewer. Behind him on the right edge at x=90% clearly visible second runner a pretty brown-skinned Indian girl with long dark ponytail and small earrings, wearing a mustard yellow embroidered kurti, fluttering teal dupatta, backpack, carrying a stack of books, also rushing, determined and dismayed. Frame from head to thighs, clothing cropped by lower frame. Keep BOTH faces fully inside. A few loose exam sheets with scribbles flying out, streaks of sunlight and airborne golden leaves, dynamic diagonal perspective, clean silhouettes. In the background around center a grand Indian red brick engineering college clock tower with cream trim, palms, tiny distant students with backpacks on the paved road, banyan trees, glowing sunbeams. Light brilliant turquoise blue sky and huge white sunlit soft-edged cumulus clouds. Keep left 40% calm, bright and light with just clouds, sunlit trees and campus path, low contrast, no foreground figures here. Rich palette of blues and sunny golden yellows and fresh green. Highly polished illustration. No titles, no legible writing, no logos, no interface, no borders.
```

### assets/faces.png

```text
Use case: illustration-story. A precise horizontal 2:1 two-cell game portrait sprite sheet matching the two Indian college student characters from the reference. Two EQUAL adjacent square panels with no gutter. Draw their beautiful, determined, upbeat face portraits in polished cel-shaded theatrical anime style with clear fine dark inks, sunny warm golden rim highlights, saturated color, lively confident smiles and sparkling dark brown eyes. Left half: the brown skinned Indian male college student with unruly thick spiky dark navy black hair, royal blue collared open shirt, white tee and orange backpack straps, facing slightly right in 3/4 profile. Flat solid deep sky-blue background with subtle pale cyan manga halftone dots and diagonal speed lines. Right half: the brown skinned Indian female college student with black high ponytail and windblown side bangs, silver jhumka earrings, mustard yellow kurti and vivid teal dupatta over shoulders, facing slightly left in 3/4 profile. Solid coral orange background with subtle light peach manga halftone dots and speed lines. Same head size, both in tight head-and-shoulders crop. Center faces at x=25% and x=75%, eyes on horizontal midline. Hair should touch top of frame, both chins at 76% from top. No divider line or borders. Absolutely no text, no logos. No extra figures.
```

### assets/sky.png

```text
Use case: stylized-concept. A wide panoramic 2:1 background SKY ONLY texture for an original cel shaded 3D anime parkour game. Premium hand painted anime theatrical movie background art. Looking straight out to horizon. A glorious sunny blue early morning sky with massive luminous towering cumulus cloud banks billowing up from the lower edge on the left and right side, some tiny thin high wind-swept wisps in the center. Deep cerulean blue at the very top grading through brilliant light cyan to very pale warm buttery ivory at the bottom. Fluffy sculpted clouds with luminous warm cream white sunlit rims, delicate cool pale periwinkle and pale turquoise cel shaded brushstroke shadows, strong sunlight coming from upper right, serene yet exhilarating. Bottom 16% fades to even soft warm ivory haze. Especially beautiful warm and cool contrast, high quality anime background detail, painterly shapes, graphic. No sun disc, no text, no foreground, no people, no birds, no horizon line, no land, no structures or objects. Sky only.
```

### assets/tree.png

```text
Use case: stylized-concept. One isolated full tree with transparent background as a high quality layered scenery asset for an anime game. A large majestic Indian rain tree from a slight low angle, distinct forked thick warm brown irregular trunk, reaching branches and very wide lush spreading irregular canopy of leafy green foliage. Painterly theatrical anime background style with crisp cel shaded shapes, beautiful detailed clusters of small leaves, abundant dappled warm golden morning sunlight, bright sunlit yellow-green highlights from the UPPER RIGHT, deep cooler forest teal greens in the shaded lower branches. Leaves catch the light delicately. Complicated intricate natural silhouette with small gaps through the foliage. Full tree from roots to crown, centered with narrow transparent padding on all sides. Slightly wider than tall. No floor, no shadow on ground, no grass, no sky or other scenery, no people or text, no border.
```
