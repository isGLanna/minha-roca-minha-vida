import { context2D, type Painter } from "../canvas.ts";

type Tile = { image: HTMLCanvasElement; frame: number };

// 48 texturas de 320 × 168 equivalem a menos de 10 MiB de pixels RGBA.
export class TileCache {
  private readonly tiles = new Map<string, Tile>();
  private frame = 0;
  private climate = "";
  private enabled = true;

  begin(climate: string, scale: number) {
    if (this.climate !== climate) {
      this.clear();
      this.climate = climate;
    }
    // Em ampliações maiores preservamos a resolução do desenho vetorial.
    this.enabled = scale <= 2;
    this.frame++;
  }
  draw(ctx: CanvasRenderingContext2D, key: string, paint: Painter) {
    if (!this.enabled) return paint(ctx);
    let tile = this.tiles.get(key);
    if (!tile) {
      if (this.tiles.size >= 48) {
        // Não recicle texturas ainda em uso quando o mapa inteiro estiver visível.
        let reusable: string | undefined;
        for (const [id, entry] of this.tiles) {
          if (entry.frame < this.frame - 1) {
            reusable = id;
            break;
          }
        }
        if (!reusable) return paint(ctx);
        this.tiles.delete(reusable);
      }
      const image = document.createElement("canvas");
      image.width = 320;
      image.height = 168;
      const brush = context2D(image);
      brush.setTransform(2, 0, 0, 2, 160, 76);
      paint(brush);
      tile = { image, frame: this.frame };
      this.tiles.set(key, tile);
    }
    tile.frame = this.frame;
    ctx.drawImage(tile.image, -80, -38, 160, 84);
  }
  clear() {
    this.tiles.clear();
  }
}
