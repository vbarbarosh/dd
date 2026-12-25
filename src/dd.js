// Features
// + translate coordinates into client space
// + handle scroll event
// + rudimentary support for threshold
// + cancel when ESC is pressed, window loses focus, or pointer is canceled
// + ignore other pointers (multi-touch) during an active drag
// + cancel when the button was released where the page does not hear it
// + start when left button was pressed, or the one asked for
// - no need to pass an event object
// - prevent execution of several dd in parallel

let active = 0;

// const init = [];
//
// document.addEventListener('mousedown', function (event) {
//     init.splice(0).forEach(fn => fn(event));
// });

function dd(context)
{
    if (!context.event) {
        throw new Error('dd: passing [event] object is required');
    }

    let waiting_threshold = (context.threshold > 0);
    let unheld_move = null;

    // [pointerId] is undefined when a MouseEvent was passed in; in that
    // case no filtering is done.
    const pointer_id = context.event.pointerId;

    // A press made by a script may hold no button: such a drag goes on
    // without one.
    const is_button_drag = (context.event.buttons > 0);

    // A drag goes on with the events it began with. After a tap on a touch
    // screen [mousedown] comes when the finger is already up: only
    // [mouseup] is still to come.
    const is_mouse_drag = !window.PointerEvent || /^mouse/.test(context.event.type);
    const listeners = is_mouse_drag
        ? {mousemove: pointermove, mouseup: pointerup, pointercancel, keydown}
        : {pointermove, pointerup, pointercancel, keydown};

    const unheard = [];

    // Only a press tells its button: a [pointermove] has -1 there, and a
    // [mousemove] has 0 whichever is held.
    const button = context.button || 0;
    const is_other_button = /down$/.test(context.event.type) && (context.event.button !== button);

    // 🐛️ This method does not work when [dd] is called from [mousemove] handler.
    //
    // init.push(function (event) {
    //     context.event = event;
    //     begin();
    // });

    begin();

    // Not just ignored: the caller may be waiting for [end]
    if (is_other_button) {
        cancel();
    }

    function begin() {
        active++;
        dd.log('begin');
        for (const type of Object.keys(listeners)) {
            document.addEventListener(type, on_way_down, {capture: true});
            document.addEventListener(type, hear);
        }
        window.addEventListener('blur', blur);
        // [scroll] does not bubble; capture is the only way to see
        // scrolls happening inside nested containers.
        document.addEventListener('scroll', scroll, {capture: true});
        // Event is required to read clientX, clientY values. Calling
        // `preventDefault` would narrow its use cases.
        // context.event.preventDefault();
        context.canceled = false;
        translate();
        context.x0 = context.x;
        context.y0 = context.y;
        context.dx = 0;
        context.dy = 0;
        context.client_x0 = context.client_x;
        context.client_y0 = context.client_y;
        context.client_dx = 0;
        context.client_dy = 0;
        run('begin_nothreshold');
        run('begin');
        run('update');
    }

    function end() {
        active--;
        unheard.length = 0;
        dd.log('end');
        for (const type of Object.keys(listeners)) {
            document.removeEventListener(type, on_way_down, {capture: true});
            document.removeEventListener(type, hear);
        }
        window.removeEventListener('blur', blur);
        document.removeEventListener('scroll', scroll, {capture: true});

        // They tidy up: one that throws must not keep the others from it
        const errors = [];
        for (const fn of handlers_of('end').concat(handlers_of('end_nothreshold'))) {
            try {
                fn(context);
            }
            catch (error) {
                errors.push(error);
            }
        }
        if (errors.length) {
            throw errors[0];
        }
    }

    function translate() {
        context.x = context.event.clientX;
        context.y = context.event.clientY;
        context.client_x = context.event.clientX;
        context.client_y = context.event.clientY;
        run('translate');
    }

    // An event is heard on its way up, after the page's own handlers: a folder
    // takes the item before [end] lets go of it. An element below, an editor
    // or a map, may stop it there: then it is heard a moment later.
    function on_way_down(event) {
        unheard.push(event);
        setTimeout(hear, 0);
        if (is_escape(event)) {
            use_up_escape(event);
        }
    }

    function hear() {
        while (unheard.length) {
            const event = unheard.shift();
            listeners[event.type](event);
        }
    }

    function pointermove(event) {
        if (pointer_id !== undefined && event.pointerId !== pointer_id) {
            return;
        }
        if (is_button_drag && event.buttons === 0) {
            pointermove_unheld(event);
            return;
        }
        unheld_move = null;
        dd.log('pointermove');
        context.event = event;
        translate();
        context.dx = context.x - context.x0;
        context.dy = context.y - context.y0;
        context.client_dx = context.client_x - context.client_x0;
        context.client_dy = context.client_y - context.client_y0;
        if (waiting_threshold) {
            // On the screen: a grid rounds [dx] and [dy], a zoom scales them
            const d = Math.sqrt(context.client_dx*context.client_dx + context.client_dy*context.client_dy);
            if (d < context.threshold) {
                return;
            }
            waiting_threshold = false;
            // No rebasing: deltas keep measuring from the press point,
            // so [begin] sees dx/dy ≈ threshold and a dragged item
            // realigns with the pointer grip instead of lagging behind
            // by the threshold distance forever.
            run('begin');
        }
        run('move');
        run('update');
    }

    // An iframe, a context menu or a dialog can take the release: the
    // pointer then comes back with no button held. Two such moves in a row,
    // at two places, tell it. One does not: WebKit repeats the last move so
    // while the right button is held, and on Linux it sends one right before
    // the release when the button is let go outside the window.
    function pointermove_unheld(event) {
        if (unheld_move && (event.clientX !== unheld_move.clientX || event.clientY !== unheld_move.clientY)) {
            cancel();
        }
        unheld_move = event;
    }

    function pointerup(event) {
        if (pointer_id !== undefined && event.pointerId !== pointer_id) {
            return;
        }

        // [mouseup] comes for every button, [pointerup] for the last one only
        if (event.buttons > 0) {
            return;
        }
        context.event = event;
        end();
    }

    function pointercancel(event) {
        if (pointer_id !== undefined && event.pointerId !== pointer_id) {
            return;
        }
        cancel();
    }

    function keydown(event) {
        if (is_escape(event)) {
            cancel();
        }
    }

    function blur() {
        cancel();
    }

    // [context.event] keeps the last mouse event: cancellation events
    // have no usable clientX/clientY.
    function cancel() {
        context.canceled = true;
        end();
    }

    function scroll() {
        dd.log('scroll');
        // [context.event] keeps the last mouse event: a scroll event has
        // no clientX/clientY, but translate mixins may depend on scroll
        // offsets, so coordinates should be recalculated.
        translate();
        context.dx = context.x - context.x0;
        context.dy = context.y - context.y0;
        context.client_dx = context.client_x - context.client_x0;
        context.client_dy = context.client_y - context.client_y0;
        run('update');
    }

    function run(name) {
        for (const fn of handlers_of(name)) {
            fn(context);
        }
    }

    function handlers_of(name) {
        if (waiting_threshold) {
            switch (name) {
            case 'begin_nothreshold':
            case 'end_nothreshold':
            case 'translate':
                break;
            default:
                return [];
            }
        }
        const tmp = Array.isArray(context.mixins) ? context.mixins.map(v => v[name]) : [];

        // A mixin works on the caller's own coordinates: a grid rounds them
        if (name === 'translate') {
            tmp.unshift(context[name]);
        }
        else {
            tmp.push(context[name]);
        }
        return tmp.filter(v => typeof v == 'function');
    }
}

