# Button in a card takes its click

![The hand slips by 3 px on the button Done: on a page still awake the button gets its click](img/button_in_a_card_takes_its_click.svg)

Vera's cards have a button, Done. She clicks it, and her hand slips by 3 px.

```js
mixins: [dd.threshold(10), dd.no_pointer_events()]
```

[Try it](examples/button_in_a_card_takes_its_click.html)

## Expected

The button gets its click. Listed after the threshold, `no_pointer_events` puts
the page to sleep only when the drag begins, and here none has begun.

## Why

A click needs the press and the release on the same button. On a page that goes
to sleep at the press the release is not on it: she clicks, and nothing happens.
