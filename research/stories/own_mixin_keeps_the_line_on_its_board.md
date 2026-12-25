# Own mixin keeps the line on its board

![Listed last, the own mixin has the last word: the line ends at 310, the edge itself](img/own_mixin_keeps_the_line_on_its_board.svg)

Cid draws lines on a board 310 wide, with a grid of 15, and none may cross its
sides. dd has nothing for that: he writes the mixin himself.

```js
const on_the_board = {
    translate: function (ctx) {
        ctx.x = clamp(0, 310, ctx.x);
    },
};

mixins: [dd.translate(board), dd.grid(15), on_the_board]
```

[Try it](examples/own_mixin_keeps_the_line_on_its_board.html)

## Expected

It takes its turn like those of dd, and here it has the last word: pulled from
the left edge far out to the right, a line ends at 310, the edge itself. Listed
before the grid it would end at 315, over the edge by 5.

## Why

A mixin is a plain object of handlers. What only one page needs is written in
that page.
