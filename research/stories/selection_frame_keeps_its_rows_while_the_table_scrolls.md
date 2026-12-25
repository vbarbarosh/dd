# Selection frame keeps its rows while the table scrolls

![The table scrolls under the frame, and its corner goes along with row 3](img/selection_frame_keeps_its_rows_while_the_table_scrolls.svg)

Finn selects rows with a frame. He presses beside row 3, pulls down to row 12,
and turns the wheel with the button still down, to get further.

```js
mixins: [dd.translate(table)]
```

[Try it](examples/selection_frame_keeps_its_rows_while_the_table_scrolls.html)

## Expected

The corner where he pressed stays at row 3 and scrolls away with it: `x0`, `y0`
are a place in the table. The wheel alone gives an `update`, though the pointer
stands still: `x`, `y` are the place that has come under it, and the frame takes
the new rows in.

## Why

The frame is drawn from `x0`, `y0`, `x`, `y`, by code that knows of no
scrolling. Without the mixin every page has to add the scroll itself.
