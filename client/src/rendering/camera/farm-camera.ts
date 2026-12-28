import type { Cell } from "../../entities/model.ts";
import {
  type Bounds,
  cameraFor,
  cellAt,
  cellPoint,
  project,
  treeCellAt,
} from "./world.ts";

type Point = readonly [number, number];

export class FarmCamera {
  #whole = false;
  #manual = false;
  #focus: Point | null = null;
  #panFrame = 0;
  #zoom = 1;
  view: ReturnType<typeof cameraFor> | null = null;

  constructor(
    private readonly scene: HTMLElement,
    private readonly redraw: () => void,
  ) {}

  get zoom() {
    return this.#zoom;
  }

  update(bounds: Bounds) {
    const { clientWidth, clientHeight } = this.scene;
    this.view = cameraFor(
      clientWidth,
      clientHeight,
      this.#whole,
      bounds,
      this.#focus,
      this.#zoom,
    );
    return this.view;
  }

  follow(cell: Cell, keyboard = false) {
    const camera = this.view;
    if (
      !camera ||
      (!keyboard && (this.#manual || (this.#whole && this.#zoom <= 1)))
    )
      return;
    const [x, y] = cellPoint(cell);
    const sx = camera.x + x * camera.scale,
      sy = camera.y + y * camera.scale;
    const { clientWidth, clientHeight } = this.scene;
    const padX = Math.min(65, clientWidth * 0.12),
      padY = Math.min(75, clientHeight * 0.18);
    if (
      sx < padX ||
      sy < padY ||
      sx > clientWidth - padX ||
      sy > clientHeight - padY
    )
      this.#focus = [x, y];
  }

  pointerCell(
    event: Pick<MouseEvent, "clientX" | "clientY">,
    overlay: HTMLElement,
    kind?: string,
    rotation = 0,
  ) {
    const camera = this.view;
    if (!camera) return null;
    const rect = overlay.getBoundingClientRect();
    const x = (event.clientX - rect.left - camera.x) / camera.scale;
    const y = (event.clientY - rect.top - camera.y) / camera.scale;
    return kind ? treeCellAt(x, y, kind, rotation) : cellAt(x, y);
  }

  panTo(point: Point, bounds: Bounds) {
    // Limita o centro da câmera à projeção do terreno.
    const first = project(bounds.minCol - 0.5, bounds.maxRow + 0.5);
    const last = project(bounds.maxCol + 0.5, bounds.minRow - 0.5);
    const top = project(bounds.minCol - 0.5, bounds.minRow - 0.5);
    const bottom = project(bounds.maxCol + 0.5, bounds.maxRow + 0.5);
    this.#focus = [
      Math.min(last[0], Math.max(first[0], point[0])),
      Math.min(bottom[1], Math.max(top[1] - 70, point[1])),
    ];
    this.#manual = true;
    if (!this.#panFrame)
      this.#panFrame = requestAnimationFrame(() => {
        this.#panFrame = 0;
        this.redraw();
      });
  }

  zoomAt(
    factor: number,
    x: number,
    y: number,
    bounds: Bounds,
    clearHover: () => void,
  ) {
    const next = Math.min(4, Math.max(0.35, this.#zoom * factor));
    if (next === this.#zoom) return;
    const { clientWidth: w, clientHeight: h } = this.scene;
    // Mantém a célula sob o ponteiro na mesma posição da tela.
    const base = cameraFor(w, h, this.#whole, bounds, this.#focus, this.#zoom);
    const scale = (base.scale * next) / this.#zoom;
    this.#zoom = next;
    clearHover();
    this.panTo(
      [
        (x - base.x) / base.scale - (x - w / 2) / scale,
        (y - base.y) / base.scale - (y - h / 2) / scale,
      ],
      bounds,
    );
  }

  fit() {
    this.#whole = true;
    this.#manual = false;
    this.#focus = null;
    this.#zoom = 1;
    this.redraw();
  }

  focusOn(cell: Cell) {
    this.#whole = false;
    this.#manual = false;
    this.#focus = cellPoint(cell);
    this.#zoom = 1;
    this.redraw();
  }

  flushPan() {
    if (this.#cancelPan()) this.redraw();
  }

  close() {
    this.#cancelPan();
  }

  #cancelPan() {
    if (!this.#panFrame) return false;
    cancelAnimationFrame(this.#panFrame);
    this.#panFrame = 0;
    return true;
  }
}
