# Hand closes at the press

![The hand closes at the press, before the map has moved](img/hand_closes_at_the_press.svg)

Gita pulls a map about, and drops a pin on it with a click. Over the map the
cursor is an open hand.

```js
mixins: [dd.cursor('grabbing'), dd.threshold(5)]
```

[Try it](examples/hand_closes_at_the_press.html)

## Expected

The hand closes at the press, before the map moves, and opens at the release,
after a mere click too. Listed after the threshold, `cursor` would close it with
the drag, at 5 px.

## Why

The closed hand says that she has the map. On a card that a click opens the
other order is the better one: a click is not to look like a pull.
