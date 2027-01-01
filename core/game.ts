export type Mark = "hit" | "near" | "miss";
// meow meow meow :3
export const LIVES = 9;

export function score(guess: string, answer: string): Mark[] {
  const marks: Mark[] = Array(5).fill("miss");
  const spare: Record<string, number> = {};

  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) marks[i] = "hit";
    else spare[answer[i]!] = (spare[answer[i]!] ?? 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    const c = guess[i]!;
    if (marks[i] !== "hit" && (spare[c] ?? 0) > 0) {
      marks[i] = "near";
      spare[c]!--;
    }
  }
  return marks;
}

export function face(marks?: Mark[]): string {
  if (!marks) return "(=^･ω･^=)";
  if (marks.every((m) => m === "hit")) return "(=^▽^=) ♡";
  if (marks.every((m) => m === "miss")) return "(=；ω；=)";
  if (marks.includes("hit")) return "(=^‥^=)✧";
  return "(=･ω･=)?";
}