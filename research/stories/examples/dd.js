// A draft of dd for the examples of its stories, by the rule that they share:
// one list, run from its head, the caller's own handlers last. Small enough to
// be read, and no more than the stories ask for. Not for a page of yours: that
// is the package, @vbarbarosh/dd
//
// https://github.com/vbarbarosh/dd/tree/master/research/stories
(function () {
    window.dd = dd;

    // What a mixin may have:
    //
    // - translate: changes [ctx.x], [ctx.y] for all after it. The place of the
    //   press goes through it first
    // - begin: its turn has come, at the press or when those before it let it.
    //   [false] is "not yet": nobody after it gets a turn, and it is asked again
    //   at the next move. [ctx.cancel()] is "no"
    // - begin_drag: nobody says "not yet" any more, the caller's [begin] is next
    // - update: the pointer moved, or what is under it did
    // - end: takes off what it has put on. Comes in any case, the last one first
    function dd(options) {
        const out = {event: options.event, press: options.event, canceled: false, mixin, update, cancel, promise};

        // What the caller's handlers answer means nothing here
        const own = {
            begin: function () {
                handler_call(options, 'begin');
            },
            update: function () {
                handler_call(options, 'update');
            },
        };
        const list = (options.mixins || []).concat(own);
        const resolves = [];

        // The place of the pointer as each of the list has it
        const places = [];
        let point = {x: options.event.clientX, y: options.event.clientY};

        // How many were asked to begin, and how many have
        let asked = 0;
        let begun = 0;
        let is_running = false;
        let is_over = false;

        const off = pointer_follow(options.event, {move, release, cancel});
        for (const item of list) {
            places.push(make_place(item));
        }
        step(begin_and_update);
        return out;

        function move(event) {
            out.event = event;
            point = {x: event.clientX, y: event.clientY};
            step(begin_and_update);
        }

        function release(event) {
            out.event = event;
            end();
        }

        // Of a change that dd does not hear, the page tells it
        function update() {
            if (!is_over && !is_running) {
                step(begin_and_update);
            }
        }

        // Never in the middle of a step: the others have their turn first
        function cancel() {
            out.canceled = true;
            if (!is_running && !is_over) {
                end();
            }
        }

        function promise() {
            return new Promise(function (resolve) {
                if (is_over) {
                    resolve(out);
                    return;
                }
                resolves.push(resolve);
            });
        }

        // One that comes in the middle takes the last place and begins at once
        function mixin(v) {
            const i = list.length - 1;
            list.splice(i, 0, v);
            places.splice(i, 0, make_place(v));
            asked += 1;
            begun += 1;
            handler_call_at(i, 'begin');
            handler_call_at(i, 'begin_drag');
        }

        function begin_and_update() {
            for (const place of places) {
                place.measure();
            }
            while ((begun < list.length) && !out.canceled) {
                if (begun === list.length - 1) {
                    for (let i = 0; i < begun; ++i) {
                        handler_call_at(i, 'begin_drag');
                    }
                }
                const i = begun;
                asked = Math.max(asked, i + 1);

                // One that throws has begun: its [end] is waited for
                begun = i + 1;
                if (handler_call_at(i, 'begin') === false) {
                    begun = i;
                    break;
                }
            }
            for (let i = 0; (i < begun) && !out.canceled; ++i) {
                handler_call_at(i, 'update');
            }
        }

        // One that throws does not keep the others from tidying up
        function end() {
            const errors = [];
            const is_drag = (begun === list.length);
            is_over = true;
            off();
            for (let i = Math.min(asked, list.length - 1) - 1; i >= 0; --i) {
                attempt(() => handler_call_at(i, 'end'));
            }
            if (is_drag) {
                show_place(list.length - 1);
                attempt(() => handler_call(options, 'end'));
            }
            for (const resolve of resolves) {
                resolve(out);
            }
            if (errors.length) {
                throw errors[0];
            }

            function attempt(fn) {
                try {
                    fn();
                }
                catch (error) {
                    errors.push(error);
                }
            }
        }

        function step(fn) {
            is_running = true;
            try {
                fn();
            }
            finally {
                is_running = false;
                if (out.canceled && !is_over) {
                    end();
                }
            }
        }

        // The press goes through the list like every other point, once: [x0] and
        // [y0] stay what they were, whatever scrolls or zooms later
        function make_place(v) {
            const before = place_before();
            const {x, y} = point_translate(v, before ? {x: before.x0, y: before.y0} : point);
            const out = {x, y, x0: x, y0: y, measure};
            return out;

            function measure() {
                Object.assign(out, point_translate(v, place_before() || point));
            }

            // Asked each time: a mixin may have come in between
            function place_before() {
                return places[list.indexOf(v) - 1];
            }
        }

        function point_translate(v, {x, y}) {
            if (!v.translate) {
                return {x, y};
            }
            const seen = Object.assign(Object.create(out), {x, y});
            v.translate(seen);
            return {x: seen.x, y: seen.y};
        }

        function show_place(i) {
            const {x, y, x0, y0} = places[i];
            Object.assign(out, {x, y, x0, y0, dx: x - x0, dy: y - y0});
        }

        function handler_call_at(i, name) {
            show_place(i);
            return handler_call(list[i], name);
        }

        function handler_call(handlers, name) {
            let answer = null;
            if (handlers[name]) {
                answer = handlers[name](out);
            }
            return answer;
        }
    }

    // Those after it wait until the pointer is [n] away from the press
    dd.threshold = function (n) {
        return {
            begin: function ({dx, dy}) {
                return Math.hypot(dx, dy) >= n;
            },
        };
    };

    // Those after it wait for [ms]. A finger that moves sooner wants to scroll
    dd.threshold_ms = function (ms) {
        let timer = null;
        let is_ready = false;
        return {
            begin: function (ctx) {
                if (timer === null) {
                    timer = setTimeout(function () {
                        is_ready = true;
                        ctx.update();
                    }, ms);

                    // Heard from the press on, or the browser scrolls all the same
                    document.addEventListener('touchmove', stay, {passive: false});
                    document.addEventListener('contextmenu', stay);
                }
                if (!is_ready && (Math.hypot(ctx.dx, ctx.dy) > 8)) {
                    ctx.cancel();
                }
                return is_ready;
            },
            end: function () {
                clearTimeout(timer);
                document.removeEventListener('touchmove', stay);
                document.removeEventListener('contextmenu', stay);
            },
        };

        function stay(event) {
            if (is_ready || (event.type === 'contextmenu')) {
                event.preventDefault();
            }
        }
    };

    // Into the coordinates in which the children of [el] stand: its place, its
    // scroll and its zoom taken out. Or by a function, a point in and a point out
    dd.translate = function (el) {
        const fn = (typeof el === 'function') ? el : from_window;
        return {
            translate: function (ctx) {
                Object.assign(ctx, fn({x: ctx.x, y: ctx.y}));
            },
        };

        function from_window({x, y}) {
            const {left, top, width, height} = el.getBoundingClientRect();
            return {
                x: (x - left)*el.offsetWidth/width - el.clientLeft + el.scrollLeft,
                y: (y - top)*el.offsetHeight/height - el.clientTop + el.scrollTop,
            };
        }
    };

    dd.grid = function (n) {
        return dd.translate(v => ({x: Math.round(v.x/n)*n, y: Math.round(v.y/n)*n}));
    };

    dd.clamp_x = function (min, max) {
        return dd.translate(v => ({x: clamp(min, max, v.x), y: v.y}));
    };

    dd.clamp_y = function (min, max) {
        return dd.translate(v => ({x: v.x, y: clamp(min, max, v.y)}));
    };

    // Along one axis, the other one stays where it was at the press
    dd.only_x = function () {
        let y0 = null;
        return {
            translate: function (ctx) {
                y0 = (y0 === null) ? ctx.y : y0;
                ctx.y = y0;
            },
        };
    };

    dd.only_y = function () {
        let x0 = null;
        return {
            translate: function (ctx) {
                x0 = (x0 === null) ? ctx.x : x0;
                ctx.x = x0;
            },
        };
    };

    // The angle of the pointer around the middle of [el], in degrees, counted on
    // past a whole turn: only one who was there all the way knows how many
    dd.turn = function (el) {
        let last = null;
        let sum = 0;
        return {
            translate: function (ctx) {
                const {left, top, width, height} = el.getBoundingClientRect();
                const angle = 180*Math.atan2(ctx.y - top - height/2, ctx.x - left - width/2)/Math.PI;
                const way = (last === null) ? angle : angle - last;
                sum += (last === null) ? way : way - 360*Math.round(way/360);
                last = angle;
                Object.assign(ctx, {x: sum, y: 0});
            },
        };
    };

    dd.mouse_left = function () {
        return {
            begin: function (ctx) {
                if (ctx.event.button > 0) {
                    ctx.cancel();
                }
            },
        };
    };

    // This Escape is for the drag: a dialog around it stays open, and the release
    // after it is no click
    dd.esc = function () {
        let drag = null;
        return {
            begin: function (ctx) {
                drag = ctx;
                document.addEventListener('keydown', keydown, true);
            },
            end: function () {
                document.removeEventListener('keydown', keydown, true);
            },
        };

        function keydown(event) {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                click_prevent_next(true);
                drag.cancel();
            }
        }
    };

    // The browser starts a drag of its own, of a photo or a link, and selects
    // text. The caret of a field is no such drag, and a press with no pull is a
    // click still
    dd.prevent_default = function () {
        let is_drag = false;
        let is_pulled = false;
        return {
            begin: function () {
                document.addEventListener('dragstart', prevent, true);
                document.addEventListener('selectstart', prevent, true);
            },
            begin_drag: function () {
                is_drag = true;
            },
            update: function ({event, press}) {
                const is_away = (event.clientX !== press.clientX) || (event.clientY !== press.clientY);
                if (is_drag && !is_pulled && is_away) {
                    is_pulled = true;
                    click_prevent_next(false);
                }
            },
            end: function () {
                document.removeEventListener('dragstart', prevent, true);
                document.removeEventListener('selectstart', prevent, true);
            },
        };

        function prevent(event) {
            const el = event.target.closest ? event.target : event.target.parentNode;
            if (!el.closest('input, textarea, [contenteditable]')) {
                event.preventDefault();
            }
        }
    };

    // Two drags share one page: it wakes up when the last of them is over
    let sleepers = 0;

    dd.no_pointer_events = function () {
        const page = document.documentElement.style;
        return {
            begin: function (ctx) {
                sleepers += 1;
                if (sleepers === 1) {
                    page.cursor = getComputedStyle(ctx.press.target).cursor;
                    page.pointerEvents = 'none';
                }
            },
            end: function () {
                sleepers -= 1;
                if (sleepers === 0) {
                    page.cursor = '';
                    page.pointerEvents = '';
                }
            },
        };
    };

    dd.cursor = function (name) {
        return dd.cursor_by(() => name);
    };

    // [fn] is asked at every move. In [way_x] and [way_y] it finds which way the
    // hand goes: -1 to the left or up, 1 to the right or down. A hand trembles:
    // only 3 px back are a way back
    dd.cursor_by = function (fn) {
        const style = document.createElement('style');
        const axis_x = {way: 0, value: null};
        const axis_y = {way: 0, value: null};
        return {
            begin: function (ctx) {
                axis_x.value = ctx.event.clientX;
                axis_y.value = ctx.event.clientY;
                document.head.append(style);
                show(ctx);
            },
            update: show,
            end: function () {
                style.remove();
            },
        };

        function show(ctx) {
            axis_follow(axis_x, ctx.event.clientX);
            axis_follow(axis_y, ctx.event.clientY);
            ctx.way_x = axis_x.way;
            ctx.way_y = axis_y.way;
            style.textContent = `* { cursor: ${fn(ctx)} !important; }`;
        }

        function axis_follow(axis, value) {
            const way = value - axis.value;
            if ((way*axis.way > 0) || (Math.abs(way) >= 3)) {
                axis.way = Math.sign(way);
                axis.value = value;
            }
        }
    };

    // While the pointer is past an edge of [el], it scrolls, faster the further
    // out: 12 px a second for each px, however many frames the screen has
    dd.autoscroll = function (el) {
        let drag = null;
        let frame = null;
        let last = null;

        // Less than a px waits for the next frame
        let rest_x = 0;
        let rest_y = 0;
        return {
            begin: function (ctx) {
                drag = ctx;
                last = performance.now();
                frame = requestAnimationFrame(scroll);

                // Safari scrolls by itself under a pressed pointer, 40 px at a
                // time, unless it does not get the press
                if (ctx.event === ctx.press) {
                    ctx.press.preventDefault();
                }
            },
            end: function () {
                cancelAnimationFrame(frame);
            },
        };

        function scroll(now) {
            const {left, top, right, bottom} = el.getBoundingClientRect();
            const {clientX, clientY} = drag.event;

            // With another tab in front there are no frames: no jump after that
            const seconds = clamp(0, 0.1, (now - last)/1000);
            rest_x += 12*seconds*(clientX - clamp(left, right, clientX));
            rest_y += 12*seconds*(clientY - clamp(top, bottom, clientY));
            const px_x = Math.trunc(rest_x);
            const px_y = Math.trunc(rest_y);
            rest_x -= px_x;
            rest_y -= px_y;
            last = now;
            frame = requestAnimationFrame(scroll);
            if ((px_x !== 0) || (px_y !== 0)) {
                el.scrollBy({left: px_x, top: px_y, behavior: 'instant'});
                drag.update();
            }
        }
    };

    // Points of the window, drawn over the page
    dd.svg_points = function (points) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.style.cssText = 'position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none;';
        for (const {x, y} of points) {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', x);
            circle.setAttribute('cy', y);
            circle.setAttribute('r', 5);
            circle.setAttribute('fill', '#2563eb');
            svg.append(circle);
        }
        return {
            begin: function () {
                document.body.append(svg);
            },
            end: function () {
                svg.remove();
            },
        };
    };

    function clamp(min, max, value) {
        return Math.max(min, Math.min(max, value));
    }

    // The pointer of one press, until its release, and what scrolls under it
    function pointer_follow(press, {move, release, cancel}) {
        let last = press;
        document.addEventListener('pointermove', pointermove, true);
        document.addEventListener('pointerup', pointerup, true);
        document.addEventListener('pointercancel', pointercancel, true);
        document.addEventListener('scroll', scroll, true);
        window.addEventListener('blur', cancel);
        return function () {
            document.removeEventListener('pointermove', pointermove, true);
            document.removeEventListener('pointerup', pointerup, true);
            document.removeEventListener('pointercancel', pointercancel, true);
            document.removeEventListener('scroll', scroll, true);
            window.removeEventListener('blur', cancel);
        };

        function pointermove(event) {
            if (event.pointerId !== press.pointerId) {
                return;
            }
            last = event;

            // Let go where the page did not hear it, over an iframe or a menu
            if ((press.buttons > 0) && (event.buttons === 0)) {
                cancel();
                return;
            }
            move(event);
        }

        function pointerup(event) {
            if (event.pointerId === press.pointerId) {
                release(event);
            }
        }

        function pointercancel(event) {
            if (event.pointerId === press.pointerId) {
                cancel();
            }
        }

        function scroll() {
            move(last);
        }
    }

    // The release of a pulled link is a click on it. Nobody hears it at all when
    // [is_whole], or it opens nothing. Dropped at the next press
    function click_prevent_next(is_whole) {
        document.addEventListener('click', click, true);
        document.addEventListener('pointerdown', off, true);

        function click(event) {
            event.preventDefault();
            if (is_whole) {
                event.stopPropagation();
            }
            off();
        }

        function off() {
            document.removeEventListener('click', click, true);
            document.removeEventListener('pointerdown', off, true);
        }
    }
})();