dd.debug = false;
dd.log = function (method) {
    if (dd.debug) {
        console.log(`dd active=${active}`, method);
    }
};

dd.grid = function (n) {
    return {
        translate: function (ctx) {
            // 0 is no grid
            if (n) {
                ctx.x = Math.round(ctx.x/n)*n;
                ctx.y = Math.round(ctx.y/n)*n;
            }
        },
    };
};

// With a threshold [begin] comes with a move, too late to stop what the
// browser started at the press: its own drag of an image or a link, or a text
// selection. Until then the press is a plain one, for a click or for focus.
dd.prevent_default = function () {
    return {
        begin_nothreshold: function () {
            document.addEventListener('dragstart', prevent, true);
            document.addEventListener('selectstart', prevent_selection, true);
        },
        begin: function (ctx) {
            ctx.event.preventDefault();
            if (ctx.threshold > 0) {
                prevent_next_click();
            }
        },
        end_nothreshold: function () {
            document.removeEventListener('dragstart', prevent, true);
            document.removeEventListener('selectstart', prevent_selection, true);
        },
    };

    // Made for each drag: its end takes off its own, not those of another drag
    function prevent(event) {
        event.preventDefault();
    }

    function prevent_selection(event) {
        // It is sent to the text itself
        const el = (event.target.nodeType === 3) ? event.target.parentNode : event.target;

        // The caret of an editable is a selection too
        if (!el.isContentEditable) {
            event.preventDefault();
        }
    }
};

