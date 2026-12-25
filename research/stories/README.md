# Stories

Each story is one small use of dd, what a person wants to do with a drag, told
in a few lines: the use, its mixins, what is expected and why. They come before
the code. The mixins are made to fit them, and of those named here dd has only
`grid`, `no_pointer_events` and `prevent_default` so far. A new use gets a story
of its own, and its example.

Most pictures show one pull twice: ✗ without the mixin, or with the list in
another order, and ✓ as it is expected. The bar on top is the time.

Each story can be tried. Its example is one HTML file in `examples/`, with
nothing to build: it opens from the disk too. All of them run on
`examples/dd.js`, a small draft of dd with every mixin named here, and no part
of the package. GitHub shows only the source of an example. On
[the website](https://vbarbarosh.github.io/dd/docs/stories.html) "Try it" runs
it; "Sandbox" and "CodePen" open it there, its code beside it.

## The rule behind them

- The mixins run one after another, in the order of the list, and the caller's
  own handlers come last.
- Each gets the pointer's `x`, `y` as the one listed before it has left them.
  The place of the press, `x0`, `y0`, goes through the list too, and `dx`, `dy`
  is the way from it.
- One may say "not yet": all listed after it wait, the caller's handlers too.
  Those listed before it are at work from the press on, and are told when the
  drag begins.
- One may say "no": this press gives no drag any more.
- At the end each takes off what it has put on, the last one first, even if no
  drag had begun. The caller's `end` comes after them, if there was a `begin`.

`canceled` says in `end` that the drag was called off, not let go. A page that
sleeps has `pointer-events: none` on its `<html>`: nothing on it hears the
pointer.

## No mixin

| mixins | story |
|---|---|
| none | [Card goes with the pointer](card_goes_with_the_pointer.md) |
| none | [Pull over the boxes ticks them](pull_over_the_boxes_ticks_them.md) |
| none | [One drag is one step to undo](one_drag_is_one_step_to_undo.md) |
| none | [Drag ends when its card is gone](drag_ends_when_its_card_is_gone.md) |

## One mixin

| mixins | story |
|---|---|
| `[threshold]` | [Click with a slip stays a click](click_with_a_slip_stays_a_click.md) |
| `[translate]` | [Card stays under the pointer on a zoomed canvas](card_stays_under_the_pointer_on_a_zoomed_canvas.md) |
| `[translate]` | [Selection frame keeps its rows while the table scrolls](selection_frame_keeps_its_rows_while_the_table_scrolls.md) |
| `[translate]` | [Card stays in hand when the zoom changes](card_stays_in_hand_when_the_zoom_changes.md) |
| `[grid]` | [Card goes in steps](card_goes_in_steps.md) |
| `[no_pointer_events]` | [Page sleeps while a card is pulled over it](page_sleeps_while_a_card_is_pulled_over_it.md) |
| `[no_pointer_events]` | [Card finds the column under it at the release](card_finds_the_column_under_it_at_the_release.md) |
| `[prevent_default]` | [Photo goes along and not its ghost](photo_goes_along_and_not_its_ghost.md) |
| `[esc]` | [Escape puts the card back](escape_puts_the_card_back.md) |
| `[mouse_left]` | [Right press opens the menu and moves nothing](right_press_opens_the_menu_and_moves_nothing.md) |
| `[threshold_ms]` | [Row is taken after a long press](row_is_taken_after_a_long_press.md) |
| `[cursor]` | [Cursor says what goes on all the way](cursor_says_what_goes_on_all_the_way.md) |
| `[cursor_by]` | [Cursor shows which way the hand goes](cursor_shows_which_way_the_hand_goes.md) |
| `[only_x]` | [Knob keeps to its line](knob_keeps_to_its_line.md) |
| `[only_y]` | [Row keeps to its column](row_keeps_to_its_column.md) |
| `[translate]` | [Slider counts from 0 to 1](slider_counts_from_0_to_1.md) |
| `[translate]` | [Handle turns the picture](handle_turns_the_picture.md) |
| `[turn]` | [Knob goes round more than once](knob_goes_round_more_than_once.md) |

## Two, and their order

| mixins | story |
|---|---|
| `[threshold, translate]` | [Slip of the hand is the same at every zoom](slip_of_the_hand_is_the_same_at_every_zoom.md) |
| `[translate, threshold]` | [Drag begins a whole pixel of the picture away](drag_begins_a_whole_pixel_of_the_picture_away.md) |
| `[translate, grid]` | [Track goes by half seconds at any zoom](track_goes_by_half_seconds_at_any_zoom.md) |
| `[translate, grid]` | [Handle turns by 15 degrees](handle_turns_by_15_degrees.md) |
| `[grid, translate]` | [Card goes by the squares on the screen](card_goes_by_the_squares_on_the_screen.md) |
| `[translate, clamp_x]` | [Knob stops at the ends](knob_stops_at_the_ends.md) |
| `[only_x, threshold]` | [Swipe to the side takes the letter](swipe_to_the_side_takes_the_letter.md) |
| `[threshold, grid]` | [Tile takes no step by a slip](tile_takes_no_step_by_a_slip.md) |
| `[grid, threshold]` | [Nothing begins until the card has a new place](nothing_begins_until_the_card_has_a_new_place.md) |
| `[threshold, no_pointer_events]` | [Button in a card takes its click](button_in_a_card_takes_its_click.md) |
| `[threshold, no_pointer_events]` | [Pulled tile does not turn](pulled_tile_does_not_turn.md) |
| `[threshold, no_pointer_events]` | [Two fingers move two cards](two_fingers_move_two_cards.md) |
| `[no_pointer_events, threshold]` | [Thin line beside a map is not lost](thin_line_beside_a_map_is_not_lost.md) |
| `[prevent_default, threshold]` | [Photo waits for the threshold without its ghost](photo_waits_for_the_threshold_without_its_ghost.md) |
| `[prevent_default, threshold]` | [Field in a card takes the caret](field_in_a_card_takes_the_caret.md) |
| `[esc, threshold]` | [Escape calls a waiting drag off](escape_calls_a_waiting_drag_off.md) |
| `[cursor, threshold]` | [Hand closes at the press](hand_closes_at_the_press.md) |
| `[threshold]`, `svg_points` from `begin` on | [Places to drop are drawn once the drag is on](places_to_drop_are_drawn_once_the_drag_is_on.md) |
| `[no_pointer_events, cursor]` | [Page is as it was after the drag](page_is_as_it_was_after_the_drag.md) |
| `[autoscroll, translate]` | [List goes on while a row is held past its edge](list_goes_on_while_a_row_is_held_past_its_edge.md) |

The order of two matters when one says "not yet" to the other, or changes what
the other works with: the point, the cursor of the page. Any other two may stand
either way.

## Three and more

| mixins | story |
|---|---|
| `threshold`, `translate`, `grid` | [Same pull in all six orders](same_pull_in_all_six_orders.md) |
| `[translate, grid, clamp_x]` | [Slider goes by fives from 0 to 100](slider_goes_by_fives_from_0_to_100.md) |
| `[translate, grid, on_the_board]` | [Own mixin keeps the line on its board](own_mixin_keeps_the_line_on_its_board.md) |
| nine in one list | [List reads from the press to the drag](list_reads_from_the_press_to_the_drag.md) |

## Needs a decision

Where the rule has an answer, it comes first.

- What does a grid round? Say that
  [Pia's track](track_goes_by_half_seconds_at_any_zoom.md) stands at 0.3 s.
  - The place of the pointer, as now: the track goes to 0.8, and the first step
    comes after anything up to a whole one, depending on where she took it.
  - The way from the press: it goes to 0.8 too, and the first step comes
    halfway.
  - The place of the track: it goes to 0.5, onto the line.
- `[dd.threshold(10), dd.prevent_default()]`: the browser starts its own drag
  before `prevent_default` gets a turn. Is this order simply wrong, or do some
  mixins work from the press on, wherever they stand? The same for `dd.esc()`
  and `dd.mouse_left()` listed after a threshold.
- What stays awake on a page that sleeps? Nothing: with
  `[dd.no_pointer_events(), dd.threshold(10)]` no button in the card gets its
  click, and with `[dd.no_pointer_events(), dd.translate(table)]` the wheel
  scrolls no table. Or the pressed card until the drag begins, and the table all
  the way?
- `[dd.threshold(5), dd.threshold_ms(300)]`: do the 300 ms run from the moment
  when the pointer is 5 px away, or from the press?
- What do the bounds of `dd.clamp_x(0, 200)` hold: the place of the pointer, as
  the rule has it, or that of the knob? Taken 5 px beside its middle,
  [Rita's knob](knob_stops_at_the_ends.md) stops 5 px before the end or after
  it.
- Which way does the hand go, for
  [Lars' cursor](cursor_shows_which_way_the_hand_goes.md): that of the last few
  px, as he wants it, or that from the press, as `dx` has it? And how many px
  back turn it?
- A press that never became a drag, a click or a right press: does its promise
  say `canceled`, or something of its own?
