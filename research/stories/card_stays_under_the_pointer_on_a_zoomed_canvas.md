# Card stays under the pointer on a zoomed canvas

![On a canvas at 50% a pull of 100 px is 200 on the canvas, and the card stays under the pointer](img/card_stays_under_the_pointer_on_a_zoomed_canvas.svg)

Eve has her diagram at 50%, to see it whole. She pulls a card 100 px to the
right.

```js
mixins: [dd.translate(canvas)]
```

[Try it](examples/card_stays_under_the_pointer_on_a_zoomed_canvas.html)

## Expected

`dx` is 200, in the numbers of the canvas, as the card's `left` is. On the
screen that is the 100 px she pulled: the pointer is still over the same spot of
the card.

## Why

Without it the card goes half of the way, and at 200% twice as far as the
pointer.
