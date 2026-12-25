const assert = require('node:assert/strict');
const dd = require('./dd.js');

function pointerdown(x, y, buttons = 0)
{
    return new window.PointerEvent('pointerdown', {clientX: x, clientY: y, pointerId: 1, buttons});
}

function pointermove(x, y, pointer_id = 1, buttons = 0)
{
    document.dispatchEvent(new window.PointerEvent('pointermove', {clientX: x, clientY: y, pointerId: pointer_id, buttons}));
}

function pointerup(x, y, pointer_id = 1)
{
    document.dispatchEvent(new window.PointerEvent('pointerup', {clientX: x, clientY: y, pointerId: pointer_id}));
}

function dispatch(el, type, key = 'Escape')
{
    const Event = (type === 'keydown') ? window.KeyboardEvent : window.PointerEvent;
    el.dispatchEvent(new Event(type, {clientX: 110, clientY: 80, pointerId: 1, key, bubbles: true}));
}

function recorder(names, calls)
{
    const out = {};
    names.forEach(function (name) {
        out[name] = () => calls.push(name);
    });
    return out;
}

describe('dd', function () {
    it('should initialize coordinates and run begin handlers once', function () {
        const calls = [];
        const context = {
            event: pointerdown(100, 50),
            ...recorder(['begin', 'begin_nothreshold', 'move', 'update'], calls),
        };
        dd(context);
        assert.equal(context.x0, 100);
        assert.equal(context.y0, 50);
        assert.equal(context.client_x0, 100);
        assert.equal(context.client_y0, 50);
        assert.equal(context.dx, 0);
        assert.equal(context.dy, 0);
        assert.deepEqual(calls, ['begin_nothreshold', 'begin', 'update']);
        pointerup(100, 50);
    });

    it('should compute dx/dy on mousemove and run move+update', function () {
        const calls = [];
        const context = {
            event: pointerdown(100, 50),
            ...recorder(['move', 'update'], calls),
        };
        dd(context);
        pointermove(110, 80);
        assert.equal(context.x, 110);
        assert.equal(context.y, 80);
        assert.equal(context.dx, 10);
        assert.equal(context.dy, 30);
        assert.equal(context.client_dx, 10);
        assert.equal(context.client_dy, 30);
        assert.deepEqual(calls, ['update', 'move', 'update']);
        pointerup(110, 80);
    });

    it('should run end handlers and detach listeners on mouseup', function () {
        const calls = [];
        const context = {
            event: pointerdown(100, 50),
            ...recorder(['end', 'end_nothreshold'], calls),
        };
        dd(context);
        pointerup(100, 50);
        assert.deepEqual(calls, ['end', 'end_nothreshold']);
        pointermove(200, 200);
        assert.equal(context.x, 100, 'detached: mousemove should have no effect');
    });

    it('should run mixin handlers before context handlers', function () {
        const calls = [];
        const context = {
            event: pointerdown(100, 50),
            mixins: [
                {begin: () => calls.push('mixin1_begin')},
                {begin: () => calls.push('mixin2_begin')},
            ],
            begin: () => calls.push('begin'),
        };
        dd(context);
        assert.deepEqual(calls, ['mixin1_begin', 'mixin2_begin', 'begin']);
        pointerup(100, 50);
    });

    it('should compute deltas in translated space', function () {
        const context = {
            event: pointerdown(100, 50),
            mixins: [{
                translate: function (ctx) {
                    ctx.x = ctx.client_x*2;
                    ctx.y = ctx.client_y*2;
                },
            }],
        };
        dd(context);
        pointermove(110, 80);
        assert.equal(context.dx, 20);
        assert.equal(context.dy, 60);
        assert.equal(context.client_dx, 10);
        assert.equal(context.client_dy, 30);
        pointerup(110, 80);
    });

    it('should round coordinates with dd.grid mixin', function () {
        const context = {
            event: pointerdown(0, 0),
            mixins: [dd.grid(25)],
        };
        dd(context);
        pointermove(30, 65);
        assert.equal(context.x, 25);
        assert.equal(context.y, 75);
        pointerup(30, 65);
    });

    it('should leave coordinates as they are with dd.grid(0)', function () {
        const context = {event: pointerdown(100, 50), mixins: [dd.grid(0)]};
        dd(context);
        pointermove(133, 67);
        assert.deepEqual([context.x, context.y, context.dx, context.dy], [133, 67, 33, 17]);
        pointerup(133, 67);
    });

    it('should round what the own translate gave with dd.grid mixin', function () {
        const context = {
            event: pointerdown(107, 57),
            mixins: [dd.grid(20)],
            translate: function (ctx) {
                ctx.x = ctx.client_x - 7;
                ctx.y = ctx.client_y - 7;
            },
        };
        dd(context);
        assert.equal(context.x0, 100);
        assert.equal(context.y0, 60);
        pointermove(140, 74);
        assert.equal(context.x, 140);
        assert.equal(context.dx, 40);
        assert.equal(context.dy, 0);
        pointerup(140, 74);
    });

    it('should run the own translate before those of the mixins, in their order', function () {
        const calls = [];
        const context = {
            event: pointerdown(100, 50),
            mixins: [{translate: () => calls.push('mixin1')}, {translate: () => calls.push('mixin2')}],
            translate: () => calls.push('own'),
        };
        dd(context);
        assert.deepEqual(calls, ['own', 'mixin1', 'mixin2']);
        pointerup(100, 50);
    });

    it('should run every end handler when one of them throws', function () {
        const calls = [];
        const errors = [];
        const context = {
            event: pointerdown(100, 50),
            mixins: [
                {
                    end: function () {
                        throw new Error('first');
                    },
                },
                {
                    end: () => calls.push('mixin_end'),
                    end_nothreshold: function () {
                        throw new Error('second');
                    },
                },
            ],
            ...recorder(['end', 'end_nothreshold'], calls),
        };
        window.addEventListener('error', error);
        try {
            dd(context);
            pointerup(100, 50);
        }
        finally {
            window.removeEventListener('error', error);
        }
        assert.deepEqual(calls, ['mixin_end', 'end', 'end_nothreshold']);
        assert.deepEqual(errors, ['first'], 'the error is still reported');

        function error(event) {
            event.preventDefault();
            errors.push(event.error.message);
        }
    });

    it('should catch scroll from a nested container and recompute deltas', function () {
        const container = document.createElement('div');
        document.body.appendChild(container);
        let scroll_offset = 0;
        const calls = [];
        const context = {
            event: pointerdown(100, 50),
            mixins: [{
                translate: function (ctx) {
                    ctx.x = ctx.client_x + scroll_offset;
                    ctx.y = ctx.client_y + scroll_offset;
                },
            }],
            update: () => calls.push('update'),
        };
        dd(context);
        const pointermove_event = new window.PointerEvent('pointermove', {clientX: 110, clientY: 60, pointerId: 1});
        document.dispatchEvent(pointermove_event);
        scroll_offset = 30;
        // [scroll] does not bubble; only a capture listener can see it
        container.dispatchEvent(new window.Event('scroll'));
        assert.deepEqual(calls, ['update', 'update', 'update']);
        assert.equal(context.event, pointermove_event, 'scroll should keep the last pointer event');
        assert.equal(context.x, 140, 'translate should re-run with the new scroll offset');
        assert.equal(context.dx, 40);
        assert.equal(context.dy, 40);
        assert.equal(context.client_dx, 10, 'client deltas are scroll-independent');
        assert.equal(context.client_dy, 10);
        pointerup(110, 60);
        container.remove();
    });

    it('should suppress handlers until threshold is crossed', function () {
        const calls = [];
        const context = {
            event: pointerdown(100, 50),
            threshold: 20,
            ...recorder(['begin', 'begin_nothreshold', 'move', 'update'], calls),
        };
        dd(context);
        pointermove(110, 50);
        assert.deepEqual(calls, ['begin_nothreshold'], 'below threshold: only begin_nothreshold');
        pointermove(150, 50);
        assert.deepEqual(calls, ['begin_nothreshold', 'begin', 'move', 'update']);
        pointerup(150, 50);
    });

    it('should measure deltas from the press point when threshold begins', function () {
        const begin_deltas = [];
        const context = {
            event: pointerdown(100, 50),
            threshold: 20,
            begin: ctx => begin_deltas.push({dx: ctx.dx, dy: ctx.dy}),
        };
        dd(context);
        pointermove(150, 50);
        assert.deepEqual(begin_deltas, [{dx: 50, dy: 0}], 'no rebasing at the crossing point');
        pointerup(150, 50);
    });

    it('should measure the threshold by what the pointer did on the screen', function () {
        // One pixel past the press the grid rounds to its next line
        const calls = [];
        dd({event: pointerdown(124, 50), threshold: 10, mixins: [dd.grid(50)], ...recorder(['begin'], calls)});
        pointermove(133, 50);
        assert.deepEqual(calls, [], '9 px, and dx is 50');
        pointermove(134, 50);
        pointermove(200, 50);
        assert.deepEqual(calls, ['begin'], '10 px, and only once');
        pointerup(200, 50);
    });

    it('should measure the threshold the same at any zoom', function () {
        for (const zoom of [0.1, 4]) {
            const calls = [];
            dd({
                event: pointerdown(100, 50),
                threshold: 10,
                translate: function (ctx) {
                    ctx.x = ctx.client_x/zoom;
                    ctx.y = ctx.client_y/zoom;
                },
                begin: v => calls.push(v.dx),
            });
            pointermove(100, 59);
            assert.deepEqual(calls, [], `9 px at zoom ${zoom}`);
            pointermove(106, 58);
            assert.deepEqual(calls, [6/zoom], `10 px at zoom ${zoom}, 6 of them sideways`);
            pointerup(106, 58);
        }
    });

    it('should run only end_nothreshold when released below threshold', function () {
        const calls = [];
        const context = {
            event: pointerdown(100, 50),
            threshold: 20,
            ...recorder(['begin', 'end', 'end_nothreshold'], calls),
        };
        dd(context);
        pointermove(105, 50);
        pointerup(105, 50);
        assert.deepEqual(calls, ['end_nothreshold']);
    });

    it('should keep canceled=false on a normal drop', function () {
        const context = {event: pointerdown(100, 50)};
        dd(context);
        pointerup(100, 50);
        assert.equal(context.canceled, false);
    });

    it('should cancel on ESC', function () {
        const calls = [];
        const context = {
            event: pointerdown(100, 50),
            ...recorder(['end', 'end_nothreshold'], calls),
        };
        dd(context);
        document.dispatchEvent(new window.KeyboardEvent('keydown', {key: 'Escape'}));
        document.dispatchEvent(new window.KeyboardEvent('keyup', {key: 'Escape'}));
        assert.equal(context.canceled, true);
        assert.deepEqual(calls, ['end', 'end_nothreshold']);
        pointermove(200, 200);
        assert.equal(context.x, 100, 'detached: pointermove should have no effect');
    });

    it('should use up the ESC that cancels, for a dialog around to stay open', function () {
        const el = document.body.appendChild(document.createElement('div'));
        const heard = [];
        el.addEventListener('keydown', v => heard.push(v.defaultPrevented));
        assert.equal(is_used_up('keydown', 'Escape'), false, 'no drag');
        dd({event: pointerdown(100, 50)});
        assert.equal(is_used_up('keydown', 'a'), false, 'another key');
        assert.equal(is_used_up('keydown', 'Escape'), true);
        assert.equal(is_used_up('keyup', 'a'), false, 'another key');
        assert.equal(is_used_up('keydown', 'Escape'), true, 'held down, it comes again');
        assert.equal(is_used_up('keyup', 'Escape'), true);
        assert.equal(is_used_up('keydown', 'Escape'), false, 'the next press');
        assert.equal(is_used_up('keyup', 'Escape'), false, 'the next press');
        dd({event: pointerdown(100, 50)});
        assert.equal(is_used_up('keydown', 'Esc'), true, 'its name in IE');
        assert.equal(is_used_up('keyup', 'Esc'), true, 'its name in IE');
        assert.deepEqual(heard, [false, false, true, true, false, true], "the page's own handlers can tell");
        el.remove();

        function is_used_up(type, key) {
            return !el.dispatchEvent(new window.KeyboardEvent(type, {key, bubbles: true, cancelable: true}));
        }
    });

    it('should cancel when window loses focus', function () {
        const context = {event: pointerdown(100, 50)};
        dd(context);
        window.dispatchEvent(new window.Event('blur'));
        assert.equal(context.canceled, true);
        pointermove(200, 200);
        assert.equal(context.x, 100, 'detached: pointermove should have no effect');
    });

    it('should cancel on pointercancel', function () {
        const context = {event: pointerdown(100, 50)};
        dd(context);
        document.dispatchEvent(new window.PointerEvent('pointercancel', {pointerId: 1}));
        assert.equal(context.canceled, true);
        assert.equal(context.x, 100, 'coordinates should stay at the last pointer position');
    });

    it('should cancel when the pointer moves with no button held', function () {
        const calls = [];
        const context = {
            event: pointerdown(100, 50, 1),
            ...recorder(['move', 'end', 'end_nothreshold'], calls),
        };
        dd(context);
        pointermove(110, 80, 1, 1);

        // The release went to an iframe, a context menu or a dialog
        pointermove(300, 80, 1, 0);
        pointermove(300, 90, 1, 0);
        assert.equal(context.canceled, true);
        assert.deepEqual(calls, ['move', 'end', 'end_nothreshold']);
        assert.equal(context.x, 110, 'coordinates should stay at the last move with a button held');
        assert.equal(context.dx, 10);
        pointermove(200, 200, 1, 1);
        assert.equal(context.x, 110, 'detached: pointermove should have no effect');
    });

    it('should run only end_nothreshold when the release was lost below threshold', function () {
        const calls = [];
        const context = {
            event: pointerdown(100, 50, 2),
            threshold: 20,
            ...recorder(['begin', 'move', 'end', 'end_nothreshold'], calls),
        };
        dd(context);
        pointermove(100, 300, 1, 0);
        pointermove(110, 300, 1, 0);
        assert.equal(context.canceled, true);
        assert.deepEqual(calls, ['end_nothreshold']);
    });

    it('should drop when one move with no button comes right before the release', function () {
        const context = {event: pointerdown(100, 50, 1)};
        dd(context);
        pointermove(110, 80, 1, 1);

        // WebKit on Linux, the button let go outside the window
        pointermove(300, 80, 1, 0);
        assert.equal(context.canceled, false);
        assert.equal(context.x, 110, 'the item should stay where the button was last held');
        pointerup(310, 80);
        assert.equal(context.canceled, false);
        pointermove(200, 200, 1, 0);
        pointermove(210, 210, 1, 0);
        assert.equal(context.canceled, false, 'ended by the release');
    });

    it('should go on when the last move is repeated with no button held', function () {
        const context = {event: pointerdown(100, 50, 2)};
        dd(context);
        pointermove(110, 80, 1, 2);

        // WebKit does this while the right button is held
        pointermove(110, 80, 1, 0);
        pointermove(110, 80, 1, 0);
        assert.equal(context.canceled, false);
        pointermove(120, 90, 1, 2);
        assert.equal(context.dx, 20);
        pointermove(120, 90, 1, 0);
        assert.equal(context.canceled, false);
        pointerup(120, 90);
        assert.equal(context.canceled, false);
    });

    it('should go on without a button when it began without one', function () {
        const context = {event: pointerdown(100, 50, 0)};
        dd(context);
        pointermove(110, 80, 1, 0);
        assert.equal(context.dx, 10);
        assert.equal(context.canceled, false);
        pointerup(110, 80);
        assert.equal(context.canceled, false);
    });

    it('should ignore other pointers (multi-touch)', function () {
        const context = {event: pointerdown(100, 50)};
        dd(context);
        pointermove(300, 300, 2);
        assert.equal(context.x, 100, 'foreign pointermove should have no effect');
        pointerup(300, 300, 2);
        pointermove(110, 80);
        assert.equal(context.x, 110, 'still attached after foreign pointerup');
        pointerup(110, 80);
    });

    it('should go on when the browser takes another finger for scrolling', function () {
        const context = {event: pointerdown(100, 50)};
        dd(context);
        document.dispatchEvent(new window.PointerEvent('pointercancel', {pointerId: 2}));
        assert.equal(context.canceled, false);
        pointermove(110, 50);
        assert.equal(context.dx, 10);
        pointerup(110, 50);
    });

    it('should follow any pointer when the first event has no pointer of its own', function () {
        const calls = [];
        const context = {
            event: new window.MouseEvent('dblclick', {clientX: 100, clientY: 50}),
            ...recorder(['end'], calls),
        };
        dd(context);
        pointermove(110, 50, 7);
        assert.equal(context.dx, 10);
        pointerup(110, 50, 7);
        assert.deepEqual(calls, ['end']);
    });

    it('should drag with the main button only', function () {
        // The middle one, the right one
        for (const press of [{button: 1, buttons: 4}, {button: 2, buttons: 2}]) {
            const calls = [];
            const context = {
                event: new window.PointerEvent('pointerdown', {clientX: 100, clientY: 50, pointerId: 1, ...press}),
                ...recorder(['begin_nothreshold', 'begin', 'move', 'end', 'end_nothreshold'], calls),
            };
            dd(context);
            pointermove(110, 80, 1, press.buttons);
            assert.equal(context.canceled, true);
            assert.equal(context.dx, 0);
            assert.deepEqual(calls, ['begin_nothreshold', 'begin', 'end', 'end_nothreshold'], 'what begins ends');
        }
    });

    it('should drag with the button asked for', function () {
        const context = {event: new window.MouseEvent('mousedown', {clientX: 100, clientY: 50, button: 2, buttons: 2}), button: 2};
        dd(context);
        document.dispatchEvent(new window.MouseEvent('mousemove', {clientX: 110, clientY: 80, buttons: 2}));
        document.dispatchEvent(new window.MouseEvent('mouseup', {clientX: 110, clientY: 80, button: 2}));
        assert.equal(context.dx, 10);
        assert.equal(context.canceled, false);

        const main = {event: pointerdown(100, 50, 1), button: 2};
        dd(main);
        assert.equal(main.canceled, true, 'the main button is another one now');
    });

    it('should not ask a move for its button', function () {
        // It is -1 in a [pointermove], and 0 in a [mousemove] whichever is held
        const pointer = {event: new window.PointerEvent('pointermove', {clientX: 100, clientY: 50, pointerId: 1, button: -1, buttons: 1})};
        dd(pointer);
        assert.equal(pointer.canceled, false);
        pointerup(100, 50);

        const mouse = {event: new window.MouseEvent('mousemove', {clientX: 100, clientY: 50, buttons: 4}), button: 1};
        dd(mouse);
        assert.equal(mouse.canceled, false);
        document.dispatchEvent(new window.MouseEvent('mouseup', {clientX: 100, clientY: 50, button: 1}));
    });

    it('should follow mouse events when a mouse event started it', function () {
        const context = {event: new window.MouseEvent('mousedown', {clientX: 100, clientY: 50, buttons: 1})};
        dd(context);
        pointermove(300, 300, 1, 1);
        assert.equal(context.x, 100, 'pointermove is not its event');
        document.dispatchEvent(new window.MouseEvent('mousemove', {clientX: 110, clientY: 80, buttons: 1}));
        assert.equal(context.dx, 10);
        assert.equal(context.dy, 30);
        document.dispatchEvent(new window.MouseEvent('mouseup', {clientX: 110, clientY: 80}));
        document.dispatchEvent(new window.MouseEvent('mousemove', {clientX: 200, clientY: 200, buttons: 1}));
        assert.equal(context.x, 110, 'detached: mousemove should have no effect');
        assert.equal(context.canceled, false);
    });

    it('should end after a tap on a touch screen, whose mouse events come late', function () {
        const calls = [];

        // By then the finger is up: pointerdown and pointerup are over
        dd({
            event: new window.MouseEvent('mousedown', {clientX: 100, clientY: 50, buttons: 1}),
            ...recorder(['begin', 'move', 'end'], calls),
        });
        document.dispatchEvent(new window.MouseEvent('mouseup', {clientX: 100, clientY: 50}));
        assert.deepEqual(calls, ['begin', 'end']);
        pointermove(300, 300, 2, 1);
        assert.deepEqual(calls, ['begin', 'end'], 'the next finger should drag nothing');
    });

    it('should go on when another button is released', function () {
        const context = {event: new window.MouseEvent('mousedown', {clientX: 100, clientY: 50, buttons: 1})};
        dd(context);
        document.dispatchEvent(new window.MouseEvent('mouseup', {clientX: 110, clientY: 80, button: 2, buttons: 1}));
        document.dispatchEvent(new window.MouseEvent('mousemove', {clientX: 120, clientY: 90, buttons: 1}));
        assert.equal(context.dx, 20, 'the left button is still held');
        document.dispatchEvent(new window.MouseEvent('mouseup', {clientX: 120, clientY: 90}));
        document.dispatchEvent(new window.MouseEvent('mousemove', {clientX: 200, clientY: 200, buttons: 1}));
        assert.equal(context.x, 120, 'ended by the last release');
    });

    it('should cancel on pointercancel when a mouse event started it', function () {
        const context = {event: new window.MouseEvent('mousedown', {clientX: 100, clientY: 50, buttons: 1})};
        dd(context);
        document.dispatchEvent(new window.PointerEvent('pointercancel', {pointerId: 1}));
        assert.equal(context.canceled, true);
    });

    it('should hear what an element stops on its way up', async function () {
        const el = document.body.appendChild(document.createElement('div'));
        for (const type of ['pointermove', 'pointerup', 'pointercancel', 'keydown']) {
            el.addEventListener(type, v => v.stopPropagation());
        }
        assert.deepEqual(await drag(['pointermove', 'pointerup']), ['move', 'end']);
        assert.deepEqual(await drag(['pointercancel']), ['canceled']);
        assert.deepEqual(await drag(['keydown']), ['canceled']);
        assert.deepEqual(await drag(['pointerup', 'keydown']), ['end'], 'both in one go: the first one counts');
        el.remove();

        async function drag(types) {
            const out = [];
            const context = {
                event: pointerdown(100, 50),
                move: () => out.push('move'),
                end: v => out.push(v.canceled ? 'canceled' : 'end'),
            };
            dd(context);
            for (const type of types) {
                dispatch(el, type);
            }
            await new Promise(v => setTimeout(v, 5));
            assert.equal(context.canceled, out.includes('canceled'));
            return out;
        }
    });

    it("should let the page's own handlers hear each event first", function () {
        const el = document.body.appendChild(document.createElement('div'));
        const calls = [];
        for (const type of ['pointermove', 'pointerup', 'pointercancel', 'keydown']) {
            el.addEventListener(type, () => calls.push(type));
        }
        drag('pointermove', 'pointerup');
        assert.deepEqual(calls.splice(0), ['pointermove', 'move', 'pointerup', 'end']);
        drag('pointercancel');
        assert.deepEqual(calls.splice(0), ['pointercancel', 'canceled']);
        drag('keydown');
        assert.deepEqual(calls.splice(0), ['keydown', 'canceled']);
        el.remove();

        function drag(...types) {
            dd({
                event: pointerdown(100, 50),
                move: () => calls.push('move'),
                end: v => calls.push(v.canceled ? 'canceled' : 'end'),
            });
            for (const type of types) {
                dispatch(el, type);
            }
        }
    });

    it('should hear each event once', async function () {
        const el = document.body.appendChild(document.createElement('div'));
        const calls = [];

        // One that is sent while another is on its way
        el.addEventListener('pointermove', () => dispatch(el, 'keydown', 'a'));
        dd({event: pointerdown(100, 50), move: () => calls.push('move'), end: () => calls.push('end')});
        dispatch(el, 'pointermove');
        await new Promise(v => setTimeout(v, 5));
        assert.deepEqual(calls, ['move']);
        dispatch(el, 'pointerup');
        dispatch(el, 'pointerup');
        await new Promise(v => setTimeout(v, 5));
        assert.deepEqual(calls, ['move', 'end']);
        el.remove();
    });

    it('should end at a release that comes right after a stopped move, whose handler throws', async function () {
        const el = document.body.appendChild(document.createElement('div'));
        const calls = [];
        el.addEventListener('pointermove', v => v.stopPropagation());
        window.addEventListener('error', error);
        dd({event: pointerdown(100, 50), move: fail, end: () => calls.push('end')});
        dispatch(el, 'pointermove');
        dispatch(el, 'pointerup');
        await new Promise(v => setTimeout(v, 5));
        window.removeEventListener('error', error);
        el.remove();
        assert.deepEqual(calls, ['of the page', 'end']);

        function fail() {
            throw new Error('of the page');
        }

        function error(event) {
            event.preventDefault();
            calls.push(event.error.message);
        }
    });

    it('should hear nothing after the end', function () {
        const events = [pointerdown(100, 50, 1), new window.MouseEvent('mousedown', {clientX: 100, clientY: 50, buttons: 1})];
        for (const event of events) {
            const calls = [];
            dd({event, ...recorder(['move', 'update', 'end'], calls)});
            for (let i = 0; i < 2; ++i) {
                pointerup(100, 50);
                document.dispatchEvent(new window.MouseEvent('mouseup', {clientX: 100, clientY: 50}));
                assert.deepEqual(calls, ['update', 'end']);
            }
            pointermove(200, 200, 1, 1);
            document.dispatchEvent(new window.MouseEvent('mousemove', {clientX: 200, clientY: 200, buttons: 1}));
            document.dispatchEvent(new window.PointerEvent('pointercancel', {pointerId: 1}));
            document.dispatchEvent(new window.KeyboardEvent('keydown', {key: 'Escape'}));
            document.dispatchEvent(new window.Event('scroll'));
            window.dispatchEvent(new window.Event('blur'));
            assert.deepEqual(calls, ['update', 'end']);
        }
    });

    it('should fall back to mouse events without PointerEvent', function () {
        const saved = window.PointerEvent;
        delete window.PointerEvent;
        try {
            const context = {event: new window.MouseEvent('mousedown', {clientX: 100, clientY: 50})};
            dd(context);
            document.dispatchEvent(new window.MouseEvent('mousemove', {clientX: 110, clientY: 80}));
            assert.equal(context.dx, 10);
            assert.equal(context.dy, 30);
            document.dispatchEvent(new window.MouseEvent('mouseup', {clientX: 110, clientY: 80}));
            assert.equal(context.canceled, false);
            document.dispatchEvent(new window.MouseEvent('mousemove', {clientX: 200, clientY: 200}));
            assert.equal(context.x, 110, 'detached: mousemove should have no effect');

            const lost = {event: new window.MouseEvent('mousedown', {clientX: 100, clientY: 50, buttons: 1})};
            dd(lost);
            document.dispatchEvent(new window.MouseEvent('mousemove', {clientX: 110, clientY: 80, buttons: 0}));
            document.dispatchEvent(new window.MouseEvent('mousemove', {clientX: 120, clientY: 80, buttons: 0}));
            assert.equal(lost.canceled, true, 'no button held: the release was lost');
        }
        finally {
            window.PointerEvent = saved;
        }
    });

    it('should throw when no event was passed', function () {
        assert.throws(() => dd({move: () => {}}), /\[event\] object is required/);
    });
});

