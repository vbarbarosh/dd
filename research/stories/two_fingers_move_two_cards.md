# Two fingers move two cards

![Each card goes with its own finger, and the page sleeps until the second one is let go](img/two_fingers_move_two_cards.svg)

Fay has her board on a tablet. She puts a finger of each hand on a card, pulls
both, and lets go of the left one first.

```js
mixins: [dd.threshold(10), dd.no_pointer_events()]
```

[Try it](examples/two_fingers_move_two_cards.html)

## Expected

Each card goes with its own finger. The page sleeps until the second one is let
go too, and then it is awake. Listed after the threshold, `no_pointer_events`
leaves it awake for both fingers to come down: on a page that sleeps, the second
would find no card.

## Why

Two drags share one page. If each put back what it found, the first would wake
the page under the second, and the second would leave it asleep for good.
