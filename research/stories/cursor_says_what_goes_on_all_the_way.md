# Cursor says what goes on all the way

![The cursor is the two arrows all the way, whatever is under it](img/cursor_says_what_goes_on_all_the_way.svg)

Ned pulls the line between two panes. It is 4 px wide, and the pointer is soon
over text, over a link, over a button.

```js
mixins: [dd.cursor('col-resize')]
```

[Try it](examples/cursor_says_what_goes_on_all_the_way.html)

## Expected

The cursor is the two arrows from the begin to the end, whatever is under the
pointer. After that every place has its own again.

## Why

A cursor that turns into a hand on the way says that the line has been lost.