// The page is off from the press on: an iframe beside a thin splitter would
// take even the first move. Only the pressed element stays on until that move,
// or a click on it, a button inside the item, would go to <html>.
dd.no_pointer_events = function () {
    const page = document.documentElement.style;
    let pressed = null;
    let old = null;

    return {
        begin_nothreshold: function (ctx) {
            pressed = ctx.event.target;
        },
        // Not [begin]: the item may get another cursor there
        update: function (ctx) {
            // Two fingers, two drags: the page is off for both
            if (page.pointerEvents !== 'none') {
                const {cursor, pointerEvents} = window.getComputedStyle(pressed);
                old = {cursor: page.cursor, pointerEvents: pressed.style.pointerEvents};

                // An embedded page would stay on with the element around it
                if (!pressed.querySelector('iframe, object, embed')) {
                    pressed.style.pointerEvents = pointerEvents;
                }
                page.cursor = cursor;
                page.pointerEvents = 'none';
            }
            if (old && (ctx.client_dx || ctx.client_dy)) {
                pressed.style.pointerEvents = old.pointerEvents;
            }
        },
        end: function () {
            if (old) {
                pressed.style.pointerEvents = old.pointerEvents;
                page.cursor = old.cursor;
                page.pointerEvents = '';
                old = null;
            }
        },
    };
};

function is_escape(event)
{
    // IE reports 'Esc'
    return event.key === 'Escape' || event.key === 'Esc';
}

// One press of ESC does one thing: it cancels the drag, and a dialog around the
// item stays open. Held down, the key comes again and again, after the drag too.
// The page's own handlers can tell by [defaultPrevented].
function use_up_escape(event)
{
    prevent(event);
    document.addEventListener('keydown', prevent, true);
    document.addEventListener('keyup', prevent, true);

    function prevent(event) {
        if (!is_escape(event)) {
            return;
        }
        event.preventDefault();
        if (event.type === 'keyup') {
            document.removeEventListener('keydown', prevent, true);
            document.removeEventListener('keyup', prevent, true);
        }
    }
}

// The release of a dragged link is a click on it, and would open it. One press
// gives one click at most, so what is set during a press and dropped at the
// next one meets no other click. A key and a script click without a press:
// their [detail] is 0.
function prevent_next_click()
{
    // [mousedown] comes for another button of the same press too
    const press = window.PointerEvent ? 'pointerdown' : 'mousedown';

    document.addEventListener('click', click, true);
    document.addEventListener(press, off, true);

    function click(event) {
        if (event.detail > 0) {
            event.preventDefault();
            off();
        }
    }

    function off() {
        document.removeEventListener('click', click, true);
        document.removeEventListener(press, off, true);
    }
}

// dd.threshold = function (n) {
//     return {
//         begin: function ({dx, dy}) {
//             if (Math.abs(dx) >= n || Math.abs(dy) >= n) {
//                 // Remove this mixin
//                 // Attach all other mixins
//             }
//             // Stop sending events to other mixins
//         },
//     };
// };
//
// dd.mouse_left = function () {
//     return {
//         begin: function (ctx) {
//             if (ctx.event.button != 0) {
//                 // Cancel dnd
//                 // All registered mixins should be unregistered
//             }
//             console.log('mouse_left', ctx.event.button, ctx.event.buttons);
//         },
//     };
// };

module.exports = dd;
