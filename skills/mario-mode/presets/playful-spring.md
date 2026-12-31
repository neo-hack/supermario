# Playful Spring

Give a rare interaction a little character. Pick one object to lead and one idea to convey, such as where a saved item went. Keep the action, focus, and hit targets responsive throughout. Skip decorative motion for keyboard input and frequently repeated actions.

## Shape the movement

Start with one technique. Add a second only if it makes the action easier to follow.

| Technique | How to use it |
| --- | --- |
| Squash and stretch | Compress an icon along its direction of travel on impact, widen it slightly across that axis, then restore its shape. Keep text and the hit area stable. |
| Anticipation | Let a pressed illustration draw back slightly under the pointer. Release on activation without delaying the action for a windup. |
| Follow through | Let a small attached detail, such as a ribbon, settle just after the main object stops. |
| Arc | Send a visual copy along a shallow curve from the source to a visible destination. Keep the original layout and remove the copy on completion or cancellation. |
| Secondary action | Let the receiving icon react once on arrival. Keep it smaller than the main movement and use the same timeline. |

For a first save, show the saved state immediately. A thumbnail can arc into the collection icon, which gives a small bounce on arrival. If the destination is offscreen, keep the confirmation local. Undo must work even while the thumbnail is moving.

## Choose a spring

Reuse the project's motion tokens. When `emil-design-eng` applies, use its allowed configurations in the absence of a matching token. The following examples illustrate the feel of a spring released from rest. Use them only where the project's motion rules allow them.

| Feel | Mass | Stiffness | Damping | Use |
| --- | ---: | ---: | ---: | --- |
| Soft landing | 1 | 170 | 26 | Settle a supporting detail with almost no overshoot. |
| Quick catch | 1 | 400 | 30 | Give a small receiving icon a crisp response. |
| Playful pop | 1 | 100 | 10 | Let a decorative illustration visibly overshoot. |

Use the existing animation stack. React Spring calls stiffness and damping `tension` and `friction`. Motion uses `stiffness` and `damping`. In SwiftUI, use the project's native spring or an interpolating spring with physical parameters. For fixed CSS playback, sample the response into `linear()`, preserving overshoot and matching the sampled duration. Use a live spring when a gesture needs velocity to carry through an interruption.

## Replay the interaction

- Reverse or repeat the action before it settles. Retarget from the current position and velocity where supported. Cancel obsolete effects so a late arrival cannot replay the previous state.
- With reduced motion enabled, show the final state immediately without travel, deformation, bounce, or stagger.
- Check at normal speed on the target platform. If feedback feels late or two elements compete for attention, remove the secondary motion first.

Technique examples draw on the [community React Spring guide](https://github.com/dylantarre/animation-principles/blob/main/skills/09-by-tool-framework/react-spring/SKILL.md).
