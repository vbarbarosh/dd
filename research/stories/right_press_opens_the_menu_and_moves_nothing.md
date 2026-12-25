# Right press opens the menu and moves nothing

![A right press opens the menu, and the card has not moved](img/right_press_opens_the_menu_and_moves_nothing.svg)

Leo presses the right button on a card for its menu, and his hand slips by 5 px.

```js
mixins: [dd.mouse_left()]
```

[Try it](examples/right_press_opens_the_menu_and_moves_nothing.html)

## Expected

The menu opens, and the card has not moved: no `begin`, no `end`. This is no
"not yet" but a "no": nobody listens to this press any more, and the next one
starts afresh.

## Why

Where the menu opens at the press, as on a Mac, it takes the release for itself.
A drag begun by the right button would not hear its end.
