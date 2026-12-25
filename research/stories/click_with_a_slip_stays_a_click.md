# Click with a slip stays a click

Dan has his files in a tree: a click selects one, a pull moves it. He clicks,
and his hand slips by 4 px.

```js
mixins: [dd.threshold(10)]
```

## Expected

The file is selected, and nothing has begun: no `begin`, no `end`. Pulled on,
the drag begins 10 px from the press, in any direction, with the file at once
under the pointer. It goes on even if the pointer comes back: a threshold is
passed once.

## Why

No hand holds still for a click. Without a threshold every slip moves the file.
