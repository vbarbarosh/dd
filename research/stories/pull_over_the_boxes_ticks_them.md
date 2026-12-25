# Pull over the boxes ticks them

![On a page that stays awake each box hears the pointer come and is ticked](img/pull_over_the_boxes_ticks_them.svg)

Bea has ticked the first box of a list. She presses on it and pulls down over
ten more: she wants them ticked too.

```js
dd({
    event,
    begin: function () {
        pressed_index = index;
    },
    end: function () {
        pressed_index = null;
    },
});

box.addEventListener('mouseover', function () {
    if (pressed_index !== null) {
        boxes_tick(pressed_index, index);
    }
});
```

[Try it](examples/pull_over_the_boxes_ticks_them.html)

## Expected

The box that the pointer comes to gets its own `mouseover`, and all from the
first one to it are ticked. The page is awake all the way: no mixin was asked to
put it to sleep.

## Why

What a drag takes from the page, it takes only when asked.
