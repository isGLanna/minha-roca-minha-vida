import type { Greeting } from "../../engine/scene/greetings.ts";
import type { Facing, WorkAction } from "../../engine/scene/types.ts";
import type { Avatar } from "../../entities/model.ts";
import { line, oval, path, shape } from "../environment/shapes.ts";
import { avatarColor, drawHeadPose } from "./avatar.ts";
import { drawWorkItem } from "./work-items.ts";

type Brush = CanvasRenderingContext2D;
const ink = "#3e2928";

function paint(c: Brush, d: string, color: string, width = 0.78) {
  shape(c, d, color);
  line(c, d, ink, width);
}

// A perna tem um contorno contínuo entre quadril, joelho e tornozelo.
// No apoio o pé desliza para trás em relação ao quadril e a sola fica plana.
function leg(
  c: Brush,
  x: number,
  stride: number,
  lift: number,
  back: boolean,
  far: boolean,
  turn: number,
  drop: number,
) {
  c.save();
  c.translate(x, -19 + drop);
  const ankle = 8.4 * stride - lift * 1.6 * turn;
  const bottom = 16 - drop - lift * 4.2;
  const knee = ankle * 0.49 + turn * (lift * 4.5 + Math.max(drop, 0) * 0.86);
  const denim = c.createLinearGradient(-3, 0, 4, 1);
  denim.addColorStop(0, far ? "#345275" : "#456f95");
  denim.addColorStop(0.38, far ? "#416486" : "#5285ab");
  denim.addColorStop(1, far ? "#253952" : "#254767");
  c.beginPath();
  c.moveTo(-3.65, -2);
  c.quadraticCurveTo(knee - 3.5, 7, ankle - 3.05, bottom);
  c.lineTo(ankle + 3.15, bottom);
  c.quadraticCurveTo(knee + 3.8, 8, 3.65, -2);
  c.fillStyle = denim;
  c.fill();
  c.lineWidth = 0.76;
  c.strokeStyle = ink;
  c.stroke();
  c.translate(ankle, bottom);
  c.rotate(lift * 0.36 * turn);
  if (!far && turn === 0) c.scale(-1, 1);
  paint(c, "M-3.55-4.7Q0-3.8 3.4-4.7L3.6-2Q0-1-3.6-2Z", "#75a2bb", 0.52);
  paint(
    c,
    back
      ? "M-3-2H3L3.3 2.8Q1 4-3.4 3Z"
      : "M-3-2H3L3.4-.1C6.3.1 7.2 1.3 6.4 3Q1 4-3.3 3Z",
    "#8f4b29",
  );
  line(c, back ? "M-3 3H3" : "M-3 3Q1 4 6.4 3", "#362529", 1.3);
  if (!back) {
    shape(c, "M2 .6Q5 .5 5.3 2L2 1.8Z", "#e8aa65");
    line(c, "M-.4-1L2-.8M.2.1L2.7.3", "#ffcb80", 0.44);
  }
  c.restore();
}

function hand(c: Brush, skin: string, grip: boolean) {
  // A borda aberta no pulso mantém a continuidade com o antebraço.
  const d = grip
    ? "M-1.8-1.7L.2-2.7Q2.6-3.2 3-1.7L3.2.5Q3.5 1.4 2.4 1.8Q2.2 2.8 1 2.5Q.2 3.1-.7 2.5L-2.1 1"
    : "M-1.65-1.3Q-2.2.5-1.5 2.5L-.5 4Q.2 4.6.7 3.9Q1.6 4.1 1.8 3L1.7 1Q3.5 2.5 3 .6L1.5-1.5";
  shape(c, d, skin);
  line(c, d, ink, 0.62);
  if (grip) {
    line(c, "M1.1-.9L3-.5M1.3.4L3 .8M1 1.6L2.3 1.9", "#51261ba8", 0.4);
    paint(
      c,
      "M-1.5-.6Q-.3-2.8 1.8-2Q2.4-1.5 1.5-.9L.4-.6Q-.1.8-1 .7",
      skin,
      0.5,
    );
  } else {
    line(c, "M.5 3.8L.2 2M1.6 1L1.2.2", "#52201b99", 0.4);
    shape(c, "M-1.6-.5L-.8 2L.4 3.7L-.3 3.6L-1.5 2Z", "#5a1c2440");
  }
}

