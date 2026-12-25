# Knob keeps to its line

![The hand wanders up and down, and the knob never leaves its line](img/knob_keeps_to_its_line.svg)

Nora turns up the volume: she pulls the knob of a slider 100 px to the right,
and her hand wanders 30 px up and down on the way.

```js
mixins: [dd.only_x()]
```

[Try it](examples/knob_keeps_to_its_line.html)

## Expected

`dx` goes to 100, and `dy` is 0 all the way: the knob never leaves its line. The
drag goes on however far above or below it the pointer is.

## Why

No hand draws a straight line, and the volume knows only more and less.
