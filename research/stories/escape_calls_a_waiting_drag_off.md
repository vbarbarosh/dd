# Escape calls a waiting drag off

![Escape 5 px from the press: nothing begins, however far the hand goes on](img/escape_calls_a_waiting_drag_off.svg)

Yara presses on a card, sees after 5 px that it is the wrong one, and presses
Escape. Her hand goes on.

```js
mixins: [dd.esc(), dd.threshold(10)]
```

[Try it](examples/escape_calls_a_waiting_drag_off.html)

## Expected

Nothing begins, however far the pointer goes, and her release is no click on the
wrong card. Listed before the threshold, `esc` listens from the press on.

## Why

Escape means no, to what has not begun yet too.
