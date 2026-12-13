import type { Wallet } from "../../entities/model.ts";
export function currencyIcon(currency: Wallet): string {
  return `<span class="currency-icon ${currency}" aria-hidden="true"><i></i></span>`;
}

const bundle = `<g stroke-linejoin="round" stroke="#17482c" stroke-width="2.4">
  <path fill="#3b9d50" d="M-42 0v10l29 13L42 7V-3Z"/>
  <path stroke="#a0e66a" stroke-width="1.4" fill="none" d="M-40 5l27 12L40 2M-40 8l27 12L40 5"/>
  <path fill="#82dc50" d="M-42 0l55-16L42-3l-55 16Z"/>
  <path stroke="#358143" stroke-width="1.8" fill="none" d="M-32 0l44-12L32-3-12 9Z"/>
  <ellipse rx="11" ry="6" cy="-1.5" fill="#28884a" stroke="none"/>
  <path fill="#fff4a5" stroke="none" d="M0-6l2 3 6 1-6 1-2 3-2-3-6-1 6-1Z"/>
  <path stroke="#905015" stroke-width="1.4" fill="#ffba25" d="M-28-4l9-3L10 6v10l-9 3V9Z"/>
  <path fill="#ffef8d" stroke="none" d="M-26-4l6-2L8 6l-6 2Z"/>
</g>`;

export function noteStack(coins: number): string {
  const rows =
    coins >= 100
      ? [2, 2, 2, 1]
      : coins >= 50
        ? [2, 1]
        : coins >= 25
          ? [1, 1]
          : [1];
  const pile = rows
    .map((count, i) => {
      const y = 84 - i * 17;
      return count === 1
        ? `<g transform="translate(80 ${y})">${bundle}</g>`
        : `<g transform="translate(105 ${y - 7})">${bundle}</g><g transform="translate(54 ${y + 3})">${bundle}</g>`;
    })
    .join("");
  return `<svg viewBox="0 0 160 120" aria-hidden="true">
    <ellipse fill="#945513" opacity=".2" cx="80" cy="99" rx="${coins >= 50 ? 69 : 45}" ry="11"/>
    ${pile}
    <path fill="#fff9ad" stroke="#e79719" stroke-width="1.8" d="M24 28l3 9 7 3-7 3-3 9-3-9-7-3 7-3Z M133 13l2 7 6 2-6 2-2 7-2-7-6-2 6-2Z"/>
  </svg>`;
}
