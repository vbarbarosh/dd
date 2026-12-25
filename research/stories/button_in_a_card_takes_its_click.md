# Button in a card takes its click

Vera's cards have a button, Done. She clicks it, and her hand slips by 3 px.

```js
mixins: [dd.threshold(10), dd.no_pointer_events()]
```

## Expected

The button gets its click. Listed after the threshold, `no_pointer_events` puts
the page to sleep only when the drag begins, and here none has begun.

## Why

A click needs the press and the release on the same button. On a page that goes
to sleep at the press the release is not on it: she clicks, and nothing happens.
