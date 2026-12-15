/*
  PRAIRIE DOG RADIO — MUSIC LIBRARY
  =================================
  This is the only file you need to edit to add music.

  To add a video:
    1. Copy one of the { ... } lines inside a category's "items" list.
    2. Change the title and paste the YouTube link (any form works:
       https://youtu.be/XXXX, https://www.youtube.com/watch?v=XXXX, or just XXXX).
    3. Optional: add  note: "a short line about it"  for a subtitle on the card.

  To add a category:
    Copy a whole { name: ..., items: [ ... ] } block and give it a new name.
    Category buttons appear at the top of the page automatically once
    there is more than one category.

  Keep the commas between items, and save. GitHub Pages republishes in about a minute.
*/

window.PDR_LIBRARY = [
  {
    name: "Collections",
    blurb: "Full-length story collections, start to finish.",
    items: [
      { title: "Echoes from Maine Collection",       youtube: "https://youtu.be/MtrMDky9AOk", note: "A poem and seven songs about one state" },
      { title: "The Archer and the Fan Collection",  youtube: "https://youtu.be/koGTtsXt5q0", note: "Japanese-inspired instrumentals, after The Tale of the Heike" },
      { title: "First Flight",                       youtube: "https://youtu.be/6HuEGjBTW58", note: "Japanese-inspired instrumentals" },
      { title: "Christmas Unscheduled Collection",   youtube: "https://youtu.be/9yuF_Lt4l4c", note: "Songs for the season" },
      { title: "Mid-Night Standoff Collection",      youtube: "https://youtu.be/qOAONAx_7uE" }
    ]
  }
];