# Changelog

What to look at when you take a newer version. Every change is in `git log`.

## 1.10.0

From 1.9.0, look at these in your code:

* **`end` comes for a canceled drag too:** on ESC, when the window loses focus,
  when the button was released where the page does not hear it. Check
  `ctx.canceled` before you keep the new place.
* **Only the main mouse button drags.** A press of another one is canceled at
  once: nothing moves, and `end` comes with `ctx.canceled`. To drag with it pass
  `button: 1` or `button: 2`.
* **`require('@vbarbarosh/dd')` is the function itself,** no longer its
  `.default`. An `import` stays as it was in webpack, Vite and esbuild. A
  browser cannot import `src/dd.js` any more, nor can Rollup without its
  CommonJS plugin.
* **Your own `translate` runs before the mixins,** so `dd.grid(n)` now rounds
  your coordinates. It was lost beside them.
* **`threshold` counts pixels on the screen,** whatever `translate` does. If you
  divided it by your zoom, pass it as it is.

New:

* A drag can begin with `pointerdown`, and so with a finger or a pen. The item
  needs `touch-action: none`.
* ESC during a drag cancels the drag and nothing else: a `<dialog>` around the
  item stays open. A key handler of yours can tell by `event.defaultPrevented`.
