# Card goes with the pointer

![The card goes with the pointer, from begin through every update to end](img/card_goes_with_the_pointer.svg)

Ann has cards on a board. She presses on one, pulls it 40 px to the right and
10 down, and lets go.

```js
dd({
    event,
    update: function ({dx, dy}) {
        card_move(card_x + dx, card_y + dy);
    },
});
```

[Try it](examples/card_goes_with_the_pointer.html)

## Expected

The press gives `begin`, then an `update` with 0, 0. Every move gives an
`update` with the way from the press, 40, 10 at last. The release gives `end`,
and after it the card stays where it is.

## Why

Begin, update, end: this is all that dd does by itself. Whatever else a drag
needs is a mixin.
