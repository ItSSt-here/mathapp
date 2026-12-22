// Drawing parts shared by the monsters.
// mood: happy | laugh | hurt | beaten

function faceSVG(eyeCount, mood) {
  const spots = {
    1: [[0, -145, 36]],
    2: [[-40, -145, 27], [40, -145, 27]],
    3: [[-50, -142, 21], [0, -162, 23], [50, -142, 21]],
  }[eyeCount];

  const eyes = spots.map(([x, y, r]) => {
    const k = r * 0.6;
    if (mood === "beaten") {
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#000" stroke-width="2"/>
        <path class="m-line" style="stroke-width:5" d="M${x - k * 0.8} ${y - k * 0.8}L${x + k * 0.8} ${y + k * 0.8}M${x + k * 0.8} ${y - k * 0.8}L${x - k * 0.8} ${y + k * 0.8}"/>`;
    }
    if (mood === "hurt") return `<path class="m-line" d="M${x - k} ${y - k}L${x + k} ${y}L${x - k} ${y + k}"/>`;
    if (mood === "laugh") return `<path class="m-line" d="M${x - k} ${y + 5}Q${x} ${y - r} ${x + k} ${y + 5}"/>`;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#000" stroke-width="2"/>
      <circle cx="${x + 4}" cy="${y + 3}" r="${r * 0.5}"/>
      <circle cx="${x + 9}" cy="${y - 4}" r="${r * 0.17}" fill="#fff"/>`;
  }).join("");

  const fangs = `<path fill="#fff" d="M-30 -100H-16L-23 -87ZM16 -100H30L23 -87Z"/>`;
  const mouth = {
    happy: `<path d="M-42 -100C-20 -62 20 -62 42 -100Z"/>${fangs}`,
    laugh: `<path d="M-48 -104C-34 -38 34 -38 48 -104Z"/><ellipse cx="0" cy="-65" rx="20" ry="9" fill="#e8607a"/>${fangs}`,
    hurt: `<ellipse cx="0" cy="-86" rx="17" ry="20"/>`,
    beaten: `<path class="m-line" d="M-34 -76Q-17 -98 0 -84T34 -78"/><path d="M8 -84v16a10 10 0 0 0 20 0v-13Z" fill="#e8607a" stroke="#8d2f45" stroke-width="2"/>`,
  }[mood];

  return { eyes, mouth };
}

const plaster = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">
  <rect x="-20" y="-8" width="40" height="16" rx="8" fill="#f6d3a6" stroke="#b98a54" stroke-width="2"/>
  <rect x="-7" y="-7" width="14" height="14" fill="#fff3df"/></g>`;
