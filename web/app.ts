import { face, LIVES, score, type Mark } from "../core/game";
import { ANSWERS } from "../core/words";

const $ = (id: string) => document.getElementById(id)!;
const RANK: Record<Mark, number> = { miss: 0, near: 1, hit: 2 };
const keys: Record<string, HTMLButtonElement> = {};
let answer = "", guess = "", row = 0, lives = LIVES, over = false;

function hud(mood: string, note: string) {
    $("cat").textContent = mood;
    $("note").textContent = note;
    $("lives").textContent = "♥".repeat(lives) + "♡".repeat(LIVES - lives);
}

function reset() {
    answer = ANSWERS[Math.floor(Math.random() * ANSWERS.length)]!;
    guess = ""; row = 0; lives = LIVES; over = false;
    $("board").replaceChildren(...Array.from({ length: LIVES * 5 }, () => {
        const t = document.createElement("div");
        t.className = "tile";
        return t;
    }));
    for (const k of Object.values(keys)) k.className = "";
    $("again").hidden = true;
    hud(face(), "guess a 5 letter word");
}

function press(key: string) {
    if (over) {
        if (key === "ENTER") reset();
        return;
    }
    const tiles = [...$("board").children].slice(row * 5, row * 5 + 5);

    if (key === "ENTER") {
        if (guess.length < 5) return void ($("note").textContent = "5 letters pls :3");
        const marks = score(guess, answer);
        marks.forEach((m, i) => {
            tiles[i]!.classList.add(m);
            const k = keys[guess[i]!]!;
            const old = k.className as Mark | "";
            if (!old || RANK[m] > RANK[old]) k.className = m;
        });
        const won = guess === answer;
        if (!won) lives--;
        over = won || lives === 0;
        hud(face(marks), won ? "purrfect :3" : over ? `out of lives. it was ${answer} :3` : "keep going");
        $("again").hidden = !over;
        guess = ""; row++;
        return;
    }

    if (key === "⌫") guess = guess.slice(0, -1);
    else if (guess.length < 5) guess += key;
    tiles.forEach((t, i) => (t.textContent = guess[i] ?? ""));
}

for (const line of ["QWERTYUIOP", "ASDFGHJKL", "+ZXCVBNM-"]) {
    const div = document.createElement("div");
    div.className = "row";
    for (const c of line) {
        const key = c === "+" ? "ENTER" : c === "-" ? "⌫" : c;
        const b = document.createElement("button");
        b.textContent = key.toLowerCase();
        b.onclick = () => press(key);
        keys[key] = b;
        div.append(b);
    }
    $("keys").append(div);
}

document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key === "Backspace" ? "⌫" : e.key.toUpperCase();
    if (key !== "ENTER" && key !== "⌫" && !/^[A-Z]$/.test(key)) return;
    e.preventDefault();
    press(key);
});
$("again").onclick = reset;
reset();