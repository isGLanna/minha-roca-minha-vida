import type { Facing, Intent } from "../../engine/scene/types.ts";
import type { Avatar } from "../../entities/model.ts";
import { avatarPalettes, hairStyle } from "./avatar.ts";

const paths = new Map<string, Path2D>();
const outline = "#503d2c";
function shape(
  c: CanvasRenderingContext2D,
  d: string,
  color: string,
  width = 1,
) {
  let path = paths.get(d);
  if (!path) {
    path = new Path2D(d);
    paths.set(d, path);
  }
  c.fillStyle = color;
  c.fill(path);
  if (width) {
    c.lineWidth = width;
    c.strokeStyle = outline;
    c.stroke(path);
  }
}
function oval(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

function leg(
  c: CanvasRenderingContext2D,
  x: number,
  swing: number,
  lift: number,
  back: boolean,
) {
  c.save();
  c.translate(x, -14);
  c.rotate(swing * 0.36);
  c.translate(0, -lift * 3.2);
  shape(c, "M-4-1Q0-3 4 0L3.4 11H-3.4Z", "#27476a");
  shape(c, "M-3 0L1 1L.5 9L-3 9Z", "#427db2", 0);
  shape(c, "M-4 8L4 8L4 11Q8 13 5 15H-3Q-5 14-4 8Z", "#754021");
  shape(c, "M-4 13Q1 14 5 13L5 15H-4Z", "#422718", 0.5);
  oval(c, back ? -1 : 2, 11.5, 2.4, 1, "#dc9146");
  c.restore();
}

function tool(c: CanvasRenderingContext2D, intent: Intent | null) {
  if (intent === "harvest") {
    shape(c, "M0-2L13-3L13 0L0 2Z", "#b37632");
    shape(c, "M10-3Q27-12 20-20Q36-9 14 1L10 1Z", "#a4c7d3");
    shape(c, "M12-2Q27-10 21-18Q32-10 13 0Z", "#fcffff", 0);
  } else if (intent === "till" || intent === "clear") {
    shape(c, "M-4-1L17-2L18 1L-4 2Z", "#da9449");
    shape(c, "M14-5L22-5Q30 0 22 5H14Z", "#7c9cab");
    shape(c, "M16-4H22L25 0L16-1Z", "#e4fbff", 0);
  }
}

function arm(
  c: CanvasRenderingContext2D,
  x: number,
  swing: number,
  reach: number,
  shirt: string,
  skin: string,
  intent: Intent | null = null,
) {
  c.save();
  c.translate(x, -26);
  c.rotate(0.53 * swing + reach * 1.15);
  shape(c, "M-2-2Q0-4 3-1L3 9Q0 11-2 8Z", skin);
  shape(c, "M-3-2Q0-6 3-2L4 3L-3 4Z", shirt);
  shape(c, "M-3 2L4 1L4 3L-3 4Z", "#fff1b6", 0.5);
  c.translate(0, 9);
  if (intent) {
    c.rotate(-1.02 + reach * 0.85);
    tool(c, intent);
  }
  oval(c, 0, 0, 3.6, 3.6, outline);
  oval(c, 0, -0.4, 2.9, 2.8, skin);
  oval(c, -1, -1.2, 1.3, 0.9, "#fff0ca70");
  c.restore();
}

function hat(c: CanvasRenderingContext2D, kind: string) {
  if (kind === "palha") {
    shape(
      c,
      "M-19-45Q-12-51 0-50Q16-50 19-45Q21-40 2-40Q-17-39-19-45Z",
      "#b47224",
      1.3,
    );
    shape(c, "M-18-45Q-2-54 18-45Q11-40-8-42Q-14-42-18-45Z", "#ffce57", 0);
    shape(
      c,
      "M-11-47L-9-55Q-7-60-2-57Q1-55 6-58Q10-58 12-46Q4-42-11-47Z",
      "#ed9a30",
    );
    shape(c, "M-10-49L-8-55Q-7-58-2-56Q1-54 6-57L9-49Z", "#ffd765", 0);
    shape(c, "M-10-51Q-1-48 11-51L12-47Q3-43-11-47Z", "#c94229", 0.7);
    shape(c, "M-9-50Q-3-48 5-49L4-47L-10-48Z", "#ff7650", 0);
    oval(c, -6, -54, 2.1, 1.2, "#ffef9e");
    oval(c, -13, -44.7, 3.8, 0.85, "#fff3ac");
    shape(c, "M6-47Q5-53 11-55Q11-50 6-47Z", "#80bf3f", 0.6);
  } else if (kind === "pano") {
    shape(c, "M-11-42Q-12-56 0-56Q10-56 12-44Q3-49-11-42Z", "#c94335");
    shape(c, "M-9-48Q-4-58 6-53Q1-53-9-48Z", "#ff9273", 0);
    shape(c, "M-10-45Q-19-44-16-37L-12-40L-13-34Q-7-36-10-45Z", "#e45238");
    for (const x of [-6, 0, 6]) oval(c, x, -49, 1, 1, "#ffebbf");
  }
}
function head(
  c: CanvasRenderingContext2D,
  skin: string,
  side: number,
  back: boolean,
  profile: boolean,
  kind: string,
  face: string | undefined,
  avatar: Partial<Avatar>,
) {
  const [fringe, hair] = hairStyle(avatar);
  const braids = avatar?.sexo === "feminino" && (avatar.cabelo || "1") === "1";
  shape(
    c,
    "M-11-42Q-12-54 0-54Q12-54 12-42L12-36Q10-29 1-29Q-10-29-11-38Z",
    back ? hair : skin,
    1.25,
  );
  oval(c, -10, -37, 3.2, 3.7, outline);
  oval(c, -10, -37, 2.6, 3.1, skin);
  c.save();
  c.translate(-24, -60);
  c.scale(0.5, 0.48);
  shape(c, fringe, hair, 2);
  c.restore();
  if (back) {
    oval(c, 0, -41, 11, 10, hair);
    oval(c, -3, -45, 6, 2, "#ffffff20");
  } else {
    shape(
      c,
      "M-10-42Q-8-52 3-53Q10-52 11-43L10-36Q8-32 4-32Q-4-31-7-35Z",
      "#ffdb9f40",
      0,
    );
    const eye = (x: number, wink = false) => {
      if (face === "alegre" || (face === "piscada" && wink)) {
        c.save();
        c.translate(x, -38);
        c.strokeStyle = skin === "#191721" ? "#fff5df" : "#351c19";
        c.lineWidth = 1.35;
        c.stroke(new Path2D("M-2 1Q0-3 2 1"));
        c.restore();
        return;
      }
      if (face === "oculos") {
        oval(c, x, -38, 4.15, 4.15, outline);
        oval(c, x, -38, 3.25, 3.25, "#b8e3dc");
      }
      oval(c, x, -38, 1.95, 2.9, "#fff5df");
      oval(c, x + 0.3, -38, 1.6, 2.65, "#301c1c");
      oval(c, x - 0.1, -39.1, 0.65, 0.9, "white");
      oval(c, x - 1.3, -34.7, 2.4, 1.2, "#ee694981");
    };
    if (!profile) eye(side ? 1 : -4);
    eye(profile ? 7 : side ? 8 : 5, true);
    if (face === "oculos" && !profile) {
      c.fillStyle = outline;
      c.fillRect(side ? 3 : -1, -39, 4, 1.5);
    }
    c.save();
    c.translate(profile ? 8 : side ? 4.7 : 0.3, 0);
    shape(c, "M-2.6-33.9Q0-33 2.5-34.2Q.3-29.8-2.6-33.9Z", "#7c3326", 0.55);
    oval(c, 0, -32.9, 1, 0.4, "#ffa07b");
    c.restore();
  }
  if (braids) {
    for (const x of back ? [-9, 9] : profile || side ? [-10] : [-10, 10]) {
      c.save();
      c.translate(x, -37);
      shape(
        c,
        "M-2-5Q-5 0-2 3Q-5 6-2 8Q-4 12 0 14Q4 11 2 8Q4 6 2 3Q4-1 2-5Z",
        hair,
      );
      oval(c, -0.6, 4, 1.5, 1.1, "#ae6835");
      oval(c, -0.6, 8, 1.5, 1.1, "#ae6835");
      shape(c, "M0 12L-4 10L-3 15L0 14L3 15L4 10Z", "#ff5542", 0.6);
      c.restore();
    }
  }
  hat(c, kind);
}

export function drawFarmer(
  c: CanvasRenderingContext2D,
  avatar: Partial<Avatar>,
  direction: Facing,
  cycle = 0,
  intent: Intent | null = null,
  t = 0,
) {
  const skin =
    avatarPalettes.pele[avatar?.pele ?? ""] ?? avatarPalettes.pele.media;
  const shirt =
    avatarPalettes.roupa[avatar?.roupa ?? ""] ?? avatarPalettes.roupa.verde;
  const side = Math.abs(direction.horizontal),
    back = direction.depth < 0,
    profile = side !== 0 && direction.depth === 0;
  const phase = cycle * Math.PI * 2,
    swing = Math.sin(phase),
    lift = cycle ? Math.cos(phase) : 0;
  const reach = Math.sin(Math.PI * t),
    bend = reach * reach;
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  c.scale(1.12, 1.12);
  oval(c, 0, 1, 16, 4.8, "#17382538");
  oval(c, 0, 1, 10, 3, "#17382544");
  if (direction.horizontal < 0) c.scale(-1, 1);
  const spread = profile ? 2.3 : 4.2;
  leg(c, spread, swing * Math.max(side, 0.22), Math.max(0, lift), back);
  leg(c, -spread, -swing * Math.max(side, 0.22), Math.max(0, -lift), back);
  c.translate(0, -14 - 1.8 * swing * swing + 3 * bend);
  c.rotate(0.055 * swing + side * 0.36 * bend);
  c.translate(0, 14);
  arm(c, 7, -swing, reach, shirt, skin);
  shape(c, "M-8-28Q-1-34 8-28Q10-21 7-14Q1-11-8-14Z", shirt);
  shape(c, "M-7-27L-4-28L-2-22H3L5-28L8-27L7-13Q0-11-7-13Z", "#336b9b");
  shape(c, "M-6-25L-5-26L-3-21H5L5-19H-6Z", "#68bada", 0);
  if (!back) {
    shape(c, "M-3-19H4L3-15Q0-13-3-15Z", "#5597c4", 0.6);
    for (const x of [-3, 4]) oval(c, x, -22, 1.2, 1.2, "#ffd553");
  }
  shape(c, "M-7-30L7-30L2-25Z", "#ff5941", 0.75);
  c.save();
  c.translate(side * 1.8, -30 + 2 * bend);
  c.rotate(-0.045 * swing + 0.14 * bend);
  c.translate(0, 30);
  head(
    c,
    skin,
    side,
    back,
    profile,
    avatar?.chapeu ?? "palha",
    avatar?.rosto,
    avatar,
  );
  c.restore();
  arm(c, -7 + reach * 11, swing, reach, shirt, skin, intent);
  if (intent === "plant" || intent === "fertilize") {
    for (let i = 0; i < 4; i++) {
      const drop = t * 1.7 - i * 0.17;
      if (drop > 0 && drop < 1)
        oval(
          c,
          13 + drop * 14,
          -23 + 21 * drop * drop,
          1.5,
          1.5,
          intent === "plant" ? "#ffe275" : "#8d5020",
        );
    }
  }
  c.restore();
}
