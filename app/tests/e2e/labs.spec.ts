import { expect, test } from "@playwright/test";
import { freshStart } from "./helpers";

test.beforeEach(async ({ page }) => { await freshStart(page); });

test("Linux terminal: real virtual filesystem commands", async ({ page }) => {
  await page.goto("/#/room/linux-cli-basics/3");
  const lab = page.locator('[data-lab="terminal-linux"]').first();
  const input = lab.getByLabel("Linux command");
  const out = lab.locator(".term-out");
  const run = async (c: string) => { await input.fill(c); await input.press("Enter"); };
  await run("whoami"); await expect(out).toContainText("learner");
  await run("pwd"); await expect(out).toContainText("/home/learner");
  await run("ls -a"); await expect(out).toContainText(".backup");
  await run("cat .backup/migration-notes.txt"); await expect(out).toContainText("LANTERN");
  await run("mkdir evidence && echo hello > evidence/case.txt && cat evidence/case.txt"); await expect(out).toContainText("hello");
  await run("grep -c Failed /var/log/auth.log"); await expect(out).toContainText("5");
  await run("rm evidence/case.txt && ls evidence"); 
  await run("cat /etc/shadow"); await expect(out).toContainText("Permission denied");
  await expect(lab.locator(".term-prompt")).toHaveText("learner@presec-lab:~$ ");
  await run("cd /var/log"); await expect(lab.locator(".term-prompt")).toHaveText("learner@presec-lab:/var/log$ ");
});

test("Windows command prompt simulation", async ({ page }) => {
  await page.goto("/#/lab/terminal-windows");
  const input = page.getByLabel("Windows command", { exact: true });
  const out = page.locator(".term-out");
  const run = async (c: string) => { await input.fill(c); await input.press("Enter"); };
  await run("whoami"); await expect(out).toContainText("presec-win\\learner");
  await run("mkdir test1 && cd test1 && cd"); await expect(out).toContainText("C:\\Users\\learner\\test1");
  await run("ipconfig"); await expect(out).toContainText("192.168.1.1");
});

test("DNS lookup is real (DNS over HTTPS)", async ({ page }) => {
  await page.goto("/#/lab/dns");
  await page.getByLabel("Domain name").fill("www.github.com");
  await page.getByLabel("Record type").selectOption("CNAME");
  await page.getByRole("button", { name: "Look up" }).click();
  await expect(page.locator(".lab-result")).toContainText("github.com.", { timeout: 15_000 });
  await expect(page.locator(".status").first()).toContainText("NOERROR");
  await page.getByLabel("Domain name").fill("bad_name..com");
  await page.getByRole("button", { name: "Look up" }).click();
  await expect(page.getByRole("alert")).toContainText(/empty parts|aren't allowed/);
});

test("HTTP builder sends real requests and explains CORS", async ({ page }) => {
  await page.goto("/#/lab/http");
  await page.getByLabel("URL").fill("https://httpbin.org/get?id=1");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.locator(".status-line")).toContainText("200", { timeout: 20_000 });
  await expect(page.locator("pre.body")).toContainText('"id": "1"');
  await page.getByRole("button", { name: "Blocked by CORS" }).click();
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("alert")).toContainText("CORS", { timeout: 20_000 });
  await page.getByLabel("URL").fill("https://evil.example.net/");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("alert")).toContainText("allow-list");
});

test("subnet calculator", async ({ page }) => {
  await page.goto("/#/lab/subnet");
  await page.getByLabel("IPv4 address with prefix (CIDR)").fill("10.0.0.200/26");
  await page.getByRole("button", { name: "Calculate" }).click();
  const t = page.locator(".lab-result").first();
  await expect(t).toContainText("10.0.0.192");
  await expect(t).toContainText("10.0.0.255");
  await expect(t).toContainText("62");
  await page.getByRole("button", { name: "Check route" }).click();
  await expect(page.getByText(/default gateway/).last()).toBeVisible();
});

test("SQL playground runs real SQLite and shows the injection", async ({ page }) => {
  await page.goto("/#/lab/sql");
  await expect(page.getByText("SQLite is ready.")).toBeVisible({ timeout: 20_000 });
  await page.getByLabel("SQL", { exact: true }).fill("SELECT name FROM products WHERE in_stock = 0;");
  await page.getByRole("button", { name: "Run query" }).click();
  await expect(page.locator(".lab-result").first()).toContainText("Rye Bread");
  await page.getByRole("button", { name: "Look up the user both ways" }).click();
  await expect(page.getByText("No rows: nobody is literally called that")).toBeVisible();
  await expect(page.locator(".lab-result").last()).toContainText("priya");
});

test("crypto labs: Caesar and real Web Crypto", async ({ page }) => {
  await page.goto("/#/lab/caesar");
  await expect(page.locator(".cipher-out")).toHaveText("WLMIPH");
  await page.getByRole("button", { name: "Try all 25 keys" }).click();
  await expect(page.locator("table.data")).toContainText("KNOWLEDGE IS POWER");
  await page.goto("/#/lab/webcrypto");
  await expect(page.locator(".lab-result").first()).toContainText("2cf24dba");
  await page.getByRole("button", { name: "Encrypt", exact: true }).click();
  await expect(page.getByText(/Encrypted with AES-256-GCM/)).toBeVisible();
  await page.getByRole("button", { name: "Decrypt", exact: true }).click();
  await expect(page.getByText("Decrypted successfully")).toBeVisible();
  await page.getByRole("button", { name: "Generate Bob's key pair" }).click();
  await expect(page.getByText(/Key pair ready/)).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: "Encrypt with Bob's PUBLIC key" }).click();
  await page.getByRole("button", { name: "Decrypt with Bob's PRIVATE key" }).click();
  await expect(page.getByText("Decrypted: Hi Bob, it's Alice.")).toBeVisible();
});

test("firewall, IDOR and directory scan illustrations", async ({ page }) => {
  await page.goto("/#/lab/firewall");
  await page.getByRole("button", { name: "Evaluate packets" }).click();
  await expect(page.locator(".status-line")).toContainText("4 of 6");
  await page.getByText("Add a rule").click();
  await page.getByRole("button", { name: "Add rule" }).click();
  await page.getByRole("button", { name: "Evaluate packets" }).click();
  await expect(page.locator(".status-line")).toContainText("3 of 6");
  await page.goto("/#/lab/idor");
  await page.getByLabel("Order ID").fill("1042");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.locator(".lab-result")).toContainText('"customer": "morgan"');
  await page.getByLabel(/Apply the fix/).check();
  await expect(page.locator(".lab-result")).toContainText("403 Forbidden");
  await page.goto("/#/lab/dirscan");
  await page.getByRole("button", { name: "Run scan" }).click();
  await expect(page.locator(".ruled-list")).toContainText("/bank-transfer", { timeout: 10_000 });
  await page.getByRole("button", { name: "Open page" }).click();
  await page.getByRole("button", { name: "Send transfer" }).click();
  await expect(page.getByText(/nobody logged in/)).toBeVisible();
});
