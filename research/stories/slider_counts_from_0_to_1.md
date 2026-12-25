# Slider counts from 0 to 1

![Two sliders, one twice as wide: half of the way is 0.5 on both](img/slider_counts_from_0_to_1.svg)

Hugo makes a slider for the volume. It is 240 px wide on his screen and 120 on a
phone, and what he wants of it is a number from 0 to 1.

```js
function share_from_point({x, y})
{
    const {left, width} = slider.getBoundingClientRect();
    return {x: (x - left)/width, y};
}

mixins: [dd.translate(share_from_point)]
```

[Try it](examples/slider_counts_from_0_to_1.html)

## Expected

`x` is 0 at the left end, 1 at the right one and 0.5 in the middle, at any
width. A pull over half of the slider is a `dx` of 0.5: 120 px here, 60 there.
For percent he writes `100*(x - left)/width`, and nothing else changes.

## Why

The volume is a share, not a place on the screen. How much room the slider takes
is for the page to decide, and no px reach his code.
