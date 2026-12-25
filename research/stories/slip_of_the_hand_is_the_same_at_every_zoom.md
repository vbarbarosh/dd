# Slip of the hand is the same at every zoom

![On a plan at 10% a slip of 4 px opens the machine and does not move it](img/slip_of_the_hand_is_the_same_at_every_zoom.svg)

Rosa has the plan of her plant at 10%: a px on the screen is 10 on the plan. She
clicks a machine to open it, and her hand slips by 4 px.

```js
mixins: [dd.threshold(10), dd.translate(plan)]
```

[Try it](examples/slip_of_the_hand_is_the_same_at_every_zoom.html)

## Expected

The machine opens and stays where it is. Listed before the translate, the
threshold counts on the screen: a drag begins at 10 px, with a `dx` of 100 on
the plan.

## Why

A hand slips on the screen. The other way round the threshold counts on the
plan, and a slip of one px moves the machine by 10.
