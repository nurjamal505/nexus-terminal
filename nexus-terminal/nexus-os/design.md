# Design
**Concept:** a calm sci-fi control deck. Navy glass, cyan for focus, violet for your input, green for success. The terminal is the one brightly edged panel.

**Architecture:** app.js owns the DOM; commands.js returns plain `{text, cls}` lines, so it is testable in Node.

**File system:** a tree of `dir` nodes (a `Map` of children) and `file` nodes (a string). Terminal and explorer share one instance. Files reset on reload; history and discoveries persist.

**Parser:** a character-by-character state machine tracking the open quote. Backslash escapes quotes, spaces and backslashes outside single quotes.

**Security:** textContent only, own-property command lookup, clipped output, limits on input, lines and created items.

**UI:** sidebar links jump to sections; panels stack on narrow screens; reduced motion is respected.