describe('dd.debug', function () {
    const log = console.log;

    afterEach(function () {
        console.log = log;
        dd.debug = false;
    });

    it('should print the drag to the console, and nothing unless it is set', function () {
        const lines = [];
        console.log = function (...args) {
            lines.push(args.join(' '));
        };
        dd({event: pointerdown(100, 50)});
        pointerup(100, 50);
        assert.deepEqual(lines, []);
        dd.debug = true;
        dd({event: pointerdown(100, 50)});
        pointermove(110, 50);
        document.dispatchEvent(new window.Event('scroll'));
        pointerup(110, 50);
        assert.deepEqual(lines, ['dd active=1 begin', 'dd active=1 pointermove', 'dd active=1 scroll', 'dd active=0 end']);
    });
});

describe('dd.prevent_default', function () {
    let el;

    // Whether something has stopped what the browser would do by itself
    function is_prevented(target, type, detail = 0) {
        return !target.dispatchEvent(new window.MouseEvent(type, {bubbles: true, cancelable: true, detail}));
    }

    function is_capture(options) {
        return (typeof options === 'object') ? options.capture : Boolean(options);
    }

    function press(threshold) {
        const event = new window.PointerEvent('pointerdown', {clientX: 100, clientY: 50, pointerId: 1, bubbles: true, cancelable: true});
        const out = {event, threshold, mixins: [dd.prevent_default()]};
        el.addEventListener('pointerdown', () => dd(out), {once: true});
        el.dispatchEvent(event);
        return out;
    }

    beforeEach(function () {
        el = document.body.appendChild(document.createElement('a'));
        el.textContent = 'A link';
    });

    afterEach(function () {
        el.remove();
    });

    it('should prevent the default of the press without a threshold', function () {
        const context = press(0);
        assert.equal(context.event.defaultPrevented, true);
        pointermove(300, 50);
        pointerup(300, 50);
        assert.equal(is_prevented(el, 'click', 1), false, 'nothing told a drag from a click');
    });

    it('should stop a native drag and a text selection from the press to the end', function () {
        assert.equal(is_prevented(el, 'dragstart'), false);
        const context = press(20);
        assert.equal(context.event.defaultPrevented, false, 'below the threshold the press is a plain one');
        assert.equal(is_prevented(el, 'dragstart'), true);
        assert.equal(is_prevented(el.firstChild, 'selectstart'), true);
        pointermove(300, 50);
        assert.equal(is_prevented(el, 'dragstart'), true);
        pointerup(300, 50);
        assert.equal(is_prevented(el, 'dragstart'), false);
        assert.equal(is_prevented(el.firstChild, 'selectstart'), false);
    });

    it('should last until the end of its own drag', function () {
        press(20);

        // A finger beside the mouse
        const event = new window.PointerEvent('pointerdown', {clientX: 10, clientY: 10, pointerId: 2});
        dd({event, mixins: [dd.prevent_default()]});
        pointerup(10, 10, 2);
        assert.equal(is_prevented(el, 'dragstart'), true);
        assert.equal(is_prevented(el.firstChild, 'selectstart'), true);
        pointerup(100, 50);
        assert.equal(is_prevented(el, 'dragstart'), false);
        assert.equal(is_prevented(el.firstChild, 'selectstart'), false);
    });

    it('should leave the caret in an editable alone', function () {
        // jsdom has no [isContentEditable]
        el.isContentEditable = true;
        press(20);
        assert.equal(is_prevented(el.firstChild, 'selectstart'), false);
        pointerup(100, 50);
    });

    it('should prevent the click that ends a drag with a threshold', function () {
        press(20);
        pointermove(300, 50);
        pointerup(300, 50);
        assert.equal(is_prevented(el, 'click', 1), true);
        assert.equal(is_prevented(el, 'click', 1), false, 'one press, one click');
    });

    it('should prevent the click after another button was pressed in the drag', function () {
        press(20);
        pointermove(300, 50);
        el.dispatchEvent(new window.MouseEvent('mousedown', {bubbles: true, button: 1, buttons: 5}));
        pointerup(300, 50);
        assert.equal(is_prevented(el, 'click', 1), true);
    });

    it('should prevent the click that comes after ESC', function () {
        press(20);
        pointermove(300, 50);
        document.dispatchEvent(new window.KeyboardEvent('keydown', {key: 'Escape'}));
        pointerup(300, 50);
        assert.equal(is_prevented(el, 'click', 1), true);
    });

    it('should leave the click of a press below the threshold alone', function () {
        press(20);
        pointermove(110, 50);
        pointerup(110, 50);
        assert.equal(is_prevented(el, 'click', 1), false);
    });

    it('should take its listeners off again', function () {
        const listeners = [];
        document.addEventListener = function (...args) {
            listeners.push(args);
            window.EventTarget.prototype.addEventListener.apply(document, args);
        };
        document.removeEventListener = function (type, fn, options) {
            const i = listeners.findIndex(v => v[0] === type && v[1] === fn && is_capture(v[2]) === is_capture(options));
            assert.notEqual(i, -1, `[${type}] should be on`);
            listeners.splice(i, 1);
            window.EventTarget.prototype.removeEventListener.call(document, type, fn, options);
        };
        try {
            press(20);
            pointermove(300, 50);
            pointerup(300, 50);
            is_prevented(el, 'click', 1);
            assert.deepEqual(listeners.map(v => v[0]), [], 'after the click');

            press(20);
            pointermove(300, 50);
            pointerup(300, 50);
            press(20);
            pointerup(100, 50);
            assert.deepEqual(listeners.map(v => v[0]), [], 'no click came, only the next press');
        }
        finally {
            delete document.addEventListener;
            delete document.removeEventListener;
        }
    });

    it('should leave the clicks after the drag alone', function () {
        press(20);
        pointermove(300, 50);
        pointerup(300, 50);

        // Released where it gives no click
        assert.equal(is_prevented(el, 'click', 0), false, 'a key or a script');
        el.dispatchEvent(new window.PointerEvent('pointerdown', {bubbles: true}));
        assert.equal(is_prevented(el, 'click', 1), false, 'the next press');

        const saved = window.PointerEvent;
        delete window.PointerEvent;
        try {
            const event = new window.MouseEvent('mousedown', {clientX: 100, clientY: 50});
            dd({event, threshold: 20, mixins: [dd.prevent_default()]});
            document.dispatchEvent(new window.MouseEvent('mousemove', {clientX: 300, clientY: 50}));
            document.dispatchEvent(new window.MouseEvent('mouseup', {clientX: 300, clientY: 50}));
            el.dispatchEvent(new window.MouseEvent('mousedown', {bubbles: true}));
            assert.equal(is_prevented(el, 'click', 1), false, 'the next press without PointerEvent');
        }
        finally {
            window.PointerEvent = saved;
        }
    });
});

