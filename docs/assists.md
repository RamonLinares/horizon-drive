# Driving assists

Press **Esc** or **O** during a race and choose **Driving assist**. The game pauses
while the panel is open and remembers your choice in this browser. New players
start in Novice. Try **Casual** first on a keyboard if you want some braking help
and more control of your entry speed.

| Mode | On the way into a bend | Once you turn |
| --- | --- | --- |
| Novice | Lifts early and can brake firmly | Extra grip and the most help catching slides |
| Casual | Lifts later with lighter braking | Moderate grip and stability help |
| Sport | Shows a brake cue. You control entry speed | Standard tyres, ABS, traction control and room to drift |
| Simulation | You judge the braking point and pressure | Standard tyres with ABS, traction control and stability control off |

## Driving on a keyboard

- Tap **A** or **D** to adjust your line. Hold for tighter bends. The arrow keys work too.
- Use **W** to accelerate and **S** to brake. In Novice and Casual you can keep W
  held and press S to brake harder. In Simulation short taps give partial pressure.
- Look for the arrow and speed near the instruments in the full HUD. **Auto lift**
  and **Auto brake** show when the game is slowing you down. **Brake** in Sport
  means you need to do it yourself. The number is the suggested speed for the bend.
- Tap **Space** to start a slide. Release it and steer against the slide to catch it.
  Keeping the handbrake on can still spin the car.

You choose the direction in every mode. On the three assisted settings the game
softens a held input when the car is already turning past the road ahead. You can
still change lanes, take a different line and run wide. The braking preview uses
curvature, slope, banking, road width and wetness. It does not avoid traffic.

## Keyboard checks

The comparison below used Chrome on 14 December 2026, with the original build
at `94ec640` and the updated local build. The same driver policy ran once per
layout with rivals removed, starting 60 m into the lap. It used the real keyboard
filter, made four decisions per second, applied them 200 ms late and aimed for
up to 200 km/h. The clean distance column averages the fraction of each full
circuit covered with all four wheels on tarmac or kerbs. An unfinished lap loses credit
for the distance still to go.

| Mode | Laps finished before | Laps finished after | Mean clean distance before | Mean clean distance after |
| --- | ---: | ---: | ---: | ---: |
| Novice | 4/5 | 5/5 | 76.74% | 99.98% |
| Casual | 1/5 | 5/5 | 59.94% | 99.78% |
| Sport | 0/5 | 5/5 | 19.54% | 98.44% |
| Simulation | 0/5 | 0/5 | 16.64% | 16.50% |

Simulation still spun or stalled with late, aggressive inputs. In a separate
test with earlier braking, shorter taps and a 130 km/h cap, it completed all five
laps without a recorded departure. In full rain, Novice and Casual each completed
all five laps with the accelerator held and no manual braking. These runs
measure the scripted drivers. Race traffic, line choice and reaction time matter.

A 100 ms right tap at 150 km/h on a flat surface changed the car's heading by
0.36° to 0.53° across the four modes, measured one second after release. The
previous range was 0.02° to 2.20°. The input tests also replay a timed steering
and braking sequence at different render cadences and compare every physics tick.

## Reproducing the checks

Run `node --test tools/assists.test.mjs` for the input and handling checks.
For the browser probes, run `npm run dev` and use a separate terminal. Set
`CHROME_CHANNEL=chrome` to use an installed Chrome instead of Playwright Chromium.
Select another layout with `--circuit` using an ID from `src/world/circuits.ts`.

```sh
node tools/probe73.mjs --circuit=ashcombe-gp --tests=RLDNHPV --levels=novice,casual,sport,simulation --repeats=1
node tools/probe73.mjs --circuit=ashcombe-gp --tests=L --levels=novice,casual --rain=1 --throttle-only --repeats=1
node tools/probe73.mjs --circuit=ashcombe-gp --tests=L --levels=simulation --precise --repeats=1
node tools/verify74.mjs --tests=DET,INERT
```

The game samples keyboard changes at 120 Hz in `src/core/Input.ts`. The time of
each fixed step comes from `src/core/Engine.ts`. Tune the steering and stability
presets in `src/vehicle/VehiclePhysics.ts` and the brake preview in
`src/vehicle/CornerAssist.ts`. The mode IDs and default live in
`src/core/assists.ts`. The HUD keeps existing saves under `horizondrive.assist2`.
