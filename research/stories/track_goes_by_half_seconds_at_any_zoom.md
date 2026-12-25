# Track goes by half seconds at any zoom

![One pull at two zooms: the track goes by half seconds at both](img/track_goes_by_half_seconds_at_any_zoom.svg)

Pia moves a track on the timeline of her audio, from its very start. A second is
20 px wide there, and 100 px when she looks closer.

```js
function seconds_from_point({x, y})
{
    return {x: x/px_per_second, y};
}

mixins: [dd.translate(seconds_from_point), dd.grid(0.5)]
```

[Try it](examples/track_goes_by_half_seconds_at_any_zoom.html)

## Expected

`dx` is in seconds and goes 0.5, 1, 1.5: a step is 10 px at 20 px a second,
50 px at 100. Listed after the translate, the grid has the steps of the
timeline.

## Why

Half a second is half a second, however close she looks.
