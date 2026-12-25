# Card stays in hand when the zoom changes

Jan holds a card, the pointer still, and presses + to look closer: the canvas
goes from 100% to 200%.

```js
const drag = dd({event, mixins: [dd.translate(canvas)], update});

editor.on('zoom', () => drag.update());
```

## Expected

An `update` comes though the pointer has not moved, with its place on the canvas
as it is now: the card is under the pointer still. When the drag is over,
`drag.update()` does nothing.

## Why

dd hears the pointer and the scroll. Of any other change the page has to tell
it.
