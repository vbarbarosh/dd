# Page sleeps while a card is pulled over it

![The card goes over links, buttons and a map, and nothing of the page wakes up](img/page_sleeps_while_a_card_is_pulled_over_it.svg)

Hana pulls a card across her dashboard: over links with hints, buttons that
light up, a map in an iframe.

```js
mixins: [dd.no_pointer_events()]
```

[Try it](examples/page_sleeps_while_a_card_is_pulled_over_it.html)

## Expected

Nothing on the way lights up, shows its hint or opens. The cursor stays the
card's, and the card goes over the map as over all the rest. With the end the
page is awake again, however the end came.

## Why

An iframe keeps the moves and the release over it for itself: the card would
stop at the edge of the map, and nobody would hear it let go.