function arm(
  c: Brush,
  x: number,
  side: number,
  swing: number,
  reach: number,
  skin: string,
  shirt: string,
  lean: number,
  action: WorkAction | null,
  pose?: ReturnType<typeof idlePose>,
) {
  const carrying = action && action !== "plant" && action !== "fertilize";
  const up = action === "fruit";
  const wave = pose?.wave ?? 0,
    heart = pose?.heart ?? 0;
  const angle =
    -0.19 * side -
    side * (pose?.raise ?? 0) +
    wave -
    heart * 0.92 -
    swing * 0.65 -
    reach * (up ? 1.6 : 0.74);
  const elbow =
    0.17 * side +
    -side * (pose?.curl ?? 0) +
    wave * 0.33 -
    heart * 2.04 -
    0.29 * Math.abs(swing) -
    reach * (up ? 0.98 : 0.5);
  c.save();
  c.translate(x, -33);
  c.rotate(angle);
  paint(c, "M-3.1 1C-3.7-4 3.1-4 3.35.3L2.4 7L-2.6 7Z", shirt);
  shape(c, "M-3 1Q-1.5-2 1-1.7L-1 5H-2.6Z", "#fff2c049");
  shape(c, "M3 0L2.4 6H-1L2 4Z", "#3c193441");
  c.translate(0, 7);
  c.rotate(elbow);
  paint(c, "M-2.45-1Q-3 1-1.7 6.6L1.5 6.6Q3 1 2.25-1Z", skin);
  shape(c, "M2-.4Q2.6 1 1.4 6.4L.4 6.4L.6 2L-2 0Z", "#59213445");
  paint(c, "M-3-2.5Q0-1.6 3-2.5L2.9-.1Q0 .9-3-.1Z", "#ffe1a7", 0.57);
  c.translate(0, 7.5);
  if (action) {
    c.rotate(-angle - elbow - lean);
    drawWorkItem(c, action, reach);
    if (!carrying) c.rotate(-1.26 * reach);
  }
  if (wave) c.rotate(wave * 0.15);
  if (pose?.flower) {
    c.save();
    c.rotate(-angle - elbow - lean);
    c.scale(pose.flower, pose.flower);
    line(c, "M0 3Q-2-2 0-8", "#376a30", 0.95);
    shape(c, "M-1-3Q-6-3-5-6Q-1-6-1-3Z", "#79b53a");
    c.translate(0, -9);
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      oval(c, 0, -2.4, 1.42, 2, 0, "#bd4662");
      oval(c, 0, -2.4, 1.12, 1.65, 0, "#ffbbd9");
    }
    oval(c, 0, 0, 1.8, 1.8, 0, "#ffcd42");
    c.restore();
  }
  if (!action && side > 0) c.scale(-1, 1);
  hand(c, skin, !!carrying || !!pose?.grip);
  c.restore();
}

function torso(
  c: Brush,
  shirt: string,
  skin: string,
  back: boolean,
  turn: number,
  sway: number,
) {
  c.save();
  c.translate(-4, -34);
  c.rotate(sway * 1.6);
  paint(c, "M2 0Q-5-2-9 2L-6 2L-7 5Q-3 2 1 3Z", "#d0462e", 0.55);
  line(c, "M-6 1L-2 .4", "#ffab57", 0.58);
  c.restore();
  const body =
    "M-8-32Q-8-36-3-37L4-37Q9-36 8-30L6.6-21L7-17Q0-14-7-17L-6.5-21Z";
  paint(c, body, shirt);
  shape(c, "M2-35Q10-33 5-22L6-18H-6L-1-21Z", "#33193342");
  paint(c, "M-3-41H3L3.7-35Q0-30-3.7-35Z", skin);
  c.save();
  c.translate(turn * 1.6, 0);
  c.scale(1 - turn * 0.22, 1);
  const bib = back
    ? "M-7-35L-5-36L0-30L5-36L7-35L2-28L7-21V-17Q0-15-7-17V-21L-2-28Z"
    : "M-7-35L-5-36L-3-29H4L5-36L7-35L6-23L7-17Q0-15-7-17L-5-25Z";
  paint(c, bib, "#38658b");
  c.save();
  c.clip(path(bib));
  shape(c, "M-8-28Q-2-24 6-30L2-20L-7-17Z", "#89bdd435");
  shape(c, "M7-33L3-21L-6-17L7-15Z", "#14274545");
  c.restore();
  shape(c, "M-6-34L-4-28L4-28L5-26L-5-26Z", "#79b4c2");
  if (!back) {
    paint(c, "M-3-26H4L3-22L0-21L-3-22Z", "#5083a2", 0.5);
    line(c, "M-2-25L-1-23L1-22L3-24", "#ffd490", 0.38);
    for (const x of [-4, 5]) oval(c, x, -28.6, 0.83, 0.83, 0, "#ffda76");
  }
  line(c, "M-6-19Q0-18 6-19", "#223d5b", 1.3);
  c.restore();
  paint(
    c,
    back ? "M-6-36Q0-34 6-36L1-31Z" : "M-6-36Q0-32 6-36L2-32L4-29L0-31Z",
    "#d94b31",
    0.65,
  );
}

