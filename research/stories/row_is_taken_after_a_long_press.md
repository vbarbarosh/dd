# Row is taken after a long press

![A swipe scrolls the list; a finger held for 300 ms takes the row](img/row_is_taken_after_a_long_press.svg)

Mia has a shopping list on her phone. A swipe scrolls it, a finger held on a row
for 300 ms takes the row.

```js
mixins: [dd.threshold_ms(300)]
```

[Try it](examples/row_is_taken_after_a_long_press.html)

## Expected

The drag begins when the time is over, with the finger still: the row lifts, and
she knows that she has it. From then on the finger moves the row, and the list
does not scroll under it. A finger lifted sooner is a tap. One that moves sooner
scrolls the list, and no drag begins until the next touch.

## Why

A swipe and a pull start with the same touch. Only the time tells them apart.
