# Slip of the hand is the same at every zoom

Rosa has the plan of her plant at 10%: a px on the screen is 10 on the plan. She
clicks a machine to open it, and her hand slips by 4 px.

```js
mixins: [dd.threshold(10), dd.translate(plan)]
```

## Expected

The machine opens and stays where it is. Listed before the translate, the
threshold counts on the screen: a drag begins at 10 px, with a `dx` of 100 on
the plan.

## Why

A hand slips on the screen. The other way round the threshold counts on the
plan, and a slip of one px moves the machine by 10.
