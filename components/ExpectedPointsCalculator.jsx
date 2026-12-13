"use client";

import { useState } from "react";

const HOME = "#1f6f50";
const DRAW = "#b8bfbb";
const AWAY = "#2b4c9b";

// Probability of scoring 0..25 goals
function poisson(lambda) {
  const probs = [Math.exp(-lambda)];
  for (let k = 1; k <= 25; k++) {
    probs.push((probs[k - 1] * lambda) / k);
  }
  return probs;
}

function expectedPoints(homeXg, awayXg) {
  const h = poisson(homeXg);
  const a = poisson(awayXg);
  let win = 0;
  let draw = 0;
  let loss = 0;

  h.forEach((ph, i) => {
    a.forEach((pa, j) => {
      const p = ph * pa;
      if (i > j) win += p;
      else if (i === j) draw += p;
      else loss += p;
    });
  });

  const total = win + draw + loss;
  win /= total;
  draw /= total;
  loss /= total;

  return {
    win,
    draw,
    loss,
    homeXp: 3 * win + draw,
    awayXp: 3 * loss + draw,
  };
}

// Returns null for blank or invalid input
function parse(value) {
  const text = value.trim().replace(",", ".");
  if (text === "") return null;
  const n = Number(text);
  return n >= 0 && n <= 10 ? n : null;
}

const pct = (p) => `${(p * 100).toFixed(1)}%`;

function Field({ label, value, onChange }) {
  return (
    <label style={{ display: "block", marginTop: 12 }}>
      {label}
      <input
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0.00"
        style={{
          display: "block",
          width: "100%",
          boxSizing: "border-box",
          marginTop: 4,
          padding: 10,
          fontSize: 18,
          border: "1px solid #9aa59f",
          borderRadius: 6,
          background: "#fff",
          color: "#14201a",
        }}
      />
    </label>
  );
}

function Result({ title, home, away }) {
  const h = parse(home);
  const a = parse(away);

  if (h === null || a === null) {
    return (
      <p style={{ marginTop: 20 }}>
        Enter both {title} values (0 to 10) to see xP.
      </p>
    );
  }

  const r = expectedPoints(h, a);
  const bar = [
    [r.win, HOME],
    [r.draw, DRAW],
    [r.loss, AWAY],
  ];
  const row = {
    display: "flex",
    justifyContent: "space-between",
  };

  return (
    <section style={{ marginTop: 28 }}>
      <h2 style={{ fontSize: 16, margin: 0 }}>
        From {title}
      </h2>
      <div style={{ ...row, fontSize: 44, fontWeight: 800 }}>
        <span style={{ color: HOME }}>
          {r.homeXp.toFixed(2)}
        </span>
        <span style={{ color: AWAY }}>
          {r.awayXp.toFixed(2)}
        </span>
      </div>
      <div style={row}>
        <span>Home xP</span>
        <span>Away xP</span>
      </div>
      <div style={{ display: "flex", height: 14, marginTop: 8 }}>
        {bar.map(([p, colour]) => (
          <div
            key={colour}
            style={{ width: pct(p), background: colour }}
          />
        ))}
      </div>
      <div style={{ ...row, fontSize: 14, marginTop: 4 }}>
        <span>Win {pct(r.win)}</span>
        <span>Draw {pct(r.draw)}</span>
        <span>Win {pct(r.loss)}</span>
      </div>
    </section>
  );
}

export default function ExpectedPointsCalculator() {
  const [v, setV] = useState({
    homeXg: "",
    awayXg: "",
    homeXgot: "",
    awayXgot: "",
  });
  const set = (key) => (value) =>
    setV((old) => ({ ...old, [key]: value }));

  return (
    <main
      style={{
        maxWidth: 440,
        margin: "0 auto",
        padding: 20,
        fontFamily: "system-ui, sans-serif",
        background: "#f4f7f5",
        color: "#14201a",
      }}
    >
      <h1 style={{ margin: 0 }}>Expected points</h1>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          columnGap: 16,
        }}
      >
        <Field
          label="Home xG"
          value={v.homeXg}
          onChange={set("homeXg")}
        />
        <Field
          label="Away xG"
          value={v.awayXg}
          onChange={set("awayXg")}
        />
        <Field
          label="Home xGOT"
          value={v.homeXgot}
          onChange={set("homeXgot")}
        />
        <Field
          label="Away xGOT"
          value={v.awayXgot}
          onChange={set("awayXgot")}
        />
      </div>
      <Result title="xG" home={v.homeXg} away={v.awayXg} />
      <Result title="xGOT" home={v.homeXgot} away={v.awayXgot} />
    </main>
  );
}
