const wheels = [28, 60, 92];

export function Engine() {
  return (
    <svg className="engine" viewBox="0 0 152 118" aria-hidden="true">
      <g className="engine-smoke"><circle cx="104" cy="8" r="7" /><circle cx="92" cy="4" r="5" /><circle cx="82" cy="8" r="4" /></g>
      <path className="engine-ink" d="M98 44V26h-5l-3-10h26l-3 10h-5v18z" />
      <path className="engine-brass" d="M70 42a11 11 0 0 1 22 0z" />
      <rect className="engine-body" x="52" y="40" width="74" height="42" rx="10" />
      <rect className="engine-ink" x="118" y="37" width="13" height="47" rx="6" />
      <rect className="engine-body" x="8" y="26" width="48" height="58" rx="5" />
      <rect className="engine-ink" x="1" y="17" width="62" height="11" rx="5.5" />
      <rect className="engine-brass" x="19" y="36" width="26" height="20" rx="4" />
      <rect className="engine-red" x="4" y="80" width="130" height="9" rx="4" />
      <path className="engine-ink" d="M130 87l19 27h-19z" />
      <circle className="engine-brass" cx="134" cy="48" r="5" />
      {wheels.map(x => <g className="engine-turn" key={x}>
        <circle className="engine-wheel" cx={x} cy="99" r="14" />
        <path className="engine-spokes" d={`M${x - 12} 99h24M${x} 87v24`} />
      </g>)}
      <circle className="engine-wheel" cx="118" cy="104" r="9" />
      <path className="engine-rod" d="M28 99h64" />
    </svg>
  );
}
