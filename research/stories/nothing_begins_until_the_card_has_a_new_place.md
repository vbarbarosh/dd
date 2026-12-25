# Nothing begins until the card has a new place

Uma's editor makes a step to undo at every `begin`. She takes a card by its
corner, which is on a line of a grid of 40, pulls it 15 px, changes her mind and
lets go.

```js
mixins: [dd.grid(40), dd.threshold(1)]
```

## Expected

No `begin`, no `end`, nothing to undo: the card never left its place. Listed
after the grid, the threshold counts its steps: a drag begins at 20 px, halfway
to the next line, with the first step, 40.

## Why

A step to undo that changes nothing makes her press Ctrl+Z twice.
