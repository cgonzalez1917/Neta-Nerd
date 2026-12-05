# Emissivity: why shiny metal fools the camera: deep dive {#top}

*Level: II*

[← Level II concepts: Emissivity: why shiny metal fools the camera](#/study/concepts-level-2.md/emissivity) · [All Level II concepts](#/study/concepts-level-2.md)

An infrared camera doesn't measure temperature directly. It measures infrared energy arriving at its lens and works out a temperature. Emissivity is why that can go wrong.

## The physical picture {#picture}

*Level: II*

Everything above absolute zero gives off infrared energy, and hotter things give off more. An ideal emitter (a "blackbody") gives off the most possible at its temperature.

Real surfaces give off only a fraction of that ideal amount. That fraction is **emissivity**, from 0 to 1. For an opaque surface, whatever it doesn't emit, it reflects: low emissivity means high reflectivity.

- Dull, painted, taped, or oxidized surfaces: high emissivity, emit strongly, reflect little.
- Clean, shiny metal: low emissivity, emits weakly, reflects a lot.

![High-emissivity surface radiates strongly; shiny metal radiates weakly and reflects its surroundings](knowledge/img/deep/emissivity.svg)

## Why shiny metal reads wrong {#why}

*Level: II*

The camera collects everything coming off the surface: its own emission plus whatever it reflects. On a shiny bus bar, most of what reaches the camera is reflected energy from the room, the sky, a light, or you. The camera, assuming a high emissivity, reports a temperature that has little to do with the bus.

Usually that makes shiny metal read **cooler** than it really is. Sometimes it shows a **hot spot that's really a reflection** of something warm nearby.

## On test gear and in the field {#field}

*Level: II*

- **Compare like with like:** same material, same finish, same angle, on each phase.
- **Move around:** a reflection moves when you change your viewing angle; a real hot spot stays put.
- **Aim at high-emissivity spots:** a painted bolt head, a taped area, an insulated surface next to the joint.
- **Watch the background:** sun, lights, and people reflect off shiny surfaces.
- **Emissivity setting:** the camera can be set for the surface, but on very shiny metal the correction becomes unreliable.

## Worked examples {#examples}

*Level: II*

These are simplified, illustrative cases.

**Example 1 — two parts, one temperature.** A painted steel bracket and a polished copper bus are both truly at the same temperature. The bracket emits strongly and reads close to its real temperature. The copper emits weakly and mostly reflects the cooler room, so it reads much lower. Same real temperature, very different image.

**Example 2 — a fraction to think with.** Suppose a surface has an emissivity of 0.2 (an illustrative value). Then only 20% of what the camera sees comes from the surface's own temperature, and 80% is reflected surroundings. A small error in the setting or a warm object nearby swamps the reading.

**Example 3 — reflection test.** A hot spot shows on a shiny connector outdoors. You step two paces to the side and the spot slides across the connector. It's a reflection of the sun, not a hot joint.

## Common mix-ups {#mix-ups}

*Level: II*

- **Color predicts emissivity.** In the long-wave infrared, white and black paint are both high. Finish (shiny vs dull) matters more than visible color.
- **Shiny metal that reads cool is fine.** It may be hot; the camera can't see it well.
- **A corroded joint is a perfect target.** Corrosion raises emissivity, so the camera reads it well, but that same corrosion may be what's heating it.

## Check yourself {#check}

*Level: II*

1. Why does polished copper often read cooler than it really is?
2. How can you tell a reflection from a real hot spot?
3. Which reads more reliably on an IR camera: a painted cover or a bare, shiny bus bar?

## Answers {#answers}

*Level: II*

1. It emits little of its own infrared and mostly reflects cooler surroundings.
2. Change your viewing angle. A reflection moves; a real hot spot stays in place.
3. The painted cover.

## Related {#related}

*Level: II*

- [Heat goes with current squared](#/study/deep/i2r-heating.md)
- [Emissivity and reflections](#/study/thermography.md/emissivity)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/emissivity)
