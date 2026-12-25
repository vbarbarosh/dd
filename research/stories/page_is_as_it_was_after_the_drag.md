# Page is as it was after the drag

![What was put on last comes off first, and the page has its cross again](img/page_is_as_it_was_after_the_drag.svg)

Zoe's page has a cross for its cursor. She pulls a card with two mixins that
both change the cursor of the page: the first gives it the card's open hand.

```js
mixins: [dd.no_pointer_events(), dd.cursor('grabbing')]
```

[Try it](examples/page_is_as_it_was_after_the_drag.html)

## Expected

On the way it is the closed hand: the last of the list has the last word. After
the end it is the cross again: what was put on last comes off first. An error in
one mixin does not keep the others from it.

## Why

The page is lent to the drag, and comes back as it was.
