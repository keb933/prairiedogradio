{
  const $ = id => document.getElementById(id);

  // Featured Maine songs: text is condensed from the Echoes from Maine playlist copy
  const songs = [
    { img: "firstlight", title: "First Light on This Land", text: $("songText").textContent },
    { img: "ships", title: "City of Ships", text: "Bath is a town of about eight thousand people that has built roughly five thousand ships. By the 1850s, twenty-two yards lined the bank of the Kennebec, and Bath was one of the busiest seaports in the country." },
    { img: "wild", title: "Forever Wild", text: "Percival Baxter wanted Katahdin to belong to the people of Maine. When the legislature wouldn't make it a park, he bought the land himself and gave it away, on one condition: that it stay forever wild." },
    { img: "burned", title: "The Island Burned in October", text: "October 1947. Fire cut the roads out of Bar Harbor, so the fishing boats came. They crossed through the smoke and took about four hundred people off the island by sea." }
  ];
  const buttons = songs.map((s, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = s.title;
    b.setAttribute("aria-pressed", i === 0);
    b.onclick = () => {
      $("songImg").src = `img/${s.img}.jpg`;
      $("songImg").alt = `Artwork for ${s.title}`;
      $("songTitle").textContent = s.title;
      $("songText").textContent = s.text;
      buttons.forEach(x => x.setAttribute("aria-pressed", x === b));
    };
    $("songs").append(b);
    return b;
  });

  $("playMaine").onclick = () => document.querySelector('.card[data-id="MtrMDky9AOk"]').click();

  // Closing the video pauses the music, because YouTube's player must stay visible while it plays
  $("shut").onclick = () => {
    if ($("toggleBtn").textContent === "⏸") $("toggleBtn").click();
    $("stage").classList.remove("active");
  };
  $("toggleBtn").addEventListener("click", () => {
    if (document.querySelector(".card.playing") && $("toggleBtn").textContent === "▶") $("stage").classList.add("active");
  });

  // The contact address is scrambled here and only put together when someone clicks, to keep it from spam crawlers
  const address = () => [116,118,106,53,122,114,118,118,105,108,116,118,129,112,111,121,71,108,114,104,115,105,114].map(n => String.fromCharCode(n - 7)).reverse().join("");
  const reveal = () => {
    const a = document.createElement("a");
    a.href = "mail" + "to:" + address();
    a.textContent = address();
    document.querySelector(".write").replaceChildren("Write to ", a);
  };
  $("showMail").onclick = reveal;
  $("tell").onclick = () => {
    reveal();
    location.href = "mail" + "to:" + address() + "?subject=" + encodeURIComponent("A story for Prairie Dog Radio");
  };
}
