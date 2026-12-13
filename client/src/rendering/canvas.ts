export type Painter = (context: CanvasRenderingContext2D) => void;

export function context2D(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context)
    throw new Error("O navegador não oferece suporte ao desenho em 2D.");
  return context;
}

export function icon(paint: Painter): Painter {
  return (context) => {
    context.save();
    context.lineJoin = "round";
    context.lineCap = "round";
    paint(context);
    context.restore();
  };
}
