# Card finds the column under it at the release

![Asked in end, the page is awake and names the column under the card](img/card_finds_the_column_under_it_at_the_release.svg)

Ivy drops a card on a column of her board. To know which, the board asks the
page for all that is under the pointer, `document.elementsFromPoint(x, y)`, and
picks the column.

```js
mixins: [dd.no_pointer_events()]
```

[Try it](examples/card_finds_the_column_under_it_at_the_release.html)

## Expected

In `end` the column is there. The page is awake by then: the mixins tidy up
before the caller's own `end` comes.

## Why

A page that sleeps answers `<html>`, and no more.
