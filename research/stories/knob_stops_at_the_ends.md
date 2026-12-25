# Knob stops at the ends

![Past the end the knob waits at 200, and leaves it when the hand is back over it](img/knob_stops_at_the_ends.svg)

Rita has a slider from 0 to 200. She takes the knob by its middle, pulls it far
past the end, and comes back.

```js
mixins: [dd.translate(slider), dd.clamp_x(0, 200)]
```

[Try it](examples/knob_stops_at_the_ends.html)

## Expected

The knob stops at 200 and waits there, however far the pointer goes. It leaves
the end when the pointer is back over it, not a moment sooner: `x` is the place
of the pointer, held between the two. Listed after the translate, 0 and 200 are
numbers of the slider; before it they are px of the window.

## Why

A knob past the end shows a value that does not exist, and one that turns back
with the hand far outside runs ahead of it.
