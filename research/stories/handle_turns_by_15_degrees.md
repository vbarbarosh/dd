# Handle turns by 15 degrees

![By hand it is never quite 45; with a grid of 15 it is](img/handle_turns_by_15_degrees.svg)

Vito wants his picture at 45 degrees. By hand he gets 43, then 46.

```js
mixins: [dd.translate(angle_from_point), dd.grid(15)]
```

[Try it](examples/handle_turns_by_15_degrees.html)

## Expected

The picture goes from 0 to 15, 30 and 45, and stands at 45 exactly while the
hand is near it. Listed after the translate, the grid has steps of degrees. The
other way round it would round the px, and the angle would be anything.

## Why

Straight and square are what one wants most of the time, and what no hand hits.
