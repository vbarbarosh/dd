# Photo waits for the threshold without its ghost

![At 10 px the photo itself goes along; the browser has started nothing before](img/photo_waits_for_the_threshold_without_its_ghost.svg)

Xena opens a photo with a click and moves it with a pull.

```js
mixins: [dd.prevent_default(), dd.threshold(10)]
```

[Try it](examples/photo_waits_for_the_threshold_without_its_ghost.html)

## Expected

Listed before the threshold, `prevent_default` works from the press on, and the
browser starts no drag of its own. At 10 px the photo itself goes along, and its
release opens nothing. A click with a slip of 3 px opens it.

## Why

The browser does not wait for the threshold: it starts after a few px, and then
the page gets no more moves.
