import { face, LIVES, score, type Mark } from "../core/game";
import { ANSWERS } from "../core/words";

const rgb = (hex: string, bg = false) => {
  const n = parseInt(hex, 16);
  return `\x1b[${bg ? 48 : 38};2;${n >> 16};${(n >> 8) & 255};${n & 255}m`;
};
const RESET = "\x1b[0m";
const paint = (text: string, hex: string) => `${rgb(hex)}${text}${RESET}`;

const PURPLE = "b266ff";
const DIM = "6b5a80";
const TILE: Record<Mark, string> = { hit: "8b3dff", near: "d9669f", miss: "3a3344" };
const RANK: Record<Mark, number> = { miss: 0, near: 1, hit: 2 };

const tile = (c: string, m: Mark) => `${rgb(TILE[m], true)}\x1b[97;1m ${c} ${RESET}`;

const answer = ANSWERS[Math.floor(Math.random() * ANSWERS.length)]!;
const rows: string[] = [];
const keys: Record<string, Mark> = {};
let lives = LIVES;
let mood = face();
let note = "guess a 5 letter word";

function draw() {
  console.clear();
  console.log(paint("\n  ╭─────────────────╮", PURPLE));
  console.log(paint("  │     purrdle     │", PURPLE));
  console.log(paint("  ╰─────────────────╯", PURPLE));
  console.log(`       ${paint(mood, PURPLE)}`);
  console.log(`   ${paint("♥ ".repeat(lives), PURPLE)}${paint("♡ ".repeat(LIVES - lives), DIM)}\n`);

  for (const row of rows) console.log(`  ${row}`);
  console.log();

  ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].forEach((line, i) => {
    const letters = [...line].map((c) => {
      const m = keys[c];
      if (!m) return c;
      return m === "miss" ? paint(c, "4a4355") : tile(c, m).replaceAll(" ", "");
    });
    console.log(`  ${" ".repeat(i)}${letters.join(" ")}`);
  });

  console.log(`\n  ${paint(note, DIM)}`);
}

const ask = () => process.stdout.write(paint("  >>> ", PURPLE));

draw();
ask();

for await (const line of console) {
  const guess = line.trim().toUpperCase();
  if (!/^[A-Z]{5}$/.test(guess)) {
    note = "5 letters pls :3";
    draw();
    ask();
    continue;
  }

  const marks = score(guess, answer);
  marks.forEach((m, i) => {
    const c = guess[i]!;
    const old = keys[c];
    if (!old || RANK[m] > RANK[old]) keys[c] = m;
  });
  rows.push(marks.map((m, i) => tile(guess[i]!, m)).join(" "));

  const won = guess === answer;
  if (!won) lives--;
  mood = face(marks);
  note = won ? "purrfect :3" : lives === 0 ? `out of lives. it was ${answer}` : "keep going";
  draw();

  if (won || lives === 0) break;
  ask();
}