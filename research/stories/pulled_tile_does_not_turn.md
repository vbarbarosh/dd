# Pulled tile does not turn

![The tile has moved and not turned: the click after the pull goes to the page](img/pulled_tile_does_not_turn.svg)

Tess turns a tile with a click and moves it with a pull. She pulls it to another
place and lets go.

```js
mixins: [dd.threshold(10), dd.no_pointer_events()]
```

[Try it](examples/pulled_tile_does_not_turn.html)

## Expected

The tile has moved and has not turned: the page still sleeps at the release, and
the click goes to `<html>`.

## Why

A browser sends a click whenever the press and the release are on the same
element, however far the pointer went between them.
