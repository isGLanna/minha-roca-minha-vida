import "./loading.css";

export function loadingScreen(host: HTMLElement, signal: AbortSignal) {
  host.className = "farm-loading";
  host.innerHTML = `
  <svg class="farm-valley" aria-hidden="true" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMax slice">
    <defs>
      <g id="farm-cloud" fill="#fff" opacity=".87"><path d="M0 40Q0 17 27 17Q41-16 74 8Q97-3 104 23Q132 20 137 40Z"/></g>
      <g id="farm-tree" stroke="#39592d" stroke-width="4"><path fill="#935a30" d="M-9 0L-4-67H4L10 0Z"/><path fill="#499c43" d="M0-122C14-122 45-64 36-46Q26-28 0-34Q-48-26-36-68Q-15-126 0-122Z"/><path fill="#93c83f" stroke="none" d="M-4-118Q-48-65-25-54Q8-59 9-105Q3-120-4-118"/></g>
      <g id="farm-fence" stroke="#794727" stroke-width="4" stroke-linejoin="round"><path fill="#f4b55d" d="M0-60H108V-39H0ZM0-28H108V-9H0Z"/><path fill="#ffd481" d="M-10 0V-75L0-84L10-75V0Z"/></g>
    </defs>
    <circle fill="#ffe478" stroke="#fff8b8" stroke-width="12" cx="333" cy="193" r="74"/>
    <use href="#farm-cloud" x="114" y="101"/><use href="#farm-cloud" x="800" y="69"/><use href="#farm-cloud" x="877" y="217"/>
    <path fill="#74bb87" d="M0 332Q197 154 460 340T920 312T1300 311V640H0Z"/>
    <path fill="#b6de53" d="M0 411Q280 204 661 387T1200 337V640H0Z"/>
    <path fill="#83be39" d="M0 465Q540 350 1200 427V640H0Z"/>
    <path fill="#ffcf78" d="M875 410Q564 476 598 640H902Q649 507 875 410"/>
    <use href="#farm-tree" transform="translate(960 420) scale(1.6)"/><use href="#farm-tree" x="1012" y="427"/>
    <g stroke="#693b28" stroke-width="6" stroke-linejoin="round">
      <path fill="#db5336" d="M799 424V318L870 262L944 318V424Z"/>
      <path fill="#ffe4a3" d="M780 328L807 275L870 244L933 275L962 328L948 333L922 287L870 261L818 287L793 333Z"/>
      <path fill="#81462b" stroke="#ffe9b5" d="M838 424V353H903V424ZM838 353L903 424M903 353L838 424M855 301H885V327H855Z"/>
    </g>
    <use href="#farm-tree" x="358" y="398"/><use href="#farm-tree" transform="translate(263 433) scale(1.58)"/>
    <path fill="#569737" d="M0 426Q416 465 548 640H0ZM1200 440Q1030 461 880 640H1200Z"/>
    <g transform="translate(83 506) rotate(7)"><use href="#farm-fence"/><use href="#farm-fence" x="108"/><use href="#farm-fence" x="216"/></g>
    <g transform="translate(931 547) rotate(-9)"><use href="#farm-fence"/><use href="#farm-fence" x="108"/><use href="#farm-fence" x="216"/></g>
  </svg>
  <div class="farm-sign">
    <h1>Minha Roça,<br><span>Minha Vida</span></h1>
    <div class="farm-plank">
      <div class="farm-track" role="progressbar" aria-label="Carregando a fazenda" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div></div></div>
      <div role="status">Preparando o terreno…</div>
    </div>
  </div>`;
  const bar = host.querySelector<HTMLElement>(".farm-track");
  const message = host.querySelector<HTMLElement>("[role=status]");
  if (!bar || !message) throw Error("Barra de carregamento ausente.");
  const fill = bar.firstElementChild;
  if (!fill) throw Error("Preenchimento da barra ausente.");
  let ready = false;
  let frame = 0;
  let resume: (() => void) | undefined;
  const finished = new Promise<void>((resolve) => {
    let start: number | undefined;
    let completed: number | undefined;
    const tick = (now: number) => {
      start ??= now;
      const elapsed = now - start;
      const base = Math.min(90, elapsed / 10);
      if (ready && elapsed >= 900 && completed === undefined) {
        completed = now;
        fill.classList.add("complete");
      }
      const value =
        completed === undefined
          ? base
          : Math.min(100, 90 + (now - completed) / 10);
      const percent = 5 * Math.floor(value / 5);
      if (bar.getAttribute("aria-valuenow") !== String(percent)) {
        bar.setAttribute("aria-valuenow", String(percent));
      }
      if (value >= 100) {
        frame = requestAnimationFrame(() => resolve());
        return;
      }
      if (percent === 90 && !ready) {
        resume = () => {
          frame = requestAnimationFrame(tick);
        };
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    signal.addEventListener(
      "abort",
      () => {
        cancelAnimationFrame(frame);
        resolve();
      },
      { once: true },
    );
  });
  return {
    stage(text: string) {
      message.textContent = text;
    },
    finish() {
      ready = true;
      resume?.();
      message.textContent = "Abrindo a fazenda…";
      return finished;
    },
  };
}
