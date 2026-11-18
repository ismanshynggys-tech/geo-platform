// Sentence 3: the young zhyrau watches the riders come home; years later, grey-bearded, he sings it to the young.
import { rng, svg, person, rider, dombra, fill, blob, line } from "../kit.mjs";
import { khan } from "../lib/figures.mjs";
export default function () {
  let R = rng(371);
  // returning riders, small on the far approach (the film brings them closer)
  let r = "";
  const bat = [{ robe: "#6e2a2e", hatColor: "#3a2f2a" }, { robe: "#34507a", hatColor: "#a8443a" }, { robe: "#4f6e4a", hatColor: "#7d2e2a" }, { robe: "#7a5a3e", hatColor: "#3a2f2a" }, { robe: "#a8443a", hatColor: "#2f4f6f" }];
  bat.forEach((b, i) => (r += rider(980 + i * 150 + (i % 2) * 40, 900 + (i % 2) * 22, 0.7, R, { ...b, hat: "borik", lance: i % 2 === 0, horseColor: ["#8a5a3c", "#5d4636", "#b07a4f", "#6b4a32", "#8a5a3c"][i], dir: -1 })));
  const riders = svg(2400, 1350, r, 373);
  // the young zhyrau seen from behind, dombra slung across his back
  R = rng(375);
  let z = person(1980, 1560, 3.4, R, { robe: "#5a4636", hat: "kalpak", back: true, sash: "#a8443a" });
  z = `<g>${dombra(2040, 1080, 820, 28, R)}</g>` + z;
  const young = svg(2400, 1350, z, 377);
  // years later: young listeners seated around the old zhyrau (on the riverside plate)
  R = rng(379);
  const youth = (o) => khan(R, { beard: false, plume: false, browColor: "#2a1e18", ...o });
  let y = "";
  const seat = (x, yy, sc, flip, o) => `<g transform="translate(${x},${yy}) scale(${flip ? -sc : sc},${sc}) translate(-1140,-1345)">${youth(o)}</g>`;
  y += seat(760, 1190, 0.36, true, { robe: "#3f5f8c", hat: "#a8443a", hatKind: "takiya", moustache: false });
  y += seat(560, 1260, 0.42, true, { robe: "#a8443a", hat: "#3a2f2a", hatKind: "borik", moustache: true });
  y += seat(1640, 1190, 0.36, false, { robe: "#4f6e4a", hat: "#7d2e2a", hatKind: "takiya", moustache: false });
  y += seat(1860, 1270, 0.42, false, { robe: "#7a5a3e", hat: "#2f4f6f", hatKind: "borik", moustache: true });
  const youths = svg(2400, 1350, y, 381);
  return [
    { file: "s3_riders", w: 2400, h: 1350, svg: riders },
    { file: "s3_young", w: 2400, h: 1350, svg: young },
    { file: "s3_youths", w: 2400, h: 1350, svg: youths },
  ];
}
