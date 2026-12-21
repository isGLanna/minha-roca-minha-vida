import type {
  Avatar,
  Bounds,
  Cell,
  ExpansionDirection,
  Farm,
  MachineTool,
  Plot,
  WorldObject,
} from "../../entities/model.ts";

export type { Cell, ExpansionDirection };
export type Tool =
  | "walk"
  | "plow"
  | "path"
  | `animal:${"buy" | "place"}:${string}`
  | "select"
  | "fertilize"
  | "storeBuildings"
  | MachineTool;
export type Intent =
  | "walk"
  | "expand"
  | "move"
  | "remove"
  | "harvest"
  | "clear"
  | "till"
  | "plant"
  | "fertilize"
  | "choose"
  | "place"
  | MachineTool;
export type Cursor =
  | ""
  | "inspect"
  | "harvest"
  | "grow"
  | "till"
  | "move"
  | "clear"
  | "fertilize"
  | "seed";
export type Facing = { horizontal: number; depth: number };
export type Target =
  | { type: "plot"; value: Plot; key: string }
  | { type: "object"; value: WorldObject; key: string };
export type ActionTarget = {
  type: "plot" | "object" | "cell";
  cell: Cell;
  stamp: string;
};
export interface Order extends ActionTarget {
  intent: Intent;
  tool: Tool;
  key: string;
  after?: Order;
  invalid?: boolean;
  worked?: boolean;
  sent?: boolean;
  direction?: ExpansionDirection;
  name?: string;
  price?: number;
  source?: Target;
  sourceID?: string | number;
  crop?: string;
  giftOnly?: boolean;
}
export type OrderDetails = Pick<
  Order,
  "direction" | "name" | "price" | "source" | "sourceID"
>;
export type SeedChoice = { crop: string; giftOnly: boolean };
export type Result = boolean | undefined | Promise<boolean | undefined>;
export type EntitySelection =
  | [type: "plot", value: Plot]
  | [type: "object", value: WorldObject];
export type EntityID =
  | [type: "plot", id: number]
  | [type: "object", id: string];
export type PlotAction = (plot: Plot, intent: Intent, order?: Order) => Result;
export interface SceneActions {
  canMove(): boolean;
  visiting(): boolean;
  position(cell: Cell | null): void;
  ownerAvatar(): Avatar | undefined;
  onBlocked(message: string): void;
  onWalk?(): void;
  onApproach?(): void;
  onMachine(tool: MachineTool, cell: Cell): Result;
  onRemove(...args: EntityID): Result;
  onMove(type: "plot", id: number, cell: Cell): Result;
  onMove(type: "object", id: string, cell: Cell): Result;
  onInspect?(...args: EntitySelection): void;
  onObject(object: WorldObject): Result;
  onCell(cell: Cell, intent: Intent, tool: Tool): Result;
  expand(direction: ExpansionDirection, name: string): Result;
  reserveFertilizer(count: number): boolean;
  prepareSeed(orders: readonly Order[]): SeedChoice | undefined;
}
export type FarmView = Pick<Farm, "bounds" | "plots" | "objects"> &
  Partial<Pick<Farm, "xp" | "greenCoins" | "avatar">>;
export interface Gesture {
  id: number;
  source: Target | null;
  destination: Cell | null;
  startX: number;
  startY: number;
  centerX: number;
  centerY: number;
  scale: number;
  dragged: boolean;
  longPressed: boolean;
  timer: ReturnType<typeof setTimeout> | 0;
}
export type PlotIndex = ReadonlyMap<string, Plot>;
export type ObjectIndex = ReadonlyMap<string, WorldObject>;
export type SceneEntry =
  | { value: Plot; object: false; x: number; y: number }
  | { value: WorldObject; object: true; x: number; y: number };
export interface RenderState {
  gesture: Gesture | null;
  hover: string | null;
  orders: readonly Order[];
  availableExpansion: { cost: number; requiredLevel: number } | null;
  pendingAction: Order | null;
  route: readonly Cell[];
  bounds: Bounds;
  player: Cell;
  cursor: Cell;
  now: number;
  motion: boolean;
  plots: readonly Plot[];
  objects: readonly WorldObject[];
  tool: Tool;
  structure: string;
  visiting: boolean;
  owner: (Cell & { avatar: Avatar; facing: Facing; cycle: number }) | null;
  position(cell: Cell | null): void;
  avatar: Partial<Avatar>;
  renderTime: number;
  byObject: ObjectIndex;
  byPlot: PlotIndex;
  playerVisible: boolean;
  facing: Facing;
  workTimer: ReturnType<typeof setTimeout> | 0;
  walkStart: number;
  workStart: number;
  currentTime(): number;
  dropAvailable(source: Target, cell: Cell | null): boolean;
}
