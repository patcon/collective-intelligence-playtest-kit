# TODO

## Distribute the soundscape across phones

Today every phone plays the whole sound program (every layer, call, cue and the finale). Configuration's
**Sound dispersal** select lists the options, with all but the first disabled until they're built:

- **All phones**: every phone plays everything, as now.
- **No phones**: phones stay silent (say, when only `/present` plays sound in the room).
- **Distributed**: each phone plays only some of the soundscape, so different sounds come from
  different places in the room, building a rich soundscape that surrounds people.

Distributed means teasing the program apart into parts a phone can be given on its own. Some ways to try:

- Assign each phone a share of the layers (crickets here, rain there, frogs somewhere else), picked at
  random or by the room so every layer is covered somewhere.
- Scatter the one-shot calls (`CallScatter`) across phones: the room, or each phone at random, decides which
  phone voices each call, so calls move around the room rather than playing everywhere at once.
- Keep the cues and the finale's thunderclap on every phone, so the big moments still land together.

Open questions: whether the room hands out parts (it knows how many phones there are) or each phone picks
its own at random; how levels change when fewer phones play each part; and what Distributed means for the
deep note, which isn't split into parts yet.

## Haptics

Configuration's **Haptic** select lists **None** (today) and, disabled until they're built, two ways for phones to
vibrate as the room fills: **Strength increasing** (stronger pulses) and **Rate increasing** (more often).
Phones vibrate with `navigator.vibrate`, which iOS Safari doesn't support; strength would have to come from
the pulse pattern, since the API has no intensity.
