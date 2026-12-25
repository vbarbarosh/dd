# Swipe to the side takes the letter

![Up and down the list scrolls; 10 px to the side the letter goes with the finger](img/swipe_to_the_side_takes_the_letter.svg)

Lena reads her mail on her phone. A letter swiped to the side goes away; a swipe
up or down scrolls the list.

```js
mixins: [dd.only_x(), dd.threshold(10)]
```

[Try it](examples/swipe_to_the_side_takes_the_letter.html)

## Expected

At 10 px to the side the letter goes with the finger, and the list stands still.
However far the finger goes up or down, no drag begins and the list scrolls:
listed before the threshold, `only_x` leaves it the way to the side alone to
count.

## Why

The other way round 10 px in any direction begin the drag, and the list is never
scrolled.
