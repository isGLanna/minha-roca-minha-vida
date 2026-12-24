const shared = ["wave", "heart"] as const;
const women = [...shared, "flower", "shy", "twirl", "hop"] as const;
const men = [...shared, "salute", "flex"] as const;
export type Greeting = {
  kind: (typeof women)[number] | (typeof men)[number];
  progress: number;
};
const greetingDuration = 3000;

// O prazo começa na última atividade e não avança com a aba oculta.
export function greetings(now: number, random = Math.random) {
  const wait = () => 60000 + random() * 60000;
  let delay = wait(),
    due = now + delay,
    start: number | null = null;
  let kind: Greeting["kind"] | undefined;
  function reset(time: number) {
    const interrupted = start !== null;
    start = null;
    due = time + delay;
    return interrupted;
  }
  function advance(time: number, busy: boolean, sex?: string) {
    if (busy) reset(time);
    if (start !== null && time - start >= greetingDuration) {
      delay = wait();
      reset(time);
    }
    if (start === null && time >= due) {
      // Sorteia uma vez por pausa, sem repetir o último gesto.
      const gestures = sex === "feminino" ? women : men;
      const choices = gestures.filter((gesture) => gesture !== kind);
      kind = choices[Math.floor(random() * choices.length)];
      start = time;
    }
    return start === null ? due - time : 50;
  }
  function pose(time: number): Greeting | null {
    if (!kind || start === null || time - start >= greetingDuration)
      return null;
    return {
      kind,
      progress: (time - start) / greetingDuration,
    };
  }
  return { advance, reset, pose };
}
