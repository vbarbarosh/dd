# Slider goes by fives from 0 to 100

![In percent, by whole fives, and no further than 100](img/slider_goes_by_fives_from_0_to_100.svg)

Mona has a slider for the size of a photo, in percent. She wants whole fives,
and nothing over 100.

```js
mixins: [dd.translate(percent_from_point), dd.grid(5), dd.clamp_x(0, 100)]
```

[Try it](examples/slider_goes_by_fives_from_0_to_100.html)

## Expected

`x` goes 0, 5, 10 and so on to 100, and no further. A step is 5 percent at any
width: 25 px on a slider of 500, 5 px on one of 100. Listed first, the grid
would have steps of 5 px, and 66.5 percent would come out of them.

## Why

Each of the three does one thing: the percent, the steps, the ends. In this
order each gets the numbers it works with.
