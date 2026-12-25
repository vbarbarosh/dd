# Row keeps to its column

![The row goes up with the hand, and sideways it stays in line with the others](img/row_keeps_to_its_column.svg)

Otto puts the rows of a table in another order. He pulls the fourth one up to
the second place, and his hand goes 40 px to the side.

```js
mixins: [dd.only_y()]
```

[Try it](examples/row_keeps_to_its_column.html)

## Expected

The row goes up with the pointer, and sideways it stays in line with the others:
`dx` is 0 all the way.

## Why

A row that hangs out of its table looks as if it could be dropped beside it.
