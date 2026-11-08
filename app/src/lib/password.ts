/**
 * A deliberately simple, honest password-strength ESTIMATE (not a guarantee). Runs locally; nothing is sent.
 * Model: attackers try known leaked/common passwords and patterns first, then brute force over the character pool.
 */
const COMMON = ["123456", "password", "123456789", "12345678", "12345", "qwerty", "abc123", "football", "1234567", "monkey", "111111", "letmein", "1234", "1234567890",
  "dragon", "baseball", "sunshine", "iloveyou", "trustno1", "princess", "admin", "welcome", "666666", "master", "qwerty123", "solo", "passw0rd", "starwars",
  "login", "shadow", "superman", "michael", "password1", "password123", "123123", "000000", "hello", "freedom", "whatever", "qazwsx", "zaq12wsx", "charlie",
  "donald", "batman", "access", "hottie", "flower", "loveme", "ninja", "mustang", "jennifer", "hunter", "hunter2", "secret", "changeme", "summer", "winter",
  "spring", "autumn", "google", "apple", "asdfgh", "asdf", "zxcvbn", "p@ssw0rd", "p@ssword", "pa$$word", "letmein1", "welcome1", "admin123", "root", "toor", "test", "guest"];
const WORDS = ["password", "welcome", "admin", "love", "summer", "winter", "spring", "autumn", "dragon", "monkey", "letmein", "qwerty", "football", "baseball", "secret", "hello", "master", "sunshine", "princess", "shadow"];

export interface Strength { length: number; pool: number; bits: number; guesses: number; score: 0 | 1 | 2 | 3 | 4; label: string; warnings: string[]; offline: string; online: string }

export function humanTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds > 1e3 * 3.156e7 * 1e6) return "longer than the age of the universe";
  if (seconds < 1) return "instantly";
  const units: [number, string][] = [[3.156e7 * 100, "centuries"], [3.156e7, "years"], [2.628e6, "months"], [86400, "days"], [3600, "hours"], [60, "minutes"], [1, "seconds"]];
  for (const [s, name] of units) if (seconds >= s) { const v = Math.round(seconds / s); return `about ${v.toLocaleString("en-US")} ${v === 1 ? name.replace(/ies$/, "y").replace(/s$/, "") : name}`; }
  return "instantly";
}

export function estimateStrength(pw: string): Strength {
  const warnings: string[] = [];
  const chars = Array.from(pw);
  const length = chars.length;
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += /[^\x20-\x7e]/.test(pw) ? 100 : 33;
  let bits = length ? length * Math.log2(Math.max(pool, 1)) : 0;
  const lower = pw.toLowerCase();
  const leet = lower.replace(/[@4]/g, "a").replace(/3/g, "e").replace(/[1!|]/g, "i").replace(/0/g, "o").replace(/[$5]/g, "s").replace(/7/g, "t");
  if (COMMON.includes(lower) || COMMON.includes(leet)) { warnings.push("This is one of the most common passwords. Attackers try these first."); bits = Math.min(bits, 8); }
  else {
    const word = WORDS.find((w) => leet.includes(w));
    if (word) { warnings.push(`Contains the common word "${word}" (swapping letters for symbols like @ or 0 doesn't fool attackers).`); bits = Math.min(bits, 16 + Math.max(0, length - word.length) * 3.3); }
    if (/(.)\1{2,}/.test(pw)) { warnings.push("Repeated characters (like aaa or 111) add little strength."); bits -= 6; }
    if (/(0123|1234|2345|3456|4567|5678|6789|abcd|bcde|qwer|wert|asdf|zxcv)/i.test(pw)) { warnings.push("Keyboard or number sequences are among the first patterns guessed."); bits -= 10; }
    if (/(19|20)\d\d$/.test(pw)) { warnings.push("Ending with a year is a very common pattern."); bits -= 6; }
    if (/^[A-Z][a-z]+\d+[!@#$%]?$/.test(pw)) { warnings.push("Capital + word + numbers (+ symbol) is the most predictable 'complex' pattern."); bits = Math.min(bits, 30); }
  }
  if (length && length < 12) warnings.push("Use at least 12 characters; a passphrase of 4+ random words is easier to remember and stronger.");
  bits = Math.max(0, bits);
  const guesses = 2 ** bits;
  const score = (bits < 28 ? 0 : bits < 36 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4) as Strength["score"];
  return {
    length, pool, bits: Math.round(bits), guesses, score, label: ["Very weak", "Weak", "Fair", "Strong", "Very strong"][score], warnings,
    // Offline: a fast hash cracked on a GPU rig (~10 billion guesses/s). Online: a login page with rate limiting (~10 guesses/s).
    offline: humanTime(guesses / 2 / 1e10), online: humanTime(guesses / 2 / 10),
  };
}
