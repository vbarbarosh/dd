# Photo goes along and not its ghost

![The photo itself goes along, not a pale copy of the browser](img/photo_goes_along_and_not_its_ghost.svg)

Juno sorts her photos, each a link to its page. She pulls one to another place.

```js
mixins: [dd.prevent_default()]
```

[Try it](examples/photo_goes_along_and_not_its_ghost.html)

## Expected

The photo itself goes along. The browser does not start a drag of its own, with
a pale copy at the pointer, and selects no text on the way. The release opens
nothing. A press without a move is still a click, and the page of the photo
opens.

## Why

A browser drags photos and links by itself. Once it does, the page gets no more
moves, and the photo stays where it was.
