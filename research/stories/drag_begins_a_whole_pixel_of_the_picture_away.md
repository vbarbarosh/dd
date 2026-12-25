# Drag begins a whole pixel of the picture away

![At 1600% nothing begins until the piece can be a whole pixel of the icon away](img/drag_begins_a_whole_pixel_of_the_picture_away.svg)

Sam draws an icon at 1600%: a pixel of it is 16 px wide on the screen. He pulls
a selected piece to its place.

```js
mixins: [dd.translate(icon), dd.threshold(1)]
```

[Try it](examples/drag_begins_a_whole_pixel_of_the_picture_away.html)

## Expected

The drag begins 16 px from the press, and at 100% it is 1 px: listed after the
translate, the threshold counts in the icon. From there on the piece goes
freely, between the pixels too. Whole ones all the way are for `dd.grid(1)`.

## Why

Less than a pixel away the piece is still in its place: there is nothing to
begin.
