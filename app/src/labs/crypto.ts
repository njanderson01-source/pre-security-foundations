import { aesDecrypt, aesEncrypt, caesar, caesarBruteForce, publicKeyFingerprint, rsaDecrypt, rsaEncrypt, rsaKeyPair, sha256 } from "../lib/crypto";
import { field, h, kindBadge, table } from "../ui/dom";
import type { LabMount } from "./index";

export const mountCaesar: LabMount = (el) => {
  const text = h("textarea", { rows: 2, spellcheck: "false" }); text.value = "SHIELD";
  const key = h("input", { type: "range", min: "1", max: "25", value: "4" });
  const keyNum = h("output", { class: "key-num" }, "4");
  const out = h("pre", { class: "cipher-out", "aria-live": "polite" });
  let mode: "enc" | "dec" = "enc";
  const modeBtn = (m: "enc" | "dec", label: string) => h("button", { type: "button", class: "btn", "aria-pressed": String(m === mode), onclick: ((e: Event) => { mode = m; el.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget))); calc(); }) as EventListener, "data-mode": m }, label);
  const calc = () => {
    const k = Number(key.value); keyNum.textContent = String(k);
    out.textContent = caesar(text.value, mode === "enc" ? k : -k);
  };
  text.addEventListener("input", calc); key.addEventListener("input", calc);
  const bfIn = h("input", { type: "text", value: "TWXFUNMPN RB YXFNA", autocomplete: "off", spellcheck: "false" });
  const bfOut = h("div", { class: "lab-result" });
  const bf = h("form", { class: "lab-form" }, field("Ciphertext to brute-force", bfIn), h("button", { type: "submit", class: "btn" }, "Try all 25 keys"));
  bf.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!bfIn.value.trim()) { bfOut.replaceChildren(h("p", { class: "bad" }, "Type some ciphertext first.")); return; }
    bfOut.replaceChildren(table(["Key", "Decrypted text"], caesarBruteForce(bfIn.value.slice(0, 300)).map((r) => [String(r.key), h("code", null, r.text)]), "All possible decryptions"),
      h("p", { class: "small muted" }, "Only one line reads as real words. That's a brute-force attack, and why modern ciphers need astronomically many keys."));
  });
  el.append(kindBadge("real"), field("Message", text),
    h("div", { class: "row" }, modeBtn("enc", "Encrypt (shift forward)"), modeBtn("dec", "Decrypt (shift back)")),
    h("div", { class: "field" }, h("label", { for: (key.id = "caesar-key") }, "Key (shift) "), h("div", { class: "row" }, key, keyNum)),
    h("p", { class: "label" }, "Result"), out, h("h4", null, "Brute force"), bf, bfOut);
  calc();
};

