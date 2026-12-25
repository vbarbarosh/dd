# Knob goes round more than once

![After a whole turn the angle begins anew; the knob counts on, 370 and more](img/knob_goes_round_more_than_once.svg)

Wanda sets a clock by a knob: a whole turn is an hour, and she turns it round
and round.

```js
mixins: [dd.turn(knob)]
```

[Try it](examples/knob_goes_round_more_than_once.html)

## Expected

`dx` counts on past a whole turn: 350, 360, 370. It does not jump at the left,
where the angle goes from 180 to -180, and turned back it comes back the same
way.

## Why

A translate knows only where the pointer is now, and after a whole turn that is
where it began. How often it has gone round can be told only by one who was
there all the way.
