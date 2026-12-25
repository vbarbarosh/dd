# Nothing begins until the card has a new place

![On a grid of 40, 15 px begin nothing; at 20 the card takes its first step, and there is one to undo](img/nothing_begins_until_the_card_has_a_new_place.svg)

Uma's editor makes a step to undo at every `begin`. She takes a card by its
corner, which is on a line of a grid of 40, pulls it 15 px, changes her mind and
lets go.

```js
mixins: [dd.grid(40), dd.threshold(1)]
```

[Try it](examples/nothing_begins_until_the_card_has_a_new_place.html)

## Expected

No `begin`, no `end`, nothing to undo: the card never left its place. Listed
after the grid, the threshold counts its steps: a drag begins at 20 px, halfway
to the next line, with the first step, 40.

## Why

A step to undo that changes nothing makes her press Ctrl+Z twice.
