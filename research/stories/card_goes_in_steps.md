# Card goes in steps

![The card goes to 15, 30 and 45 px, from line to line, and stands in line with the others](img/card_goes_in_steps.svg)

Gus lays out cards on a board of squares, 15 px each. He takes a card by its
corner, which is on a line, and pulls it 40 px to the right.

```js
mixins: [dd.grid(15)]
```

[Try it](examples/card_goes_in_steps.html)

## Expected

The card goes to 15, 30 and 45 px and is never seen in between: each step comes
when the pointer is halfway to it.

## Why

Cards in line, without aiming.
