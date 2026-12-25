# One drag is one step to undo

![As one step, a single Ctrl+Z brings the box back to where it was taken](img/one_drag_is_one_step_to_undo.svg)

Cleo pulls a box across her page, and the mouse moves 200 times on the way. She
does not like the new place and presses Ctrl+Z, once.

```js
history.as_one_step_async(() => dd({event, update}).promise());
```

[Try it](examples/one_drag_is_one_step_to_undo.html)

## Expected

The box is back where she took it. The promise resolves when the drag ends, and
`canceled` says how. A mere click under a threshold resolves it too: nobody
waits for ever.

## Why

One pull is one act for her, and one call for the code.
