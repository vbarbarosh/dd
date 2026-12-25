# Card goes by the squares on the screen

![At 50% the card goes from square to square of the screen, not of the canvas](img/card_goes_by_the_squares_on_the_screen.svg)

Quinn has squares of 15 px drawn over the window. They do not zoom with the
canvas, which is at 50%.

```js
mixins: [dd.grid(15), dd.translate(canvas)]
```

[Try it](examples/card_goes_by_the_squares_on_the_screen.html)

## Expected

The card goes from square to square, 15 px on the screen at every zoom: 30 on
the canvas at 50%, 7.5 at 200%. Listed before the translate, the grid has the
steps of the screen. The other way round they are 15 on the canvas: 7.5 px on
the screen at 50%, 30 px at 200%.

## Why

Where the grid stands in the list says whose squares they are.
