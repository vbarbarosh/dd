# Card stays in hand when the zoom changes

![The canvas goes to 200% under a pointer that stands still, and the card stays in hand](img/card_stays_in_hand_when_the_zoom_changes.svg)

Jan holds a card, the pointer still, and presses + to look closer: the canvas
goes from 100% to 200%.

```js
const drag = dd({event, mixins: [dd.translate(canvas)], update});

editor.on('zoom', () => drag.update());
```

[Try it](examples/card_stays_in_hand_when_the_zoom_changes.html)

## Expected

An `update` comes though the pointer has not moved, with its place on the canvas
as it is now: the card is under the pointer still. When the drag is over,
`drag.update()` does nothing.

## Why

dd hears the pointer and the scroll. Of any other change the page has to tell
it.
