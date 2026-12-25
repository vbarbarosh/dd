# Tile takes no step by a slip

Tess turns a tile with a click and moves it with a pull, by squares of 15 px.
She clicks, and her hand slips by 8 px, more than half a square.

```js
mixins: [dd.threshold(10), dd.grid(15)]
```

## Expected

The tile turns and stays on its square. Pulled on, the drag begins at 10 px, and
from there the tile goes from square to square.

## Why

A grid alone can take a step within such a slip, and the tile would turn and
move.
