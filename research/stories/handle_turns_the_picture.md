# Handle turns the picture

![The handle stays under the hand all the way round: what counts is the angle, not the px](img/handle_turns_the_picture.svg)

Theo has a small handle over his picture. He takes it and pulls it round, and
the picture is to turn with it.

```js
function angle_from_point({x, y})
{
    const {left, top, width, height} = picture.getBoundingClientRect();
    const angle = Math.atan2(y - top - height/2, x - left - width/2);
    return {x: 180*angle/Math.PI, y: 0};
}

mixins: [dd.translate(angle_from_point)]
```

[Try it](examples/handle_turns_the_picture.html)

## Expected

`dx` is the angle by which the hand has gone round the middle, in degrees: a
quarter of the way round is 90, close to the middle and far from it alike. The
handle stays under the hand. At the left, where the angle goes from 180 to -180,
nothing is seen: turned by 360 more or less a picture looks the same.

## Why

It is the angle that turns a picture, not the px. Far out the hand goes a longer
way for the same turn.
