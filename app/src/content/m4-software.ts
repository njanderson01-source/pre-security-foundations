import type { Module } from "./types";
import { choice, done, text } from "./q";

export const m4: Module = {
  id: "software",
  title: "Software Basics",
  summary: "How computers represent numbers, colours and text, what simple Python and JavaScript programs look like, and how databases answer questions with SQL.",
  rooms: [
    {
      id: "data-representation", thmCode: "datarepresentation", title: "Data Representation", minutes: 45,
      summary: "Binary, decimal and hexadecimal, and how a colour like #3366CC is really just three numbers.",
      objectives: ["Explain why computers use binary", "Convert between binary, decimal and hexadecimal", "Read a hex colour code as red, green and blue values"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p>Everything a computer stores (photos, passwords, music, this sentence) ends up as numbers, and those numbers are stored as patterns of two states. In this room you'll see how colours and numbers are represented, and learn to read <strong>binary</strong> and <strong>hexadecimal</strong>, which show up constantly in security: memory addresses, file signatures, hashes, network packets.</p>`,
          questions: [done("I've read the goals for this numbers and colours room.")],
        },
        {
          id: "colours", title: "Representing Colours",
          lab: "color",
          body: `<p>Screens make every colour by mixing <strong>red, green and blue</strong> light. Imagine three dimmer switches. If each could only be off or on, you'd get 2 × 2 × 2 = 8 colours: black (all off), red, green, blue, yellow (red+green), magenta (red+blue), cyan (green+blue) and white (all on).</p>
<p>Real screens give each channel <strong>256 levels</strong> (0–255), stored in one <strong>byte</strong> (8 bits) per channel. Three bytes give 256 × 256 × 256 = <strong>16,777,216</strong> possible colours. This is called "24-bit colour".</p>
<p>Web and design tools write these three numbers in <strong>hexadecimal</strong> as <code>#RRGGBB</code>. For example <code>#3366CC</code> means red = <code>33</code>, green = <code>66</code>, blue = <code>CC</code> in hex, which is 51, 102 and 204 in decimal: a medium blue. <code>#FFFFFF</code> is white (every channel at maximum) and <code>#000000</code> is black.</p>
<p>Use the colour lab to preview colours and see each channel in decimal and binary.</p>`,
          questions: [
            text("q1", "Preview #3BC81E in the lab. In one word, what colour is it?", ["green"], "Look at which channel (RR, GG or BB) has the biggest value.", "3B = 59, C8 = 200, 1E = 30. Green dominates."),
            text("q2", "What is the binary representation of #3366CC? (8 bits per channel, separated by spaces)", ["00110011 01100110 11001100"], "Convert 33, 66 and CC separately. The lab shows it.", "33 → 00110011, 66 → 01100110, CC → 11001100.", { mode: "binary" }),
            text("q3", "What is the decimal (R, G, B) representation of #1E90FF?", ["30, 144, 255", "30 144 255", "rgb(30, 144, 255)", "30,144,255"], "1E, 90 and FF are hex bytes. Convert each.", "1E = 30, 90 = 144, FF = 255."),
            text("q4", "How many different colours can 24-bit colour (#RRGGBB) represent?", ["16777216"], "256 × 256 × 256", "256³ = 16,777,216 colours.", { mode: "number" }),
          ],
        },
        {
          id: "numbers", title: "Numbers: From Decimal to Hexadecimal",
          lab: "base-convert",
          body: `<p>We count in <strong>decimal</strong> (base 10), probably because we have ten fingers. Each position is worth ten times the one to its right: 352 = 3×100 + 5×10 + 2×1.</p>
<p>Computer hardware reliably tells apart only <strong>two</strong> states: voltage high or low, magnetised one way or the other, light on or off. So computers use <strong>binary</strong> (base 2). Each digit is a <strong>bit</strong> (0 or 1) and each position is worth twice the one to its right: …, 8, 4, 2, 1. So binary <code>1011</code> = 1×8 + 0×4 + 1×2 + 1×1 = <strong>11</strong>. Eight bits make a <strong>byte</strong>, which holds 0–255.</p>
<p>Long binary strings are hard to read, so people use <strong>hexadecimal</strong> (base 16). Its digits are 0–9 then A–F (A=10, B=11, C=12, D=13, E=14, F=15). One hex digit is exactly 4 bits, so a byte is always two hex digits: <code>1111 1111</code> = <code>FF</code> = 255. Hex is often written with a <code>0x</code> prefix, like <code>0xFF</code>.</p>
<table><thead><tr><th scope="col">Decimal</th><th scope="col">Binary</th><th scope="col">Hex</th></tr></thead><tbody><tr><td>0</td><td>0000</td><td>0</td></tr><tr><td>9</td><td>1001</td><td>9</td></tr><tr><td>10</td><td>1010</td><td>A</td></tr><tr><td>15</td><td>1111</td><td>F</td></tr><tr><td>16</td><td>1 0000</td><td>10</td></tr><tr><td>255</td><td>1111 1111</td><td>FF</td></tr></tbody></table>
<p>Try the converter to check your working. It shows the place values step by step.</p>`,
          questions: [
            text("q1", "What is hexadecimal FF in binary?", ["11111111"], "Each F is four 1s.", "F = 1111, so FF = 1111 1111.", { mode: "binary" }),
            text("q2", "What is binary 1010 in decimal?", ["10"], "8 + 0 + 2 + 0", "1×8 + 0×4 + 1×2 + 0×1 = 10.", { mode: "number" }),
            text("q3", "What is hexadecimal 7F in decimal?", ["127"], "7×16 + 15", "7×16 + 15×1 = 112 + 15 = 127.", { mode: "number" }),
            text("q4", "What is decimal 200 in hexadecimal?", ["C8"], "200 ÷ 16 = 12 remainder 8. What's 12 in hex?", "200 = 12×16 + 8, and 12 is C, so C8.", { mode: "hex" }),
            text("q5", "How many bits are in one byte?", ["8", "eight"], "Two hex digits' worth.", "A byte is 8 bits."),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>Decimal is base 10, binary is base 2 (bits; 8 bits = 1 byte) and hexadecimal is base 16 (one hex digit = 4 bits). Colours are three bytes (red, green, blue) written as <code>#RRGGBB</code>. Next: if everything is numbers, how do computers store letters and emoji?</p>`,
          questions: [done("On to Data Encoding!")],
        },
      ],
      recap: ["Computers use binary because hardware reliably distinguishes two states.", "Place values: binary 8-4-2-1, hex 16s and 1s; 8 bits = 1 byte = 0–255 = 00–FF.", "One hex digit = 4 bits; hex often has a 0x prefix.", "#RRGGBB colours are three bytes: 256³ = 16,777,216 colours."],
    },
    {
      id: "data-encoding", thmCode: "dataencoding", title: "Data Encoding", minutes: 45,
      summary: "From ASCII to Unicode: how numbers become letters, symbols and emoji.",
      objectives: ["Explain what a character encoding is", "Look up ASCII codes", "Compare UTF-8, UTF-16 and UTF-32"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p>If computers only store numbers, text needs an agreed lookup table: "65 means A, 66 means B…". That table is a <strong>character encoding</strong>. When sender and receiver use different tables, you get garbled text like <code>cafÃ©</code> instead of <code>café</code>. You may have seen this in emails or on websites.</p>
<p>Encodings also matter in security: attackers hide payloads with unusual encodings, and <em>homoglyphs</em> (look-alike characters from other alphabets) are used to fake domain names in phishing.</p>`,
          questions: [done("I've read the goals for this encoding room.")],
        },
        {
          id: "ascii", title: "ASCII",
          lab: "encoding",
          body: `<p><strong>ASCII</strong> (American Standard Code for Information Interchange, 1963) uses <strong>7 bits</strong>, so it has 2⁷ = <strong>128</strong> codes (0–127):</p>
<ul><li><strong>0–31 and 127</strong>: invisible <em>control characters</em> from the teleprinter era, like 7 = BEL (ring the bell), 9 = TAB, 10 = LF (line feed, a new line on Linux), 13 = CR (carriage return; Windows ends lines with CR+LF).</li><li><strong>32</strong>: space. <strong>48–57</strong>: digits 0–9. <strong>65–90</strong>: A–Z. <strong>97–122</strong>: a–z. The rest are punctuation and symbols.</li></ul>
<p>Notice that upper- and lowercase letters are exactly 32 apart (A = 65, a = 97), a single bit different. So "example" stored in ASCII is just the bytes 101 120 97 109 112 108 101.</p>
<p>ASCII only covers English. For é, ñ, €, Cyrillic, Arabic, Chinese or emoji, there's no room in 7 bits. Various 8-bit "extended ASCII" tables (like Windows-1252 and ISO-8859-1) each added 128 regional characters, but they conflicted with each other.</p>
<p>Type characters into the encoding lab to see their codes.</p>`,
          questions: [
            text("q1", "What is the ASCII code, in decimal, for the character @ ?", ["64"], "Type @ into the lab.", "@ is ASCII 64.", { mode: "number" }),
            text("q2", "Which character has ASCII code 36 (decimal)?", ["$", "dollar", "dollar sign"], "It's a currency symbol. The lab can decode U+0024.", "36 decimal = 0x24 = $."),
            text("q3", "What is the name of the control character with ASCII code 10?", ["line feed", "lf", "newline", "new line", "linefeed"], "It moves to a new line on Linux.", "10 is LF, line feed (newline)."),
            text("q4", "How many characters can 7-bit ASCII represent?", ["128"], "2 to the power 7.", "2⁷ = 128 codes (0–127).", { mode: "number" }),
          ],
        },
        {
          id: "unicode", title: "Unicode",
          lab: "encoding",
          body: `<p><strong>Unicode</strong> solves the conflict with one giant catalogue that gives every character in every writing system (plus symbols and emoji) a unique number called a <strong>code point</strong>, written <code>U+</code> followed by hex. For example <code>U+0041</code> is A, <code>U+20AC</code> is €, and <code>U+1F600</code> is 😀. The first 128 code points are identical to ASCII.</p>
<p>A code point still has to be stored as bytes. Unicode defines several encodings:</p>
<table><thead><tr><th scope="col">Encoding</th><th scope="col">Bytes per character</th><th scope="col">Notes</th></tr></thead><tbody>
<tr><td><strong>UTF-8</strong></td><td>1 to 4 (variable)</td><td>ASCII characters stay 1 byte, so old ASCII files are valid UTF-8. The dominant encoding on the web.</td></tr>
<tr><td><strong>UTF-16</strong></td><td>2 or 4</td><td>Most common characters take 2 bytes; emoji and rarer characters use a pair of 2-byte units (a "surrogate pair"). Used inside Windows and JavaScript.</td></tr>
<tr><td><strong>UTF-32</strong></td><td>Always 4</td><td>Simple (the code point padded to 32 bits) but wasteful.</td></tr>
</tbody></table>
<p>Example: € (U+20AC) is <code>E2 82 AC</code> in UTF-8, <code>20AC</code> in UTF-16 and <code>000020AC</code> in UTF-32.</p>`,
          questions: [
            text("q1", "What is the UTF-8 encoding of € in hex? (bytes separated by spaces)", ["E2 82 AC"], "Type € into the lab (or copy it from the text).", "€ = U+20AC = E2 82 AC in UTF-8.", { mode: "hex" }),
            text("q2", "What is the UTF-32 encoding of 😀 in hex?", ["0001F600"], "Its code point is U+1F600; UTF-32 pads to 8 hex digits.", "UTF-32 stores the code point directly: 0001F600.", { mode: "hex" }),
            text("q3", "Which character has code point U+263A? (paste the character or describe it)", ["☺", "smiley", "smiley face", "smiling face", "white smiling face", "smile"], "Use 'Decode a code point' in the lab.", "U+263A is ☺ (WHITE SMILING FACE)."),
            choice("q4", "Which encoding always uses exactly 4 bytes per character?", ["UTF-8", "UTF-16", "UTF-32", "ASCII"], 2, "32 bits = 4 bytes.", "UTF-32 is fixed-width: 4 bytes per code point."),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>ASCII maps 128 codes to English letters, digits, symbols and control characters. Unicode gives every character a code point (U+…), and UTF-8 (1–4 bytes, web standard), UTF-16 (2 or 4) and UTF-32 (always 4) store those code points as bytes. Next, you'll see how programs manipulate data, starting with Python.</p>`,
          questions: [done("On to the Python demo!")],
        },
      ],
      recap: ["A character encoding maps numbers to characters; mismatches produce garbled text.", "ASCII: 7 bits, 128 codes; A = 65, a = 97, 0 = 48; 0–31 are control characters (10 = LF).", "Unicode code points (U+20AC = €) cover all writing systems and emoji.", "UTF-8 is 1–4 bytes (ASCII-compatible, web default), UTF-16 is 2 or 4, UTF-32 is always 4."],
    },
    {
      id: "python-simple-demo", thmCode: "pythonsimpledemo", title: "Python: Simple Demo", minutes: 60,
      summary: "Read your first Python programs: variables, if statements and loops, with security-flavoured examples.",
      objectives: ["Explain variables and data types", "Predict what an if/elif/else will do", "Trace a for loop"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p><strong>Python</strong> is the most popular language in cyber security for automation, scripts and tools, because its code reads almost like English. In this room you'll <em>read</em> small programs and predict what they print. That's how you learn to understand scripts you find (or that attackers leave behind).</p>
<p>This app doesn't run Python itself. The examples are short enough to trace in your head, and every answer is explained. To run them, paste them into any Python 3 environment.</p>`,
          questions: [done("Let's read some Python.")],
        },
        {
          id: "variables", title: "Variables",
          body: `<p>A <strong>variable</strong> is a named box that holds a value. You create one with <code>=</code> (assignment, not "equals"):</p>
<pre><code>username = "maya"        # a string (text), in quotes
failed_logins = 3        # an integer (whole number)
risk_score = 7.5         # a float (decimal number)
is_admin = False         # a boolean: True or False

print(username)          # maya
print(failed_logins + 1) # 4
failed_logins = failed_logins + 1   # overwrite the box: now 4
print("User " + username + " has " + str(failed_logins) + " failed logins")</code></pre>
<p>Notes: <code>#</code> starts a comment (ignored by Python). <code>+</code> adds numbers but <em>joins</em> strings, and you can't join a string and a number directly, so <code>str()</code> converts the number to text. An <strong>f-string</strong> does the same more neatly: <code>print(f"User {username} has {failed_logins} failed logins")</code>.</p>`,
          questions: [
            text("q1", "What does this print?\n\nname = \"Maya\"\nage = 29\nprint(name + \" is \" + str(age))", ["Maya is 29"], "Join the three strings in order.", "The strings \"Maya\", \" is \" and \"29\" are joined: Maya is 29.", { mode: "plain" }),
            choice("q2", "What type of value is True?", ["String", "Integer", "Boolean", "Float"], 2, "It can only be True or False.", "True/False are booleans."),
            text("q3", "After running x = 5 then x = x * 2, what is x?", ["10"], "Right side first, then store.", "x * 2 is computed with the old x (5), giving 10, which is stored back in x.", { mode: "number" }),
          ],
        },
        {
          id: "conditionals", title: "Conditional Statements",
          body: `<p>Programs make decisions with <code>if</code>, <code>elif</code> ("else if") and <code>else</code>. Python checks each condition from top to bottom and runs the <strong>first</strong> block whose condition is true. Blocks are marked by <strong>indentation</strong> (4 spaces), not brackets.</p>
<pre><code>failed_logins = 7

if failed_logins &gt; 5:
    print("Lock the account")
elif failed_logins &gt; 2:
    print("Show a CAPTCHA")
else:
    print("Allow login")</code></pre>
<p>Comparison operators: <code>==</code> equal, <code>!=</code> not equal, <code>&gt;</code>, <code>&lt;</code>, <code>&gt;=</code>, <code>&lt;=</code>. Combine them with <code>and</code>, <code>or</code> and <code>not</code>. Watch out: <code>=</code> assigns, <code>==</code> compares.</p>`,
          questions: [
            text("q1", "In the example above, failed_logins is 7. What gets printed?", ["Lock the account"], "Which is the first condition that's true?", "7 > 5 is true, so the first block runs and the rest are skipped."),
            text("q2", "If failed_logins were 3, what would be printed?", ["Show a CAPTCHA", "show a captcha"], "3 > 5? No. 3 > 2? …", "3 > 5 is false, 3 > 2 is true: Show a CAPTCHA."),
            choice("q3", "Which operator checks whether two values are equal?", ["=", "==", "!=", "=>"], 1, "One = assigns…", "== compares for equality; = assigns."),
          ],
        },
        {
          id: "iterations", title: "Iterations",
          body: `<p>A <strong>loop</strong> repeats code. A <code>for</code> loop runs once for each item in a sequence:</p>
<pre><code>for port in [22, 80, 443]:
    print("Checking port", port)</code></pre>
<p>This prints three lines: <code>Checking port 22</code>, <code>Checking port 80</code>, <code>Checking port 443</code>. <code>range(n)</code> produces the numbers 0 up to <em>but not including</em> n:</p>
<pre><code>total = 0
for n in range(1, 5):    # 1, 2, 3, 4
    total = total + n
print(total)</code></pre>
<p>A <code>while</code> loop repeats as long as a condition stays true:</p>
<pre><code>attempts = 0
while attempts &lt; 3:
    print("Try again")
    attempts = attempts + 1</code></pre>
<p>Loops are how security tools test thousands of passwords, ports or URLs automatically. If the condition of a <code>while</code> loop never becomes false, the loop runs forever.</p>`,
          questions: [
            text("q1", "In the range(1, 5) example, what number is printed?", ["10"], "1 + 2 + 3 + 4 (5 is not included).", "range(1, 5) gives 1, 2, 3, 4, which sum to 10.", { mode: "number" }),
            text("q2", "How many times does the while loop above print \"Try again\"?", ["3", "three"], "attempts goes 0, 1, 2… then?", "It runs while attempts is 0, 1 and 2, so 3 times."),
            text("q3", "What is the last number printed by: for i in range(4): print(i)", ["3"], "range(4) starts at 0 and stops before 4.", "range(4) is 0, 1, 2, 3, so the last is 3.", { mode: "number" }),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>You've read Python variables (strings, integers, floats, booleans), decisions with <code>if/elif/else</code> and repetition with <code>for</code> and <code>while</code>. That's enough to follow many simple security scripts. Next, the same ideas in JavaScript, the language of web pages.</p>`,
          questions: [done("On to JavaScript!")],
        },
      ],
      recap: ["Variables store values: str, int, float, bool; = assigns, == compares.", "if/elif/else runs the first true branch; indentation defines blocks.", "for loops over items; range(a, b) stops before b; while repeats while a condition is true.", "Loops let tools automate repetitive checks (ports, passwords, URLs)."],
    },
    {
      id: "javascript-simple-demo", thmCode: "javascriptsimpledemo", title: "JavaScript: Simple Demo", minutes: 60,
      summary: "Read simple JavaScript, the language that runs in every web browser.",
      objectives: ["Declare variables with let and const", "Understand why user input is always text", "Read if statements and loops in JavaScript"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p><strong>JavaScript</strong> (JS) is the programming language built into every web browser. It makes pages interactive. This app is written in it. Because it runs on the visitor's computer, security testers read a site's JavaScript to understand how it works and to spot secrets or unsafe code.</p>
<p>As with the Python room, you'll read and predict. You can try the snippets yourself in your browser's developer console (press F12 on a laptop, then open the Console tab).</p>`,
          questions: [done("Let's read some JavaScript.")],
        },
        {
          id: "variables", title: "Variables",
          body: `<pre><code>let attempts = 0;           // let: can be changed later
const maxAttempts = 3;      // const: can't be reassigned
let username = "maya";      // strings in quotes
let isLocked = false;       // booleans: true / false

attempts = attempts + 1;    // fine, attempts is now 1
console.log(attempts);      // prints 1 in the console</code></pre>
<p>Statements usually end with <code>;</code> and comments start with <code>//</code>. <code>console.log()</code> prints to the developer console, much like Python's <code>print()</code>. Trying <code>maxAttempts = 5;</code> would throw a <code>TypeError</code> because a <code>const</code> can't be reassigned. (You may see the older <code>var</code> in legacy code.)</p>`,
          questions: [
            text("q1", "Which keyword declares a variable that can NOT be reassigned?", ["const"], "Short for constant.", "const bindings can't be reassigned; let can."),
            text("q2", "Which function prints a value to the browser's developer console?", ["console.log", "console.log()"], "console.____", "console.log() writes to the developer console."),
          ],
        },
        {
          id: "input", title: "Prompting the User for Input",
          body: `<p>The simplest way to ask for input in a browser is <code>prompt()</code>, which shows a small dialog box and returns whatever the user typed:</p>
<pre><code>let age = prompt("How old are you?");   // user types 5
console.log(age + 1);</code></pre>
<p>Surprise: this prints <code>51</code>, not 6! <code>prompt()</code> always returns a <strong>string</strong>, and <code>+</code> with a string <em>joins</em> text. Convert first: <code>Number(age) + 1</code> gives 6.</p>
<p><strong>Security lesson:</strong> input from users is always untrusted text. It might be a number, an empty string, or something malicious like <code>&lt;script&gt;</code> tags. Good programs <em>validate</em> input (is it really a number, and in range?) and <em>escape</em> it before putting it on a page. That's how you prevent injection attacks.</p>`,
          questions: [
            text("q1", "In JavaScript, what does \"5\" + 1 evaluate to?", ["51", "\"51\"", "'51'"], "One side is a string, so + joins.", "\"5\" + 1 is string concatenation, giving \"51\"."),
            choice("q2", "What type of value does prompt() return when the user types something?", ["Number", "String", "Boolean", "It depends on what they type"], 1, "Remember the 51 surprise.", "prompt() always returns a string (or null if cancelled)."),
          ],
        },
        {
          id: "conditionals", title: "Conditional Statements",
          body: `<pre><code>let failedLogins = 4;

if (failedLogins &gt;= 5) {
  console.log("Account locked");
} else if (failedLogins &gt;= 3) {
  console.log("Warning: " + failedLogins + " failed attempts");
} else {
  console.log("Welcome");
}</code></pre>
<p>Conditions go in round brackets and blocks in curly braces <code>{ }</code>. Indentation is only for readability. JavaScript has two equality operators: <code>===</code> (strict: same value <em>and</em> type) and <code>==</code> (loose: converts types first, so <code>"5" == 5</code> is true). Prefer <code>===</code>, because loose comparisons have caused real security bugs.</p>`,
          questions: [
            text("q1", "In the example above (failedLogins = 4), what is logged?", ["Warning: 4 failed attempts"], "4 >= 5? No. 4 >= 3? …", "4 >= 3 is true, so it logs: Warning: 4 failed attempts."),
            choice("q2", "What does \"5\" === 5 evaluate to?", ["true", "false", "\"55\"", "An error"], 1, "Strict equality checks type too.", "=== compares value and type; a string isn't a number, so false."),
          ],
        },
        {
          id: "iterations", title: "Iterations",
          body: `<pre><code>for (let i = 0; i &lt; 3; i++) {
  console.log("Scan " + i);
}
// Scan 0, Scan 1, Scan 2

const ports = [22, 80, 443];
for (const port of ports) {
  console.log("Checking " + port);
}

let tries = 3;
while (tries &gt; 0) {
  tries--;          // same as tries = tries - 1
}</code></pre>
<p>The classic <code>for</code> has three parts: start (<code>let i = 0</code>), keep-going condition (<code>i &lt; 3</code>) and step (<code>i++</code> adds 1). <code>for…of</code> loops over the items of an array.</p>`,
          questions: [
            text("q1", "What is the last line logged by the first loop?", ["Scan 2"], "i takes 0, 1, 2; at 3 the condition fails.", "The loop stops when i reaches 3, so the last output is Scan 2."),
            text("q2", "What is the value of tries after the while loop ends?", ["0"], "It counts down until the condition is false.", "tries goes 3 → 2 → 1 → 0, then 0 > 0 is false.", { mode: "number" }),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>JavaScript has <code>let</code>/<code>const</code> variables, <code>if/else if/else</code> with braces, strict <code>===</code> comparison, and <code>for</code>, <code>for…of</code> and <code>while</code> loops. Input from <code>prompt()</code> is always a string, and all user input should be treated as untrusted. Next: where applications keep their data, which is databases.</p>`,
          questions: [done("On to databases!")],
        },
      ],
      recap: ["let can change, const can't; console.log prints to the dev console.", "prompt() returns a string: \"5\" + 1 = \"51\"; convert with Number().", "Use === (value and type) instead of ==.", "Treat all user input as untrusted: validate and escape it."],
    },
    {
      id: "database-sql-basics", thmCode: "databasesqlbasics", title: "Database SQL Basics", minutes: 30,
      summary: "Tables, rows and columns, and your first real SQL queries against a small bakery database.",
      objectives: ["Describe tables, rows, columns and primary keys", "Write SELECT queries with WHERE, ORDER BY and COUNT", "Explain the idea behind SQL injection"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p>Websites and apps store their data (users, orders, messages) in <strong>databases</strong>. Most use <strong>relational databases</strong> such as MySQL, PostgreSQL, Microsoft SQL Server or SQLite, and talk to them in <strong>SQL</strong> (Structured Query Language, often pronounced "sequel").</p>
<p>Databases hold an organisation's most valuable data, which makes them a top target. The lab in this room is a <strong>real SQLite database engine</strong> running inside your browser, loaded with a small made-up bakery database. Your queries really run.</p>`,
          questions: [done("Let's query!")],
        },
        {
          id: "tables", title: "Understanding Tables, Rows, and Columns",
          lab: "sql",
          body: `<p>A relational database stores data in <strong>tables</strong>, like spreadsheets:</p>
<ul><li>A <strong>column</strong> (field) is one kind of information with a type, e.g. <code>name TEXT</code> or <code>price REAL</code>.</li><li>A <strong>row</strong> (record) is one item, e.g. one product.</li><li>A <strong>primary key</strong> is a column whose value uniquely identifies each row, usually an <code>id</code> number.</li><li>Tables relate to each other through these keys. For example, an <code>orders</code> table might store a <code>product_id</code> that points to a row in <code>products</code>.</li></ul>
<p>The bakery database has two tables: <code>products</code> (id, name, category, price, in_stock) and <code>users</code> (id, username, role, last_login). Press <em>Show tables</em> in the lab to see their structure.</p>`,
          questions: [
            text("q1", "What do we call the column that uniquely identifies each row in a table?", ["primary key", "primary", "the primary key"], "Two words; often the id column.", "A primary key uniquely identifies each row."),
            choice("q2", "In a products table, one individual product (with its id, name and price) is a…", ["Column", "Row", "Table", "Database"], 1, "Records run horizontally.", "Each item is a row (record); each attribute is a column."),
          ],
        },
        {
          id: "first-query", title: "Writing Your First SQL Query",
          lab: "sql",
          body: `<p>The <code>SELECT</code> statement asks the database a question:</p>
<pre><code>SELECT * FROM products;                          -- every column, every row
SELECT name, price FROM products;                -- just two columns
SELECT name FROM products WHERE category = 'pastry';   -- filter rows
SELECT name, price FROM products ORDER BY price;        -- sort (add DESC for high→low)
SELECT name FROM products ORDER BY price LIMIT 1;       -- just the first result
SELECT COUNT(*) FROM products;                   -- count rows</code></pre>
<p>Text values go in <strong>single quotes</strong>. <code>--</code> starts a comment. Other statements include <code>INSERT</code> (add rows), <code>UPDATE</code> (change rows) and <code>DELETE</code> (remove rows). They work in the lab too, and <em>Reset database</em> puts everything back.</p>
<h3>Why this matters: SQL injection</h3>
<p>If an app builds a query by pasting user input directly into SQL text, like <code>"SELECT * FROM users WHERE username = '" + input + "'"</code>, an attacker can type SQL instead of a name. The input <code>' OR '1'='1</code> turns the query into <code>… WHERE username = '' OR '1'='1'</code>, which is true for <em>every</em> row. This is <strong>SQL injection</strong>, one of the most damaging web vulnerabilities. The fix is <strong>parameterised queries</strong>, which keep data separate from the SQL code. Try the injected query in the lab (it's only your own local copy) to see all users returned.</p>`,
          questions: [
            text("q1", "How many rows are in the products table?", ["8", "eight"], "SELECT COUNT(*) FROM products;", "COUNT(*) returns 8.", { mode: "plain" }),
            text("q2", "Which product is out of stock (in_stock = 0)?", ["Rye Bread"], "SELECT name FROM products WHERE in_stock = 0;", "Rye Bread has in_stock = 0."),
            text("q3", "What is the cheapest product?", ["Espresso"], "SELECT name, price FROM products ORDER BY price LIMIT 1;", "Espresso at 2.20 is the cheapest."),
            text("q4", "Which username has the role 'admin'?", ["priya"], "SELECT username FROM users WHERE role = 'admin';", "priya is the admin."),
            choice("q5", "What is the main defence against SQL injection?", ["Longer table names", "Parameterised (prepared) queries that keep user input separate from SQL code", "Using UPPERCASE SQL keywords", "Hiding the database"], 1, "Separate data from code.", "Parameterised queries send input as data, so it can never become SQL code."),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>Relational databases store data in tables of rows and columns, with primary keys identifying rows. <code>SELECT … FROM … WHERE … ORDER BY … LIMIT</code> answers questions, and <code>COUNT(*)</code> counts. Building SQL from raw user input leads to SQL injection; parameterised queries prevent it.</p>`,
          questions: [done("Module rooms complete: time for the Topic Rewind!")],
        },
      ],
      recap: ["Tables → rows (records) and columns (fields); a primary key uniquely identifies a row.", "SELECT columns FROM table WHERE condition ORDER BY column LIMIT n; COUNT(*) counts rows.", "Text values in single quotes; -- starts a comment.", "SQL injection happens when input is pasted into SQL; parameterised queries fix it."],
    },
  ],
  rewind: {
    intro: "Topic Rewind: Software Basics.",
    questions: [
      text("r1", "What is binary 1111 in decimal?", ["15"], "8+4+2+1", "15.", { mode: "number" }),
      text("r2", "What is decimal 255 in hexadecimal?", ["FF"], "The biggest byte.", "FF.", { mode: "hex" }),
      text("r3", "What is the ASCII code for uppercase A?", ["65"], "a is 97, 32 higher.", "65.", { mode: "number" }),
      choice("r4", "Which encoding is variable-length (1–4 bytes) and the web's standard?", ["UTF-8", "UTF-32", "ASCII", "UTF-16"], 0, "8.", "UTF-8."),
      text("r5", "In Python, what does print(2 + 3 * 2) show?", ["8"], "Multiplication first.", "3*2 = 6, plus 2 = 8.", { mode: "number" }),
      text("r6", "Which SQL keyword filters rows by a condition?", ["where"], "SELECT … FROM … ___", "WHERE."),
    ],
  },
};
