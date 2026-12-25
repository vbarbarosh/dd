# Same pull in all six orders

![One pull of 60 px in the six orders: where the drag begins, and its steps](img/same_pull_in_all_six_orders.svg)

Bo has his canvas at 200%. He takes a card by its corner, which is on a line of
the canvas and of the screen, and pulls it to the right, with a threshold of 20
and a grid of 10.

[Try it](examples/same_pull_in_all_six_orders.html)

## Expected

| mixins | the drag begins at | a step is |
|---|---|---|
| `[threshold, translate, grid]` | 20 px | 20 px, 10 on the canvas |
| `[translate, threshold, grid]` | 40 px | 20 px, 10 on the canvas |
| `[translate, grid, threshold]` | 30 px | 20 px, 10 on the canvas |
| `[threshold, grid, translate]` | 20 px | 10 px, 5 on the canvas |
| `[grid, threshold, translate]` | 15 px | 10 px, 5 on the canvas |
| `[grid, translate, threshold]` | 35 px | 10 px, 5 on the canvas |

Listed before the translate, a threshold counts on the screen, after it on the
canvas, and after the grid in whole steps, each of which comes halfway. A grid
has the steps of the screen before the translate, those of the canvas after it.

## Why

The first is for an editor that zooms: the slip of a hand is measured on the
screen, the steps on the canvas. The others say something else, by their order
alone.
