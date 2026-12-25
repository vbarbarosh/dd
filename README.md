<picture>
  <source media="(prefers-color-scheme: dark)" srcset="img/cover-dark.png">
  <img alt="@vbarbarosh/dd" src="img/cover.png">
</picture>

An abstraction for working with the mouse.

    dd({
        event, // Pass original event object in
        begin: function (ctx) {
            console.log('The beginning');
        },
        end: function (ctx) {
            console.log('The end');
        },
        move: function (ctx) {
            console.log(`Position: x=${ctx.x} y=${ctx.y}; distance: dx=${ctx.dx} dy=${ctx.dy}`);
        },
    });

## Installation

    npm i @vbarbarosh/dd

## Using from browser

    <script src="https://unpkg.com/@vbarbarosh/dd@1.9.0/dist/dd.js"></script>

## Documentation

Full documentation: **[vbarbarosh.github.io/dd/docs](https://vbarbarosh.github.io/dd/docs/)**

* [Playground](https://vbarbarosh.github.io/dd/docs/playground.html): drag a
  block with a threshold and a grid, copy the code
* [CHANGELOG.md](CHANGELOG.md): what to look at when you take a newer version

## Description

This abstraction comes from the following observations:

1) Each interaction with the mouse has the following workflow:

       mousedown -> mousemove ... mousemove -> mouseup

   (here is `context.begin`, `context.end`, and `context.move`).

2) Almost always what you are really looking for is
   *how far a mouse was moved from the beginning* (here is
   `context.dx` and `context.dy`).

3) In general, you have to work with 2 coordinate system:
   the screen coordinates, and local coordinates. And the
   only thing you are interested in is your local coordinates.
   Or, in other words, you have to convert coordinates from
   screen to local (here is `context.translate`).

## Threshold

Pass `threshold: n` to postpone `begin` until the pointer travels `n`
pixels away from the press point. Deltas keep measuring from the original
press point — there is no rebasing at the crossing point — so `begin`
fires with `dx`/`dy` ≈ threshold and a dragged item realigns with the
pointer grip instead of lagging behind by the threshold distance:

    dd({
        event,
        threshold: 5,
        begin: function (ctx) {
            // First call: ctx.dx/ctx.dy are already ≈ 5
        },
    });

`begin_nothreshold` and `end_nothreshold` handlers run unconditionally at
press and release, even when the threshold was never crossed.

## Gotchas

* To drag on touch devices, call `dd` from a `pointerdown` handler and
  set `touch-action: none` on the drag handle — otherwise the browser
  takes over the gesture for scrolling and cancels the pointer.
* An item that is clicked as well as dragged needs a `threshold`. After a
  drag the browser sends a click too: with `dd.prevent_default()` it has
  `event.defaultPrevented`, with `dd.no_pointer_events()` it goes to the
  page, not to the item.
* `dd.no_pointer_events()` disables hit-testing for the whole page, so
  wheel events stop reaching scrollable containers — skip it when the
  user should be able to scroll a container mid-drag.
* An `IFRAME` takes the events of a pointer that is over it: `dd` hears
  neither the moves nor the release there. `dd.no_pointer_events()` is
  the cure.
* A `BUTTON[disabled]` takes a `mousedown` on it and a `mouseup` over it
  ([Events and disabled form fields](https://jakearchibald.com/2017/events-and-disabled-form-fields/)).
  A drag that begins with `pointerdown` is not affected.

## Resources

* https://github.com/STRML/react-grid-layout
* https://github.com/STRML/react-draggable
* https://github.com/STRML/react-resizable
* https://github.com/AlexeyBoiko/DgrmJS
* https://www.youtube.com/watch?v=IEZ2bdMbSwI
* http://dbushell.github.io/Nestable
