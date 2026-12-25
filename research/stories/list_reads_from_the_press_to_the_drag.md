# List reads from the press to the drag

![The list lights up from the press, through the threshold, to the drag](img/list_reads_from_the_press_to_the_drag.svg)

Dina's editor wants it all: cards on a canvas that zooms and scrolls, in steps,
on a page with links and a map.

```js
mixins: [
    // from the press on
    dd.mouse_left(),
    dd.esc(),
    dd.prevent_default(),
    // not yet
    dd.threshold(10),
    // while the drag goes on
    dd.no_pointer_events(),
    dd.cursor('move'),
    dd.autoscroll(canvas),
    dd.translate(canvas),
    dd.grid(15),
]
```

[Try it](examples/list_reads_from_the_press_to_the_drag.html)

## Expected

A right press gets its menu, a click with a slip stays a click. Until the
threshold is passed only the three listed before it are at work: Escape calls it
off, the browser starts nothing. At 10 px all the rest begins at once. At the
end the page is as it was.

## Why

What the press needs, the threshold, what the drag needs: the order of the list
says what happens when.