// A pausa entre gestos não exige redesenhar a fazenda.
export const idlePeriod = 7200;
export const gestureDuration = 2200;

export function idlePose(
  face: string | undefined,
  time: number,
  greeting: Greeting | null = null,
) {
  const phase =
    greeting?.progress ?? Math.min(1, (time % idlePeriod) / gestureDuration);
  const breath = Math.sin(Math.PI * phase) ** 2;
  const accent = Math.sin(phase * Math.PI * 4) * breath;
  const outgoing = face === "alegre" || face === "piscada";
  const lift =
    Math.sin((Math.PI * Math.min(1, phase * 2.8, (1 - phase) * 2.8)) / 2) ** 2;
  const kind = greeting?.kind;
  const shy = kind === "shy",
    flex = kind === "flex",
    flower = kind === "flower";
  // Os ângulos partem do ombro. O antebraço gira a partir do cotovelo.
  const [raise, curl] = shy
    ? [1.72, 2.02]
    : flower
      ? [0.86, 1.79]
      : flex
        ? [1.34 + 0.13 * accent, 1.55]
        : kind === "salute"
          ? [2.15, 1.32]
          : kind === "twirl"
            ? [1.09, 0.08]
            : kind === "hop"
              ? [1.9, 0.28]
              : [0, 0];
  const jump = Math.max(0, 1 - ((phase - 0.5) / 0.18) ** 2);
  return {
    raise: raise * lift,
    curl: curl * lift,
    flower: flower ? lift : 0,
    both: shy || flex || kind === "hop" || kind === "twirl",
    grip: (flex || flower) && lift > 0.28,
    jump: kind === "hop" ? jump : 0,
    blink: (phase > 0.24 && phase < 0.31) || (shy && lift > 0.76),
    bob: breath * (outgoing ? 1.35 : 0.86),
    tilt:
      breath * (shy || flower ? -0.24 : face === "oculos" ? -0.115 : 0.105) +
      accent * (shy ? 0.14 : 0.04),
    wave:
      greeting?.kind === "wave"
        ? lift * (1.82 + 0.23 * Math.sin(phase * Math.PI * 10))
        : 0,
    heart: greeting?.kind === "heart" ? lift : 0,
    sway: accent * 0.12,
  };
}

