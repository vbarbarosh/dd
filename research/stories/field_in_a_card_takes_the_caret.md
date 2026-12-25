# Field in a card takes the caret

Emil's cards have their titles in text fields. He clicks into one to write.

```js
mixins: [dd.prevent_default(), dd.threshold(10)]
```

## Expected

The caret is in the field, and he writes. A click beside it, on the card, takes
the caret away again.

## Why

A browser moves the caret at the press, and that is no drag of its own:
`prevent_default` leaves it alone.