describe('dd.no_pointer_events', function () {
    const page = document.documentElement.style;
    let item = null;
    let button = null;
    let errors = null;

    function error(event) {
        errors.push(event.error.message);
    }

    function press(el, pointer_id = 1, options = {}) {
        const event = new window.PointerEvent('pointerdown', {clientX: 100, clientY: 50, pointerId: pointer_id, bubbles: true});
        el.addEventListener('pointerdown', () => dd({event, mixins: [dd.no_pointer_events()], ...options}), {once: true});
        el.dispatchEvent(event);
    }

    function is_on(el) {
        return window.getComputedStyle(el).pointerEvents !== 'none';
    }

    beforeEach(function () {
        item = document.body.appendChild(document.createElement('div'));
        button = item.appendChild(document.createElement('button'));
        item.style.cursor = 'grab';
        errors = [];
        window.addEventListener('error', error);
    });

    afterEach(function () {
        window.removeEventListener('error', error);
        item.remove();
        page.cursor = '';
        page.pointerEvents = '';
        assert.deepEqual(errors, []);
    });

    it('should switch the page off from the press to the end', function () {
        press(item);
        assert.equal(is_on(document.body), false);
        assert.equal(page.cursor, 'grab');
        pointermove(130, 90);
        assert.equal(is_on(document.body), false);
        pointerup(130, 90);
        assert.equal(is_on(document.body), true);
        assert.equal(page.cursor, '');
    });

    it('should leave the pressed element on until the pointer moves', function () {
        press(button);
        assert.equal(is_on(button), true);
        assert.equal(is_on(item), false);
        pointermove(100, 50);
        assert.equal(is_on(button), true, 'a move on the spot');
        pointermove(100, 51);
        assert.equal(is_on(button), false);
        pointerup(100, 51);
        assert.equal(is_on(button), true);
        assert.equal(button.getAttribute('style') || '', '');
    });

    it('should put back what the pressed element had', function () {
        button.style.pointerEvents = 'all';
        press(button);
        assert.equal(button.style.pointerEvents, 'all');
        pointerup(100, 50);
        assert.equal(button.style.pointerEvents, 'all');
    });

    it('should switch off an element with an iframe inside at once', function () {
        item.appendChild(document.createElement('iframe'));
        press(item);
        assert.equal(is_on(item), false);
        pointerup(100, 50);
        assert.equal(is_on(item), true);
    });

    it('should keep the cursor of the pressed element when a threshold is crossed over another', function () {
        press(item, 1, {threshold: 10});
        assert.equal(page.cursor, '');
        document.body.dispatchEvent(new window.PointerEvent('pointermove', {clientX: 120, clientY: 50, pointerId: 1, bubbles: true}));
        assert.equal(page.cursor, 'grab');
        assert.equal(is_on(item), false);
        pointerup(120, 50);
    });

    it('should keep the cursor that the item got in begin', function () {
        press(item, 1, {
            begin: function () {
                item.style.cursor = 'grabbing';
            },
        });
        assert.equal(page.cursor, 'grabbing');
        pointerup(100, 50);
    });

    it('should put back the cursor of the page', function () {
        page.cursor = 'crosshair';
        press(item);
        assert.equal(page.cursor, 'grab');
        pointerup(100, 50);
        assert.equal(page.cursor, 'crosshair');
    });

    it('should leave nothing behind after two drags at once', function () {
        const other = item.cloneNode();
        document.body.appendChild(other);
        other.style.cursor = 'move';
        press(item, 1);
        press(other, 2);
        pointermove(130, 90, 1);
        pointermove(130, 90, 2);
        pointerup(130, 90, 1);
        pointermove(140, 90, 2);
        assert.equal(is_on(document.body), false, 'the second drag goes on');
        pointerup(140, 90, 2);
        assert.equal(is_on(document.body), true);
        assert.equal(page.cursor, '');
        other.remove();
    });

    it('should keep the page off when the second of two drags ends first', function () {
        press(item, 1);
        press(button, 2);
        pointerup(100, 50, 2);
        assert.equal(is_on(document.body), false);
        assert.equal(page.cursor, 'grab');
        pointerup(100, 50, 1);
        assert.equal(is_on(document.body), true);
        assert.equal(page.cursor, '');
    });

    it('should switch the page off in the next drag too', function () {
        const mixins = [dd.no_pointer_events()];
        press(item, 1, {mixins});
        pointerup(100, 50);
        press(button, 1, {mixins});
        assert.equal(is_on(item), false);
        assert.equal(is_on(button), true);
        pointerup(100, 50);
        assert.equal(is_on(item), true);
    });
});