export const mountWebCrypto: LabMount = (el) => {
  // SHA-256
  const hIn = h("input", { type: "text", value: "hello", autocomplete: "off", spellcheck: "false" });
  const hOut = h("p", { class: "lab-result", "aria-live": "polite" });
  const doHash = async () => { try { const d = await sha256(hIn.value); hOut.replaceChildren(h("code", { class: "wrap" }, d)); } catch (e) { hOut.replaceChildren(h("span", { class: "bad" }, `Hashing failed: ${(e as Error).message}`)); } };
  hIn.addEventListener("input", () => void doHash());

  // AES-GCM
  const aText = h("textarea", { rows: 2 }); aText.value = "Meet at the library at 3pm.";
  const aPass = h("input", { type: "text", value: "correct horse battery staple", autocomplete: "off", spellcheck: "false" });
  const aCipher = h("textarea", { rows: 3, class: "mono", spellcheck: "false", "aria-label": "AES ciphertext (base64)" });
  const aOut = h("p", { class: "status", role: "status", "aria-live": "polite" });
  const aEnc = h("button", { type: "button", class: "btn btn-primary" }, "Encrypt");
  const aDec = h("button", { type: "button", class: "btn" }, "Decrypt");
  aEnc.addEventListener("click", async () => { if (!aPass.value) { aOut.textContent = "Enter a password first."; return; } aOut.textContent = "Encrypting…"; try { aCipher.value = await aesEncrypt(aText.value, aPass.value); aOut.textContent = "Encrypted with AES-256-GCM (key derived from the password with PBKDF2, 200,000 rounds). Same password decrypts: symmetric."; } catch (e) { aOut.textContent = (e as Error).message; } });
  aDec.addEventListener("click", async () => { if (!aCipher.value.trim()) { aOut.textContent = "Encrypt something first, or paste ciphertext."; return; } aOut.textContent = "Decrypting…"; try { aText.value = await aesDecrypt(aCipher.value, aPass.value); aOut.textContent = "Decrypted successfully. Try changing one letter of the password or ciphertext and decrypting again."; } catch (e) { aOut.textContent = (e as Error).message; } });

  // RSA-OAEP
  let pair: CryptoKeyPair | null = null;
  const rStatus = h("p", { class: "status", role: "status", "aria-live": "polite" }, "No key pair yet.");
  const rText = h("input", { type: "text", value: "Hi Bob, it's Alice.", autocomplete: "off" });
  const rCipher = h("textarea", { rows: 4, class: "mono", spellcheck: "false", "aria-label": "RSA ciphertext (base64)" });
  const rPlain = h("p", { class: "lab-result", "aria-live": "polite" });
  const gen = h("button", { type: "button", class: "btn btn-primary" }, "Generate Bob's key pair");
  const rEnc = h("button", { type: "button", class: "btn", disabled: true }, "Encrypt with Bob's PUBLIC key");
  const rDec = h("button", { type: "button", class: "btn", disabled: true }, "Decrypt with Bob's PRIVATE key");
  gen.addEventListener("click", async () => {
    gen.disabled = true; rStatus.textContent = "Generating a 2048-bit RSA key pair…";
    try { pair = await rsaKeyPair(); rStatus.textContent = `Key pair ready. Public key fingerprint: ${await publicKeyFingerprint(pair.publicKey)}. The private key never leaves this page.`; rEnc.disabled = false; rDec.disabled = false; }
    catch (e) { rStatus.textContent = `Key generation failed: ${(e as Error).message}`; }
    finally { gen.disabled = false; }
  });
  rEnc.addEventListener("click", async () => { if (!pair) return; try { rCipher.value = await rsaEncrypt(pair.publicKey, rText.value.slice(0, 190)); rPlain.textContent = "Encrypted. Anyone could do this step, because the public key can be shared."; } catch (e) { rPlain.textContent = (e as Error).message; } });
  rDec.addEventListener("click", async () => { if (!pair) return; try { rPlain.replaceChildren("Decrypted: ", h("strong", null, await rsaDecrypt(pair.privateKey, rCipher.value))); } catch (e) { rPlain.textContent = (e as Error).message; } });

  el.append(kindBadge("real"), h("p", { class: "small" }, "Everything here uses your browser's built-in Web Crypto API. Real algorithms, run locally; nothing is sent anywhere."),
    h("h4", null, "1. SHA-256 hash (integrity)"), field("Text", hIn), hOut, h("p", { class: "small muted" }, "Change one letter and the whole hash changes. A hash can't be reversed."),
    h("h4", null, "2. AES-GCM (symmetric encryption)"), field("Message", aText), field("Shared password", aPass), h("div", { class: "row" }, aEnc, aDec), field("Ciphertext (base64)", aCipher), aOut,
    h("h4", null, "3. RSA-OAEP (asymmetric encryption)"), h("div", { class: "row" }, gen), rStatus, field("Alice's message (max 190 characters)", rText), h("div", { class: "row" }, rEnc, rDec), field("Ciphertext (base64)", rCipher), rPlain);
  void doHash();
};
