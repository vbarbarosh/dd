# Thin line beside a map is not lost

![The page sleeps from the press on, and the map does not keep the moves: the line follows](img/thin_line_beside_a_map_is_not_lost.svg)

Will pulls the line between a list and a map, which is an iframe. The line is
4 px wide. Its place is saved at `end`, and a mere press is to save nothing.

```js
mixins: [dd.no_pointer_events(), dd.threshold(5)]
```

[Try it](examples/thin_line_beside_a_map_is_not_lost.html)

## Expected

Listed before the threshold, `no_pointer_events` puts the page to sleep at the
press: 2 or 3 px on, the pointer is over the map, and the moves still come. The
drag begins at 5 px. After a mere press no `end` comes, and the page is awake
again all the same.

## Why

The other way round the map is awake until the drag begins, and it keeps the
moves that would lead there: the line cannot be pulled straight to that side.