export function drawFarmer(
  c: Brush,
  a: Partial<Avatar>,
  direction: Facing,
  cycle = 0,
  intent: WorkAction | null = null,
  t = 0,
  time = 0,
  greeting: Greeting | null = null,
) {
  if (cycle || intent) greeting = null;
  if (greeting) direction = { horizontal: 0, depth: 1 };
  if (greeting?.kind === "twirl") {
    const spin = greeting.progress * Math.PI * 2;
    direction = {
      horizontal: Math.round(Math.sin(spin)),
      depth: Math.round(Math.cos(spin)),
    };
  }
  const skin = avatarColor("pele", a.pele),
    shirt = avatarColor("roupa", a.roupa);
  const back = direction.depth < 0,
    side = Math.abs(direction.horizontal);
  const profile = side > 0 && direction.depth === 0;
  const turn = profile ? 1 : side * 0.58;
  const phase = cycle * Math.PI * 2,
    swing = Math.sin(phase),
    lift = cycle ? Math.cos(phase) : 0;
  const reach = Math.sin(Math.PI * t);
  const bend =
    reach *
    reach *
    (intent === "fruit"
      ? -0.18
      : intent === "freight" || intent === "wool"
        ? 0.24
        : 1);
  const idle = idlePose(a.rosto, cycle || intent ? 0 : time, greeting);
  const sway = idle.sway + lift * 0.135 + swing * 0.05 + reach * 0.1;
  const lean =
    0.036 * swing + 0.39 * bend + idle.tilt * 0.38 + (cycle ? turn * 0.065 : 0);
  const crouch =
    greeting?.kind === "hop"
      ? Math.max(
          0,
          1 - ((Math.abs(greeting.progress - 0.5) - 0.22) / 0.075) ** 2,
        )
      : 0;
  const drop =
    2.5 * bend + 2.4 * crouch + (cycle ? 1.24 * swing * swing - 0.44 : 0);
  const spread = 4 - turn * 2.8,
    stride = swing * (0.18 + 0.82 * turn);
  c.save();
  c.lineJoin = c.lineCap = "round";
  oval(c, 0, 0, 14 - 3 * idle.jump, 4 - idle.jump, 0, "#14342848");
  c.translate(0, -9 * idle.jump);
  if (direction.horizontal < 0) c.scale(-1, 1);
  leg(
    c,
    spread,
    stride,
    Math.max(0, lift) + idle.jump * 0.85,
    back,
    true,
    turn,
    drop,
  );
  leg(
    c,
    -spread,
    -stride,
    Math.max(0, -lift) + idle.jump * 0.32,
    back,
    false,
    turn,
    drop,
  );
  c.translate(idle.tilt * 6, -19 + drop);
  c.scale(1, 1 + idle.bob * 0.036);
  c.rotate(lean);
  c.translate(0, 19);
  const shoulder = 7 - turn * 4.8;
  if (!idle.both || side)
    arm(
      c,
      shoulder,
      1,
      -swing,
      reach * 0.58,
      skin,
      shirt,
      lean,
      null,
      idle.both ? idle : undefined,
    );
  torso(c, shirt, skin, back, turn, sway);
  c.save();
  c.translate(turn * 1.1, -37.7 - idle.bob * 0.34);
  c.rotate(-lean * 0.48 + 0.055 * bend + idle.tilt + sway * 0.2);
  const view = back ? "back" : profile ? "profile" : side ? "angled" : "front";
  c.scale(0.39, 0.39);
  c.translate(-48, -71);
  drawHeadPose(c, a, view, idle.blink, sway);
  c.restore();
  if (idle.both && !side)
    arm(c, shoulder, 1, -swing, 0, skin, shirt, lean, null, idle);
  arm(c, -shoulder, -1, swing, reach, skin, shirt, lean, intent, idle);
  if (greeting?.kind === "heart" && greeting.progress > 0.38) {
    const rise = (greeting.progress - 0.38) / 0.62;
    const size =
      Math.min(1, rise * 5) * (1 + 0.13 * Math.sin(4 * Math.PI * rise));
    c.save();
    c.translate(-3 - 23 * Math.sqrt(rise), -33 - 26 * rise);
    c.scale(size, size);
    c.globalAlpha *= Math.min(1, (1 - rise) * 4);
    paint(
      c,
      "M0 5C-2 3-8-1-5-4Q-2-7 0-3Q3-7 5-4C8-1 2 3 0 5Z",
      "#f45158",
      0.85,
    );
    line(c, "M-4-2Q-3-4-2-3", "#ffe6d5", 1.1);
    c.restore();
  }
  if (intent === "plant" || intent === "fertilize") {
    for (let i = 0; i < 4; i++) {
      const drop = t * 1.7 - i * 0.17;
      if (drop > 0 && drop < 1)
        oval(
          c,
          10 + drop * 14,
          -21 + 21 * drop * drop,
          1.35,
          1,
          drop,
          intent === "plant" ? "#ffe275" : "#8d5020",
        );
    }
  }
  c.restore();
}
