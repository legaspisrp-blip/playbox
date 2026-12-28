# Playbox
Ten games as a plain static site: open `index.html` from any web host. No build step.

- `js/content.js`: words, clues, picture puzzles, trivia. Add lines here to add content, then run `tools/build-assets.js` if you used new pictures.
- `js/gen.js`: puzzle generators. Check them with `node tools/test-gen.js`.
- `js/config.js`: the Supabase project URL and publishable key used for online group rooms (Realtime broadcast only, no tables). Without them, rooms only connect tabs of the same browser.

Pictures: Fluent Emoji by Microsoft, MIT licence. Guess dictionary: an-array-of-english-words, MIT licence. supabase-js 2.45.4 is bundled in `js/vendor`, MIT licence.
