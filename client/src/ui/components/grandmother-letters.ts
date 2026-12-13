export interface LetterProgress {
  read: number;
  last: number;
}

const pause = 72 * 60 * 60 * 1000;

// Cada bilhete é uma lembrança que só se abre a pedido do jogador.
export const letters: readonly [number, string][] = [
  [2, "No fundo da lata de café, achei um saquinho azul."],
  [4, "Tem doze grãos de milho dentro. E uma data."],
  [7, "Foi o ano em que o rio levou a ponte."],
  [10, "A chuva entrou no paiol. Perdi a semente toda."],
  [14, "Naquela manhã, ouvi um assobio do outro lado."],
  [19, "Era a Nair. Trazia uma lata na cabeça."],
  [25, "Cruzou de canoa. O milho chegou sequinho."],
  [32, "Perguntei quanto devia. Ela pediu uma espiga."],
  [40, "Guardei a mais bonita. Nair nem quis."],
  [49, "“É pra próxima casa que precisar”, ela disse."],
  [59, "De casa em casa, esse milho rodou o vale."],
  [70, "Ontem, a neta da Nair bateu aqui no portão."],
  [82, "Quer começar uma horta. Trouxe uma lata vazia."],
  [93, "Pus onze grãos na lata. Sobrou um pra você."],
  [100, "Quando der espiga, meu bem, você escolhe a próxima casa."],
];

export function nextLetter(memory: LetterProgress, level: number, now: number) {
  const next = letters[memory.read];
  if (!next || level < next[0] || (memory.read && now < memory.last + pause))
    return null;
  return next[1];
}
