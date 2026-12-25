# Cursor shows which way the hand goes

![To the right the cursor is an arrow to the right; the hand turns back, and so does the arrow](img/cursor_shows_which_way_the_hand_goes.svg)

Lars looks through a film by pulling it: to the right it goes on, to the left it
goes back. He wants to see at the pointer which of the two it is.

```js
function by_way({way_x})
{
    return (way_x < 0) ? 'w-resize' : 'e-resize';
}

mixins: [dd.cursor_by(by_way)]
```

[Try it](examples/cursor_shows_which_way_the_hand_goes.html)

## Expected

The function is asked at every move: to the right the cursor is the arrow to the
right, and when he turns back so does the arrow, though the pointer is still far
to the right of the press. A hand that trembles by a px or two does not turn it.
After the end every place has its own cursor again.

## Why

`dx` says where he is, not where he is going: it stays above 0 until he is back
at the press.
