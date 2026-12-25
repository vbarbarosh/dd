# Click with a slip stays a click

![The hand slips by 4 px in a click: under a threshold of 10 the file stays and is selected](img/click_with_a_slip_stays_a_click.svg)

Dan has his files in a tree: a click selects one, a pull moves it. He clicks,
and his hand slips by 4 px.

```js
mixins: [dd.threshold(10)]
```

[Try it](examples/click_with_a_slip_stays_a_click.html)

## Expected

The file is selected, and nothing has begun: no `begin`, no `end`. Pulled on,
the drag begins 10 px from the press, in any direction, with the file at once
under the pointer. It goes on even if the pointer comes back: a threshold is
passed once.

## Why

No hand holds still for a click. Without a threshold every slip moves the file.
