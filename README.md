# Prairie Dog Radio — prairiedogradio.com

Songs That Tell a Story. A simple music library page that plays the long-form
Prairie Dog Radio collections from YouTube.

## Adding music

Edit **`library.js`** (on GitHub: open the file, click the pencil, edit, *Commit changes*).
Each video is one line:

```js
{ title: "Echoes from Maine Collection", youtube: "https://youtu.be/MtrMDky9AOk" },
```

Add `note: "..."` for a subtitle. Copy a whole `{ name: ..., items: [...] }` block to make a
new category; category buttons appear automatically once there are two or more.
The site updates about a minute after you commit.

## Files

- `index.html`, `style.css`, `app.js` — the page and player
- `library.js` — the music list
- `img/` — logo, banner, icons
- `CNAME` — tells GitHub Pages to serve at prairiedogradio.com
