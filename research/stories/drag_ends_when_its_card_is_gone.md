# Drag ends when its card is gone

![The card is deleted on the way: told so, the drag ends there and then](img/drag_ends_when_its_card_is_gone.svg)

Ida pulls a card on a board that others work on too, and one of them deletes
that very card.

```js
const drag = dd({event, update, end});

card.on('deleted', () => drag.cancel());
```

[Try it](examples/drag_ends_when_its_card_is_gone.html)

## Expected

The drag ends there and then: `end` comes once, with `canceled`, and all that
the mixins have put on is off. Her release after it does nothing. Nor does a
`cancel()` that comes when the drag is over.

## Why

Only the page knows that there is nothing left to pull.
