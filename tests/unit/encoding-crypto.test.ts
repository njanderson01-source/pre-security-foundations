import { describe, expect, it } from "vitest";
import { parseInBase, formatInBase, placeValues, parseHexColor, rgbToHex, colorBinary, charInfo, textToChars, fromCodePoint } from "../../src/lib/encoding";
import { caesar, caesarBruteForce, sha256, aesEncrypt, aesDecrypt, rsaKeyPair, rsaEncrypt, rsaDecrypt } from "../../src/lib/crypto";

describe("bases", () => {
  it("parses and formats", () => {
    expect(parseInBase("FF", 16)).toBe(255n);
    expect(parseInBase("0xAB", 16)).toBe(171n);
    expect(parseInBase("1111 1111", 2)).toBe(255n);
    expect(parseInBase("129", 8)).toBeNull();
    expect(parseInBase("12a", 10)).toBeNull();
    expect(parseInBase("", 10)).toBeNull();
    expect(formatInBase(255n, 2, true)).toBe("1111 1111");
    expect(formatInBase(0xffffffn, 10, true)).toBe("16,777,215");
    expect(formatInBase(0xabn, 16)).toBe("AB");
    expect(placeValues("1011", 2)).toBe("1×2^3 + 0×2^2 + 1×2^1 + 1×2^0 = 11");
  });
  it("colours", () => {
    expect(parseHexColor("#EB0037")).toEqual({ r: 235, g: 0, b: 55 });
    expect(parseHexColor("fff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseHexColor("#12345")).toBeNull();
    expect(rgbToHex({ r: 59, g: 200, b: 30 })).toBe("#3BC81E");
    expect(colorBinary({ r: 235, g: 0, b: 55 })).toBe("11101011 00000000 00110111");
  });
  it("character encodings", () => {
    expect(charInfo("A")).toMatchObject({ decimal: 65, codePoint: "U+0041", ascii: true, utf8: "41", utf16: "0041", utf32: "00000041" });
    expect(charInfo("€")).toMatchObject({ decimal: 8364, utf8: "E2 82 AC", utf16: "20AC", ascii: false });
    expect(charInfo("😀")).toMatchObject({ codePoint: "U+1F600", utf8: "F0 9F 98 80", utf16: "D83D DE00", utf32: "0001F600" });
    expect(charInfo("\u0007").name).toMatch(/BEL/);
    expect(textToChars("a😀b").map((c) => c.char)).toEqual(["a", "😀", "b"]);
    expect(fromCodePoint("U+2615")).toBe("☕");
    expect(fromCodePoint("D800")).toBeNull();
    expect(fromCodePoint("zz")).toBeNull();
  });
});

describe("crypto", () => {
  it("caesar", () => {
    expect(caesar("CYBER", 5)).toBe("HDGJW");
    expect(caesar("HDGJW", -5)).toBe("CYBER");
    expect(caesar("Hello, World!", 13)).toBe("Uryyb, Jbeyq!");
    expect(caesar("abc", 27)).toBe("bcd");
    expect(caesarBruteForce("FVZCYR")).toHaveLength(25);
    expect(caesarBruteForce("FVZCYR").find((x) => x.key === 13)?.text).toBe("SIMPLE");
  });
  it("sha256 known vector", async () => {
    expect(await sha256("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
  it("AES-GCM round trip, wrong passphrase and tamper detection", async () => {
    const ct = await aesEncrypt("secret message", "correct horse");
    expect(await aesDecrypt(ct, "correct horse")).toBe("secret message");
    await expect(aesDecrypt(ct, "wrong")).rejects.toThrow(/Decryption failed/);
    const bytes = Uint8Array.from(atob(ct), (c) => c.charCodeAt(0)); bytes[bytes.length - 1] ^= 1;
    await expect(aesDecrypt(btoa(String.fromCharCode(...bytes)), "correct horse")).rejects.toThrow(/Decryption failed/);
    await expect(aesDecrypt("!!!", "x")).rejects.toThrow(/base64/);
    expect(await aesEncrypt("same", "k")).not.toBe(await aesEncrypt("same", "k")); // random salt+IV
  }, 20000);
  it("RSA-OAEP: public encrypts, only the matching private key decrypts", async () => {
    const a = await rsaKeyPair(), b = await rsaKeyPair();
    const ct = await rsaEncrypt(a.publicKey, "hi Bob");
    expect(await rsaDecrypt(a.privateKey, ct)).toBe("hi Bob");
    await expect(rsaDecrypt(b.privateKey, ct)).rejects.toThrow(/Decryption failed/);
  }, 30000);
});
