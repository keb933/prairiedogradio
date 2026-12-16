{
  const $ = id => document.getElementById(id);

  // Maine songs in the "How we do it" section. Clicking a picture plays that song.
  const songs = [
    { img: "firstlight", youtube: "O5fSo5rc9Ik", title: "First Light on This Land", text: "Four mornings on the Maine coast, centuries apart, and the same sun coming up." },
    { img: "ships", youtube: "E6BgUKaU_cE", title: "City of Ships", text: "Bath has fewer than 9,000 people and has launched roughly 5,000 ships." },
    { img: "wild", youtube: "nfKBQokaqwU", title: "Forever Wild", text: "Percival Baxter bought Katahdin so he could give it to the people of Maine." },
    { img: "burned", youtube: "IQznUPGZRQs", title: "The Island Burned", text: "In 1947, fire cut off Bar Harbor, and the fishing boats came for the people." }
  ];
  const playSong = window.PDR_SERIES(songs, "MtrMDky9AOk");
  songs.forEach((s, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "song";
    b.dataset.id = s.youtube;
    b.setAttribute("aria-label", "Play " + s.title);
    b.innerHTML = `<span class="thumb"><img src="img/${s.img}.jpg" alt="" loading="lazy" width="1672" height="942"><span class="badge"><span>▶</span></span></span><b>${s.title}</b><span class="line">${s.text}</span>`;
    b.onclick = () => playSong(i);
    $("songs").append(b);
  });
  let now = null;
  document.addEventListener("pdr:now", e => {
    now = e.detail;
    document.querySelectorAll(".song").forEach(b => b.classList.toggle("playing", !!now && b.dataset.id === now.id));
  });

  $("playMaine").onclick = () => document.querySelector('.card[data-id="MtrMDky9AOk"]').click();

  // Closing the video pauses the music, because YouTube's player must stay visible while it plays
  $("shut").onclick = () => {
    if ($("toggleBtn").textContent === "⏸") $("toggleBtn").click();
    $("stage").classList.remove("active");
  };
  $("toggleBtn").addEventListener("click", () => {
    if (now && $("toggleBtn").textContent === "▶") $("stage").classList.add("active");
  });
}
