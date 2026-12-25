# Places to drop are drawn once the drag is on

![A mere click draws nothing; once the drag is on, the places to drop are there](img/places_to_drop_are_drawn_once_the_drag_is_on.svg)

Olga moves a card between three lists. Where it can land is measured when the
drag begins, and drawn on the page as points.

```js
dd({
    event,
    mixins: [dd.threshold(10)],
    begin: function (ctx) {
        ctx.mixin(dd.svg_points(places_measure(lists)));
    },
});
```

[Try it](examples/places_to_drop_are_drawn_once_the_drag_is_on.html)

## Expected

The points are there from that moment on, and gone with the end. A mixin that
comes in the middle takes the last place in the list, begins at once and then
goes along like the others: nobody calls its `begin` or its `end` by hand.

## Why

At the press it is too early: most presses are clicks, and three lists would be
measured for each of them.
