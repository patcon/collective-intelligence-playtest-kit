# Collective Intelligence Playtest Kit

A kit of small, realtime web apps for playtesting facilitated group activities (matchmaking people into groups, prompting small-group conversation, and so on), and the shared pieces they're built from.

## Conversation cards

**Card**:
One conversation prompt from a deck: an ID, the prompt text, and a card type.
_Avoid_: statement (in Polis that's something people vote on), question, prompt

**Deck**:
The full set of cards an app draws from. Currently one deck: The And, Self edition.
_Avoid_: set, collection, edition

**Card type**:
The single category a card belongs to, named after the icon printed on it (`gem`, `heart`, …).
_Avoid_: tag, icon, theme, category; and don't confuse with a matchmaking cue type

**Glyph**:
The line drawing that represents a card type. Each card type has exactly one chosen glyph, though alternate drawings may be archived.
_Avoid_: icon (the type is named after the printed icon, but the drawing is the glyph), badge

**Pool**:
The cards eligible for a draw after filtering by card type, chosen IDs and excluded IDs. Its size is reported whether or not the draw is limited.
_Avoid_: matches, candidates, subset

**Draw**:
Picking cards at random from the pool, with no repeats within one draw.
_Avoid_: deal, shuffle, pick

**Seen cards**:
Cards a client has already shown, which it excludes from later draws so they don't repeat.
_Avoid_: used, discarded, history

**Printed look**:
Showing a card as it appears on the physical card: paper, a double-line frame and the glyph in a badge at the top.
_Avoid_: card skin, theme

## Rooms and screens

**Activity**:
What a room is doing, such as the tap counter. Its name is what the room's presentation shows for wayfinding.
_Avoid_: game, exercise, session

**Presentation**:
The room's shared screen, at `/present`, for a projector or a TV that everyone in the room can see. It joins the room read-only.
_Avoid_: present (that's only the route), big screen, projector view

**Presentation mode**:
What the presentation shows, set by the host: `text-wayfinding` (the activity's name), `participant-readonly` (a participant's screen), or the activity's own custom view (in the tap counter, `particles`).
_Avoid_: present mode, display mode

**Demo layout**:
How a `/demo` page on desktop shows the devices beside the info and tools: `carousel` (one device at a time, the switch cycling through the phones and then the presentation's projection screen) `pull-down` (the phones take turns, and the projection screen is lowered in behind them on demand), or `all-devices` (all at once, as in a room: the screen at the front, the emcee's phone by it, a participant's nearer, in the audience, and a button to swap the phones' places). Set by `DemoShell`'s `layout`, or `?layout=` in the page's address.
_Avoid_: presentation layout (presentation mode is something else), demo mode

**Read-only**:
Connected to a room only to look: not counted, and can't act (the room's `viewer` role). The UI calls this "lurking"; code says `readOnly`.
_Avoid_: lurking (in code), observing, spectating
