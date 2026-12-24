// Guarda o próximo gesto de cada animal mesmo quando o mapa recebe atualizações.
export function animalMotion(random = Math.random) {
  const clocks = new Map<
    string,
    { start: number; next: number; hen: boolean }
  >();
  const interval = (hen: boolean) => (hen ? 15000 : 20000) * (1 + random());
  const duration = 2800;
  function reset(now: number) {
    for (const clock of clocks.values()) {
      clock.start = -Infinity;
      clock.next = now + interval(clock.hen);
    }
  }
  function sync(
    ids: string[],
    now: number,
    hens: ReadonlySet<string> = new Set(),
  ) {
    const present = new Set(ids);
    for (const id of clocks.keys()) if (!present.has(id)) clocks.delete(id);
    for (const id of present)
      if (clocks.get(id)?.hen !== hens.has(id)) {
        const hen = hens.has(id);
        clocks.set(id, { hen, start: -Infinity, next: now + interval(hen) });
      }
  }
  function advance(now: number) {
    let delay = Infinity;
    for (const clock of clocks.values()) {
      if (now >= clock.next) {
        clock.start = now;
        clock.next = now + interval(clock.hen);
      }
      delay = Math.min(
        delay,
        now - clock.start < duration
          ? clock.hen
            ? 60
            : 110
          : clock.next - now,
      );
    }
    return delay;
  }
  function elapsed(id: string, now: number) {
    const clock = clocks.get(id);
    if (!clock) return 0;
    const age = now - clock.start;
    return age >= 0 && age < duration ? age : 0;
  }
  return {
    sync,
    advance,
    elapsed,
    reset,
  };
}
