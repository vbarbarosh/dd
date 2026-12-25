# List goes on while a row is held past its edge

![Past the lower edge the list scrolls by itself, and the row gets far below what was in sight](img/list_goes_on_while_a_row_is_held_past_its_edge.svg)

Abel moves a row from the top of a list of 200 to its bottom. The list shows 10
at a time.

```js
mixins: [dd.autoscroll(list), dd.translate(list)]
```

## Expected

While the pointer is past the lower edge, the list scrolls by itself, faster the
further out, and stops when the pointer is back inside. Every step gives an
`update`, though the pointer stands still, and the row stays under it. Listed
before the translate, `autoscroll` sees the pointer on the screen, where the
edge is.

## Why

The place he wants is 190 rows below the edge, and no pointer reaches it there.
