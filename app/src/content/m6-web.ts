import type { Module } from "./types";
import { choice, text } from "./q";

export const m6: Module = {
  id: "web",
  title: "How The Web Works",
  summary: "DNS, HTTP, how websites are built (and leak), and the full journey from typing a URL to seeing a page.",
  rooms: [
    {
      id: "dns-in-detail", thmCode: "dnsindetail", title: "DNS in Detail", minutes: 45,
      summary: "How names like example.com become IP addresses, with real DNS lookups from your browser.",
      objectives: ["Explain what DNS does and the domain hierarchy", "Recognise common record types", "Follow a DNS request from cache to authoritative server"],
      tasks: [
        {
          id: "what", title: "What is DNS?",
          body: `<p>Computers find each other by IP address, like <code>104.16.132.229</code> or <code>2606:4700::6810:84e5</code>, but people remember names. <strong>DNS</strong> (the Domain Name System) is the internet's phone book: it translates a name like <code>example.com</code> into the IP address to connect to.</p>
<p>Almost every connection starts with a DNS lookup, so DNS is also a security battleground. Attackers hijack DNS records or poison caches to send you to fake sites, and defenders watch DNS logs to spot malware "phoning home".</p>`,
          questions: [text("q1", "What does DNS stand for?", ["domain name system"], "D... N... S...", "DNS = Domain Name System.")],
        },
        {
          id: "hierarchy", title: "Domain Hierarchy",
          body: `<p>Domain names are read <strong>right to left</strong>, from general to specific. Take <code>shop.example.co.uk</code>:</p>
<ul>
<li><strong>Root</strong>: the invisible dot at the very end (<code>example.com.</code>). Root servers know where every top-level domain lives.</li>
<li><strong>TLD</strong> (top-level domain): the rightmost part. <em>Generic</em> TLDs (gTLDs) like <code>.com</code>, <code>.org</code>, <code>.net</code> and newer ones like <code>.online</code> or <code>.club</code>. <em>Country-code</em> TLDs (ccTLDs) like <code>.uk</code>, <code>.de</code>, <code>.ca</code>. In <code>.co.uk</code>, <code>.uk</code> is the ccTLD and <code>co</code> is a second level run by the UK registry, so the pair behaves like a country-code suffix.</li>
<li><strong>Second-level domain</strong>: the name you register, like <code>example</code>.</li>
<li><strong>Subdomains</strong>: anything added on the left, like <code>shop</code> or <code>mail</code>. The owner can create as many as they like.</li>
</ul>
<h3>The rules for names</h3>
<p>Each label (the parts between dots) can be up to <strong>63 characters</strong>, and the whole name up to <strong>253 characters</strong>. Hostnames use letters a–z, digits 0–9 and hyphens, but can't start or end with a hyphen. <strong>Underscores and spaces aren't allowed</strong> in hostnames (underscores do appear in some special records, like <code>_dmarc</code>). Names aren't case-sensitive.</p>
<p><strong>Security angle:</strong> attackers register look-alike domains, like <code>examp1e.com</code> or <code>example-login.com</code>, for phishing. Reading domains right to left helps: <code>example.com.evil.net</code> belongs to <code>evil.net</code>!</p>`,
          questions: [
            text("q1", "What is the maximum length of a single label (e.g. a subdomain) in a domain name?", ["63"], "Just under 64.", "Each label can be at most 63 characters.", { mode: "number" }),
            choice("q2", "Which of these characters can NOT be used in a hostname?", ["7", "k", "_ (underscore)", "- (hyphen, in the middle)"], 2, "Letters, digits and hyphens only.", "Underscores aren't valid in hostnames."),
            text("q3", "What is the maximum length of a full domain name?", ["253"], "A little under 255.", "A full domain name can be up to 253 characters.", { mode: "number" }),
            choice("q4", "Who really owns login.bank.com.secure-verify.net?", ["bank.com", "secure-verify.net", "login.bank.com", "The bank"], 1, "Read from the right: TLD, then the registered name.", "The registered domain is secure-verify.net; everything to its left is just a subdomain label."),
          ],
        },
        {
          id: "records", title: "Record Types",
          body: `<p>DNS stores different kinds of <strong>records</strong> for a name:</p>
<table><thead><tr><th scope="col">Record</th><th scope="col">Holds</th><th scope="col">Example value</th></tr></thead><tbody>
<tr><td><strong>A</strong></td><td>IPv4 address</td><td><code>93.184.215.14</code></td></tr>
<tr><td><strong>AAAA</strong></td><td>IPv6 address</td><td><code>2606:4700:4700::1111</code></td></tr>
<tr><td><strong>CNAME</strong></td><td>An alias pointing to another name</td><td><code>www.github.com → github.com</code></td></tr>
<tr><td><strong>MX</strong></td><td>Mail servers for the domain, with a priority (lower number = tried first)</td><td><code>5 gmail-smtp-in.l.google.com</code></td></tr>
<tr><td><strong>TXT</strong></td><td>Free text, often for verification and email security (SPF, DKIM, DMARC)</td><td><code>v=spf1 include:_spf.google.com ~all</code></td></tr>
<tr><td><strong>NS</strong></td><td>The authoritative name servers for the domain</td><td><code>ns1.example-dns.net</code></td></tr>
</tbody></table>`,
          questions: [
            text("q1", "Which record type tells other servers where to deliver a domain's email?", ["mx", "mx record", "mail exchange", "mail exchanger"], "Mail eXchange.", "MX records list the mail servers."),
            text("q2", "Which record type holds an IPv6 address?", ["aaaa", "aaaa record", "quad a"], "Four letters, all the same.", "AAAA holds IPv6; A holds IPv4."),
            text("q3", "Which record type makes one name an alias of another?", ["cname", "cname record", "canonical name"], "C for canonical.", "A CNAME points one name at another (canonical) name."),
          ],
        },
        {
          id: "request", title: "Making A Request",
          lab: "seq-dns",
          body: `<p>What happens when you type <code>www.example.com</code>:</p>
<ol>
<li>Your computer checks its <strong>local cache</strong>. If it looked the name up recently, it already has the answer.</li>
<li>If not, it asks a <strong>recursive resolver</strong>, usually provided by your ISP, or a public one like Cloudflare (1.1.1.1) or Google (8.8.8.8). The resolver also checks its own cache.</li>
<li>On a cache miss, the resolver asks a <strong>root server</strong>, which answers "I don't know www.example.com, but here are the servers for <code>.com</code>."</li>
<li>It asks the <strong>TLD server</strong> for .com, which replies "example.com's authoritative name servers are…"</li>
<li>It asks the <strong>authoritative name server</strong>, the server that actually holds example.com's records, and gets the answer.</li>
<li>The resolver returns the answer to you and caches it.</li>
</ol>
<p>Every record has a <strong>TTL</strong> (Time To Live) in seconds: how long it may be cached before it must be looked up again. Short TTLs make changes spread quickly; long TTLs reduce lookups.</p>
<p>Classic DNS travels unencrypted over UDP port 53, so anyone on the network path can see which sites you look up. <strong>DNS over HTTPS (DoH)</strong> wraps lookups in encrypted HTTPS. The lab in the next task uses it.</p>`,
          questions: [
            text("q1", "Which value specifies how long a DNS record may be cached, in seconds?", ["ttl", "time to live", "time-to-live"], "Same name as the IP header field.", "The TTL (Time To Live) sets caching duration."),
            text("q2", "What type of DNS server is usually provided by your ISP and does the lookups on your behalf?", ["recursive", "recursive resolver", "recursive dns server", "recursive server", "resolver"], "It recursively asks root, TLD and authoritative servers.", "The recursive resolver does the legwork."),
            text("q3", "What type of server holds the actual records for a domain?", ["authoritative", "authoritative name server", "authoritative server", "authoritative dns server", "authoritative nameserver"], "It's the authority for that domain.", "The authoritative name server holds the domain's records."),
          ],
        },
        {
          id: "practical", title: "Practical",
          lab: "dns",
          body: `<p>This lab performs <strong>real DNS lookups</strong> from your browser using DNS-over-HTTPS to Cloudflare or Google. The answers are live from the internet. Look up each of these and answer the questions (they were chosen because their answers rarely change):</p>
<ul><li><code>www.github.com</code>, type <strong>CNAME</strong></li><li><code>gmail.com</code>, type <strong>MX</strong></li><li><code>dns.google</code>, type <strong>A</strong></li><li><code>_dmarc.google.com</code>, type <strong>TXT</strong></li></ul>
<p>The lab also shows the equivalent command you could run yourself: <code>nslookup</code> (Windows/macOS/Linux) or <code>dig</code> (Linux/macOS).</p>`,
          questions: [
            text("q1", "What is the CNAME of www.github.com?", ["github.com", "github.com."], "Look up www.github.com with type CNAME.", "www.github.com is an alias (CNAME) for github.com."),
            text("q2", "What is the priority number of gmail.com's most-preferred MX record (the lowest number)?", ["5"], "Look up gmail.com, type MX; the number before each server is its priority.", "gmail-smtp-in.l.google.com has priority 5; lower numbers are tried first.", { mode: "number" }),
            text("q3", "Give one IPv4 address that dns.google resolves to.", ["8.8.8.8", "8.8.4.4"], "Look up dns.google, type A.", "dns.google resolves to 8.8.8.8 and 8.8.4.4."),
            text("q4", "Look up the TXT record of _dmarc.google.com. What policy value follows p= ?", ["reject"], "The record looks like v=DMARC1; p=…", "Google publishes p=reject: receivers should reject mail that fails DMARC checks."),
          ],
        },
      ],
      recap: ["DNS translates names into IP addresses; read domains right to left (root → TLD → second-level → subdomains).", "Labels ≤ 63 chars, names ≤ 253; letters, digits, hyphens; no underscores in hostnames.", "Records: A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail + priority), TXT (text, SPF/DMARC), NS.", "Lookup: cache → recursive resolver → root → TLD → authoritative; TTL controls caching. DoH encrypts lookups."],
    },
    {
      id: "http-in-detail", thmCode: "httpindetail", title: "HTTP in Detail", minutes: 30,
      summary: "Requests, responses, methods, status codes, headers and cookies, with a real request builder.",
      objectives: ["Explain HTTP vs HTTPS and the parts of a URL", "Pick the right method and read status codes", "Understand headers and cookies"],
      tasks: [
        {
          id: "what", title: "What is HTTP(S)?",
          body: `<p><strong>HTTP</strong> (HyperText Transfer Protocol) is the set of rules browsers and web servers use to exchange web content: HTML, images, videos and data. Tim Berners-Lee and his team created it between 1989 and 1991 alongside the web.</p>
<p><strong>HTTPS</strong> is HTTP over an encrypted <strong>TLS</strong> connection. The <strong>S</strong> stands for <strong>Secure</strong>. Encryption stops people on the network (like on café Wi-Fi) from reading or altering the traffic, and the site's <strong>certificate</strong> proves you're talking to the real server for that domain. The padlock means the connection is encrypted and the certificate is valid. It does <em>not</em> mean the site itself is honest: phishing sites can have padlocks too.</p>`,
          questions: [
            text("q1", "What does HTTP stand for?", ["hypertext transfer protocol", "hyper text transfer protocol"], "H... T... P...", "HTTP = HyperText Transfer Protocol."),
            text("q2", "What does the S in HTTPS stand for?", ["secure"], "Six letters.", "HTTPS = HTTP Secure."),
            choice("q3", "A site shows the padlock icon. What does that guarantee?", ["The site is safe and honest", "The connection is encrypted and the certificate matches the domain", "The site has no malware", "The site is run by a bank"], 1, "Encryption ≠ trustworthiness.", "The padlock covers the connection, not the intentions of whoever runs the site."),
          ],
        },
        {
          id: "reqres", title: "Requests And Responses",
          body: `<p>Everything starts with a <strong>URL</strong> (Uniform Resource Locator):</p>
<pre><code>https://user:pass@shop.example.com:8443/products/view?id=42#reviews
└─┬─┘   └───┬───┘ └──────┬───────┘ └┬─┘└─────┬──────┘ └─┬─┘ └──┬──┘
scheme   user      host/domain     port     path      query  fragment</code></pre>
<p>Scheme (protocol), optional login (rarely used, and a phishing trick), host, port (default 80 for http, 443 for https), path (which resource), query string (<code>?key=value</code> parameters, joined with <code>&amp;</code>) and fragment (<code>#</code> section of the page, never sent to the server).</p>
<p>A minimal request and its response:</p>
<pre><code>GET /products/view?id=42 HTTP/1.1
Host: shop.example.com
User-Agent: Mozilla/5.0 (…)
Accept: text/html

HTTP/1.1 200 OK
Server: nginx
Content-Type: text/html; charset=utf-8
Content-Length: 1532

&lt;!DOCTYPE html&gt;&lt;html&gt;…</code></pre>
<p>The request line is <em>method, path, version</em>. Headers follow, then a blank line, then an optional body. The response starts with <em>version, status code, reason</em>, then headers, a blank line and the body.</p>`,
          questions: [
            text("q1", "Which HTTP version is used in the example above?", ["HTTP/1.1", "1.1", "http 1.1"], "Look at the end of the first line.", "HTTP/1.1 (newer versions HTTP/2 and HTTP/3 also exist)."),
            text("q2", "Which response header tells the browser how much data (in bytes) to expect?", ["content-length", "content length"], "Content-…", "Content-Length gives the body size in bytes."),
            text("q3", "In the URL above, what is the value of the id query parameter?", ["42"], "Look after ?id=", "The query string ?id=42 sets id to 42."),
          ],
        },
        {
          id: "methods", title: "HTTP Methods",
          body: `<p>The <strong>method</strong> says what the client wants to do:</p>
<ul><li><strong>GET</strong>: fetch a resource (view a page, read an article). Shouldn't change anything on the server.</li><li><strong>POST</strong>: submit data to create something (sign up, post a comment, log in).</li><li><strong>PUT</strong>: replace or update a resource (update your profile's email address). <strong>PATCH</strong> updates part of a resource.</li><li><strong>DELETE</strong>: remove a resource (delete an uploaded photo).</li><li><strong>HEAD</strong>: like GET but only the headers. <strong>OPTIONS</strong>: which methods are allowed (browsers use it for CORS preflight).</li></ul>
<p>Never send passwords in a GET query string, because URLs end up in logs, browser history and bookmarks.</p>`,
          questions: [
            text("q1", "Which method would be used to create a new user account?", ["post"], "Submitting data to create something.", "POST creates."),
            text("q2", "Which method would update your email address on your profile?", ["put", "patch"], "Update/replace.", "PUT (or PATCH for a partial update) updates a resource."),
            text("q3", "Which method would remove a picture you've uploaded?", ["delete"], "It's in the name.", "DELETE removes a resource."),
            text("q4", "Which method would be used to view a news article?", ["get"], "Fetch, don't change.", "GET retrieves a resource."),
          ],
        },
        {
          id: "status", title: "HTTP Status Codes",
          body: `<p>The first line of every response carries a three-digit <strong>status code</strong>. The first digit gives the category:</p>
<table><thead><tr><th scope="col">Range</th><th scope="col">Meaning</th><th scope="col">Common codes</th></tr></thead><tbody>
<tr><td>1xx</td><td>Informational</td><td>100 Continue</td></tr>
<tr><td>2xx</td><td>Success</td><td>200 OK, 201 Created, 204 No Content</td></tr>
<tr><td>3xx</td><td>Redirection</td><td>301 Moved Permanently, 302 Found (temporary), 304 Not Modified</td></tr>
<tr><td>4xx</td><td>Client error (the request was wrong)</td><td>400 Bad Request, 401 Unauthorized (you need to log in), 403 Forbidden (logged in or not, you aren't allowed), 404 Not Found, 405 Method Not Allowed</td></tr>
<tr><td>5xx</td><td>Server error (the server failed)</td><td>500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable</td></tr>
</tbody></table>`,
          questions: [
            text("q1", "Which status code might you receive after successfully creating a new blog post?", ["201", "201 created"], "2xx, and it's about creation.", "201 Created."),
            text("q2", "Which status code means the page you asked for doesn't exist?", ["404", "404 not found"], "The famous one.", "404 Not Found."),
            text("q3", "The web server can't reach its database and the application crashes. Which status code is most likely?", ["500", "503", "500 internal server error"], "Server's fault: 5xx, the generic one.", "500 Internal Server Error (503 if it reports being unavailable)."),
            text("q4", "You try to edit your profile without logging in first. Which status code fits best?", ["401", "401 unauthorized", "401 unauthorised"], "4xx: 'you need to authenticate'.", "401 Unauthorized means authentication is required. 403 means you're known but not allowed."),
          ],
        },
        {
          id: "headers", title: "Headers",
          body: `<p><strong>Headers</strong> are extra <code>Name: value</code> lines with information about the request or response.</p>
<h3>Common request headers</h3>
<ul><li><code>Host</code>: which website you want. One server can host many sites on the same IP (virtual hosting).</li><li><code>User-Agent</code>: your browser and OS, like <code>Mozilla/5.0 (Linux; Android 15…) Chrome/…</code>.</li><li><code>Content-Type</code> and <code>Content-Length</code>: what kind of body is being sent, and how big.</li><li><code>Accept</code>, <code>Accept-Encoding</code>: what formats and compression the client understands.</li><li><code>Cookie</code>: cookies being sent back (next task).</li></ul>
<h3>Common response headers</h3>
<ul><li><code>Content-Type</code>: what's being returned (<code>text/html</code>, <code>application/json</code>, <code>image/png</code>).</li><li><code>Set-Cookie</code>: store a cookie. <code>Cache-Control</code>: how long to cache. <code>Server</code>: the web server software (which reveals useful information to attackers).</li><li>Security headers like <code>Strict-Transport-Security</code> (always use HTTPS) and <code>Content-Security-Policy</code> (limit which scripts may run). This app sends a strict CSP itself.</li></ul>`,
          questions: [
            text("q1", "Which request header tells the server which browser is being used?", ["user-agent", "user agent"], "User-…", "User-Agent identifies the client software."),
            text("q2", "Which response header tells the browser what type of data is being returned?", ["content-type", "content type"], "Content-…", "Content-Type gives the media type (e.g. text/html)."),
            text("q3", "Which request header tells the server which website is being requested?", ["host"], "Four letters.", "Host selects the website on a shared server."),
          ],
        },
        {
          id: "cookies", title: "Cookies",
          body: `<p>HTTP is <strong>stateless</strong>: each request stands alone, and the server doesn't remember the previous one. <strong>Cookies</strong> add memory. The server sends a <code>Set-Cookie</code> header, the browser stores the small piece of data, and the browser sends it back in a <code>Cookie</code> header on every later request to that site.</p>
<p>The most important use is the <strong>session cookie</strong>: after you log in, the server gives you a random session token, and that cookie proves who you are on each request. Anyone who steals it can impersonate you (session hijacking), so good sites mark it:</p>
<ul><li><code>HttpOnly</code>: JavaScript can't read it, which limits theft by injected scripts.</li><li><code>Secure</code>: only sent over HTTPS.</li><li><code>SameSite</code>: limits sending it with requests from other sites (defends against CSRF).</li></ul>`,
          questions: [
            text("q1", "Which response header is used to save a cookie in your browser?", ["set-cookie", "set cookie"], "Set-…", "Set-Cookie stores a cookie."),
            choice("q2", "Which cookie attribute stops JavaScript from reading the cookie?", ["Secure", "HttpOnly", "SameSite", "Max-Age"], 1, "HTTP only, no scripts.", "HttpOnly hides the cookie from document.cookie."),
          ],
        },
        {
          id: "making", title: "Making Requests",
          lab: "http",
          body: `<p>Time to send <strong>real requests</strong>. The builder uses your browser's <code>fetch()</code> to contact public test APIs. You choose the method, URL, headers and body, and see the real status, headers and body that come back.</p>
<p><strong>Honest limitations (CORS):</strong> browsers only let a web page read another site's response if that site allows it with CORS headers, and the browser controls some request headers itself (like <code>Host</code>, <code>Cookie</code> and <code>User-Agent</code>). Even then, the page can only read a safe subset of <em>response</em> headers unless the server "exposes" more. That's why this tool is limited to an allow-list of CORS-friendly servers, and why tools like <code>curl</code> or Burp Suite show more. The "Blocked by CORS" preset shows what happens with a server that doesn't allow it.</p>`,
          questions: [
            text("q1", "Send GET https://httpbin.org/get?id=1 . In the JSON body, what is the value of args.id?", ["1"], "httpbin echoes query parameters in the 'args' object.", "httpbin returns \"args\": {\"id\": \"1\"}."),
            text("q2", "Send the 'PUT (update)' preset to jsonplaceholder. What status code comes back?", ["200", "200 ok"], "Send and read the status.", "jsonplaceholder returns 200 OK for the (simulated) update."),
            text("q3", "Send POST https://jsonplaceholder.typicode.com/posts with a JSON body. What status code indicates the (pretend) post was created?", ["201", "201 created"], "Change method to POST and the URL to /posts, add a body, Send.", "201 Created."),
            text("q4", "Send the 'GitHub API' preset. Which response header tells you how many API requests you have left? (starts with x-)", ["x-ratelimit-remaining"], "Look through the response headers for 'ratelimit'.", "GitHub exposes x-ratelimit-remaining (and -limit, -reset) to browser code."),
          ],
        },
      ],
      recap: ["HTTP is the web's request/response protocol; HTTPS adds TLS encryption and certificates (padlock ≠ honest site).", "URL = scheme://host:port/path?query#fragment; requests have method, path, headers, optional body.", "Methods: GET read, POST create, PUT/PATCH update, DELETE remove. Status: 2xx ok, 3xx redirect, 4xx client error, 5xx server error.", "Headers carry metadata (Host, User-Agent, Content-Type); cookies (Set-Cookie → Cookie) add state; protect session cookies with HttpOnly, Secure, SameSite."],
    },
    {
      id: "how-websites-work", thmCode: "howwebsiteswork", title: "How Websites Work", minutes: 25,
      summary: "Front end vs back end, HTML and JavaScript, and two classic mistakes: exposing data and HTML injection.",
      objectives: ["Explain front end vs back end", "Read basic HTML and JavaScript", "Explain sensitive data exposure and HTML injection"],
      tasks: [
        {
          id: "how", title: "How websites work",
          body: `<p>A website has two halves:</p>
<ul><li><strong>Front end</strong> (client side): what your browser downloads and runs: <strong>HTML</strong> (structure and content), <strong>CSS</strong> (appearance) and <strong>JavaScript</strong> (behaviour).</li><li><strong>Back end</strong> (server side): code on the web server (in languages like PHP, Python, JavaScript/Node.js, Java or C#) that handles requests, checks logins, talks to the database and builds responses.</li></ul>
<p>Key security idea: <strong>everything in the front end is visible to and changeable by the user</strong>. Anyone can view the source, edit the HTML or skip the JavaScript checks. So real security checks must happen on the back end.</p>`,
          questions: [
            choice("q1", "Where must security checks (like 'is this user allowed to delete this?') really happen?", ["In the HTML", "In the CSS", "On the back end (server)", "In the browser's address bar"], 2, "Users control their browser.", "Front-end checks can be bypassed; the server must enforce security."),
            text("q2", "Which front-end language describes a page's structure and content?", ["html", "hypertext markup language"], "Four letters.", "HTML = HyperText Markup Language."),
          ],
        },
        {
          id: "html", title: "HTML",
          body: `<p>HTML uses <strong>tags</strong> in angle brackets, usually in pairs (<code>&lt;p&gt;</code> … <code>&lt;/p&gt;</code>), to mark up content:</p>
<pre><code>&lt;!DOCTYPE html&gt;
&lt;html&gt;
  &lt;head&gt;&lt;title&gt;Northwind Bakery&lt;/title&gt;&lt;/head&gt;
  &lt;body&gt;
    &lt;h1&gt;Fresh bread daily&lt;/h1&gt;
    &lt;p id="intro"&gt;Open 7am to 5pm.&lt;/p&gt;
    &lt;img src="loaf.jpg" alt="A sourdough loaf"&gt;
    &lt;a href="/menu"&gt;See the menu&lt;/a&gt;
    &lt;!-- TODO: remove test login admin/admin before launch --&gt;
  &lt;/body&gt;
&lt;/html&gt;</code></pre>
<p><code>&lt;h1&gt;</code> is a main heading, <code>&lt;p&gt;</code> a paragraph, <code>&lt;img&gt;</code> an image, <code>&lt;a&gt;</code> a link. Tags can have <strong>attributes</strong> like <code>id</code>, <code>src</code>, <code>href</code> and <code>alt</code>. <code>&lt;!-- … --&gt;</code> is a comment: not shown on the page, but <em>anyone can read it</em> by viewing the source (<kbd>Ctrl</kbd>+<kbd>U</kbd> on a desktop browser).</p>`,
          questions: [
            text("q1", "Which HTML tag creates a hyperlink?", ["<a>", "a", "<a href>", "anchor"], "One letter, in angle brackets.", "The <a> (anchor) tag with an href attribute creates a link."),
            text("q2", "Which attribute of <img> gives a text description for screen readers?", ["alt"], "Alternative text.", "alt provides alternative text."),
            text("q3", "In the example, what forgotten test login is revealed by the HTML comment? (format user/password)", ["admin/admin", "admin admin", "admin:admin"], "Read the <!-- … --> line.", "The comment leaks admin/admin: a sensitive data exposure."),
          ],
        },
        {
          id: "javascript", title: "JavaScript",
          body: `<p>JavaScript makes pages interactive by changing the page after it loads. It's included with <code>&lt;script&gt;</code> tags, either inline or from a file (<code>&lt;script src="app.js"&gt;&lt;/script&gt;</code>).</p>
<pre><code>&lt;button id="btn"&gt;Show hours&lt;/button&gt;
&lt;p id="hours"&gt;&lt;/p&gt;
&lt;script&gt;
  document.getElementById("btn").addEventListener("click", () =&gt; {
    document.getElementById("hours").textContent = "Open 7am–5pm";
  });
&lt;/script&gt;</code></pre>
<p><code>document.getElementById()</code> finds an element and <code>textContent</code> sets its text. Because JavaScript can rewrite the page and send requests as you, any attacker who manages to get <em>their</em> script into a page (cross-site scripting, XSS) can do the same.</p>`,
          questions: [
            text("q1", "Which HTML tag is used to include JavaScript?", ["<script>", "script"], "It's what actors read.", "<script> includes JavaScript."),
            choice("q2", "What does document.getElementById(\"hours\") do?", ["Deletes the element", "Finds the element whose id is hours", "Loads a new page", "Sets a cookie"], 1, "Get element by id.", "It returns the element with id=\"hours\"."),
          ],
        },
        {
          id: "exposure", title: "Sensitive Data Exposure",
          body: `<p><strong>Sensitive data exposure</strong> happens when a site accidentally reveals information it shouldn't, and the front end is a common place for it:</p>
<ul><li>Comments left in HTML or JavaScript (test passwords, internal URLs, "TODO: fix auth").</li><li>API keys or secrets hard-coded in JavaScript files.</li><li>Hidden form fields or "admin" links that are only hidden with CSS.</li><li>Backup or config files left on the server (<code>/backup.zip</code>, <code>/.env</code>, <code>/.git/</code>).</li></ul>
<p>A tester's first step on any website is to <strong>view the page source</strong> and browse the JavaScript files in the browser's developer tools (<kbd>F12</kbd>). It's free, legal on public pages, and surprisingly effective. The fix is to keep secrets on the server, strip comments from production builds, and never rely on hiding things.</p>`,
          questions: [
            text("q1", "What is the keyboard shortcut to view a page's source in most desktop browsers?", ["ctrl+u", "ctrl u", "control+u", "ctrl-u", "cmd+option+u"], "Ctrl + a letter (think 'Understand').", "Ctrl+U opens view-source (Cmd+Option+U on a Mac)."),
            choice("q2", "Which of these is sensitive data exposure?", ["A page loads slowly", "An API key is written inside a public JavaScript file", "A site uses HTTPS", "A page has a long title"], 1, "Anyone can read front-end files.", "Secrets in client-side code are exposed to everyone."),
          ],
        },
        {
          id: "injection", title: "HTML Injection",
          lab: "html-injection",
          body: `<p><strong>HTML injection</strong> happens when a site takes user input and puts it into a page <em>without neutralising it</em>. If you type <code>&lt;b&gt;Hi&lt;/b&gt;</code> as your name and the page shows <strong>Hi</strong> in bold, the site is treating your input as HTML. An attacker could inject a fake login form or links, and if scripts get through, that becomes cross-site scripting (XSS).</p>
<p>The fix is to never trust user input: <strong>escape</strong> it (turn <code>&lt;</code> into <code>&amp;lt;</code> so it displays as text) or <strong>sanitise</strong> it with a well-tested library that removes anything dangerous. This app escapes everything you type, and sanitises its own lesson text too.</p>
<p>The lab shows the same input rendered two ways. The "unsafe" side interprets your input as HTML, but scripts, event handlers and styles are still stripped, so it can't actually harm you. It's an honest demonstration of the problem, not a working exploit.</p>`,
          questions: [
            text("q1", "In the lab, type <u>test</u>. Does the unsafe preview underline it? (yes/no)", ["yes", "y"], "Try it.", "Yes: the unsafe version interprets your tags as HTML. The safe version shows them as text."),
            choice("q2", "What is the core defence against HTML injection?", ["Longer passwords", "Escaping or sanitising user input before putting it in a page", "Using a bigger server", "Hiding the input box"], 1, "Neutralise the input.", "Escape (or sanitise) all untrusted input."),
          ],
        },
      ],
      recap: ["Front end (HTML/CSS/JS, runs in the browser, fully visible) vs back end (server code, databases).", "HTML uses tags and attributes; comments are hidden on the page but visible in the source (Ctrl+U).", "Never put secrets in front-end code; security checks belong on the server.", "HTML injection/XSS: untrusted input rendered as HTML; fix by escaping or sanitising."],
    },
    {
      id: "putting-it-all-together", thmCode: "puttingitalltogether", title: "Putting it all together", minutes: 15,
      summary: "Follow a request from typing a URL to seeing the page, plus load balancers, CDNs, WAFs and web servers.",
      objectives: ["Order the steps of loading a web page", "Explain load balancers, CDNs, databases and WAFs", "Describe how web servers use virtual hosts and serve static vs dynamic content"],
      tasks: [
        {
          id: "together", title: "Putting It All Together",
          lab: "seq-web",
          body: `<p>Here's what happens when you type <code>https://shop.example.com</code> and press Enter, combining everything so far:</p>
<ol>
<li><strong>DNS</strong>: your device resolves <code>shop.example.com</code> to an IP address (cache → recursive resolver → root → TLD → authoritative).</li>
<li><strong>Routing</strong>: packets travel from your device through your router, your ISP and internet routers to that IP.</li>
<li><strong>TCP</strong>: a three-way handshake to port 443.</li>
<li><strong>TLS</strong>: the server presents its certificate, your browser checks it, and they agree encryption keys.</li>
<li><strong>HTTP</strong>: the browser sends <code>GET / HTTP/1.1</code> with <code>Host: shop.example.com</code>.</li>
<li><strong>Server work</strong>: the web server runs back-end code, which may query a database, and builds the HTML.</li>
<li><strong>Response and rendering</strong>: <code>200 OK</code> plus HTML, which references more files (CSS, JS, images), each fetched with more requests. The browser renders the page.</li>
</ol>`,
          questions: [
            choice("q1", "Which happens FIRST when you visit a website by name?", ["TLS handshake", "DNS lookup", "HTTP GET request", "Rendering"], 1, "You need an IP before you can connect.", "The name must be resolved to an IP before any connection."),
            choice("q2", "Which comes directly after the TCP handshake on an HTTPS site?", ["DNS lookup", "TLS handshake", "Database query", "ARP request"], 1, "Encryption must be set up before HTTP data flows.", "After TCP connects, TLS negotiates encryption, then HTTP flows."),
          ],
        },
        {
          id: "components", title: "Other Components",
          body: `<ul>
<li><strong>Load balancer</strong>: spreads incoming requests across several web servers so no single server is overwhelmed, and stops sending traffic to servers that fail their <em>health checks</em>. Common methods are <em>round-robin</em> (take turns) and <em>least connections</em>.</li>
<li><strong>CDN</strong> (Content Delivery Network): copies static files (images, CSS, JS, video) to servers around the world, so users download from one nearby. Faster, and it absorbs traffic spikes.</li>
<li><strong>Database</strong>: stores the site's data (users, products, orders), queried by the back end, e.g. MySQL, PostgreSQL, MongoDB.</li>
<li><strong>WAF</strong> (Web Application Firewall): sits in front of the web servers and inspects HTTP requests, blocking common attacks (SQL injection and XSS patterns, abusive bots) and rate-limiting floods.</li>
</ul>`,
          questions: [
            text("q1", "What component spreads traffic across several servers and checks their health?", ["load balancer", "a load balancer", "loadbalancer"], "It balances the load.", "A load balancer distributes requests and health-checks servers."),
            text("q2", "What does CDN stand for?", ["content delivery network", "content distribution network"], "C... D... N...", "CDN = Content Delivery Network."),
            text("q3", "Which component inspects web requests and blocks attacks like SQL injection? (abbreviation)", ["waf", "web application firewall"], "A firewall for web applications.", "A WAF (Web Application Firewall)."),
          ],
        },
        {
          id: "servers", title: "How Web Servers Work",
          body: `<p>A <strong>web server</strong> is software that listens for HTTP(S) requests and returns responses. Popular ones: <strong>Apache</strong>, <strong>Nginx</strong>, Microsoft <strong>IIS</strong> and <strong>Node.js</strong> applications.</p>
<ul><li><strong>Document root</strong>: the folder whose files are served, e.g. <code>/var/www/html</code> on Linux (Apache/Nginx) or <code>C:\\inetpub\\wwwroot</code> on Windows IIS.</li><li><strong>Virtual hosts</strong>: one server can host many websites. It reads the request's <code>Host</code> header to decide which site's files to use.</li><li><strong>Static content</strong> never changes per visitor (images, CSS, plain HTML) and is sent as-is. <strong>Dynamic content</strong> is generated per request by back-end code, like your basket or search results.</li></ul>
<p><strong>Security angle:</strong> keep only public files in the document root. A forgotten <code>backup.zip</code> or <code>.git</code> folder there can be downloaded by anyone who guesses the name, which is exactly what directory scanners look for.</p>`,
          questions: [
            text("q1", "What is the default document root for Apache/Nginx on many Linux systems?", ["/var/www/html", "/var/www/html/", "/var/www"], "/var/www/…", "/var/www/html is the common default."),
            text("q2", "Which feature lets one web server host several websites, chosen by the Host header?", ["virtual hosts", "virtual host", "vhosts", "vhost", "virtual hosting"], "Virtual …", "Virtual hosts."),
            choice("q3", "Search results that change for every visitor are an example of…", ["Static content", "Dynamic content", "A CDN", "DNS"], 1, "Generated per request.", "Dynamic content is generated by back-end code for each request."),
          ],
        },
        {
          id: "quiz", title: "Quiz",
          lab: "seq-web",
          body: `<p>Final check: step through the full journey again in the illustration, then answer the ordering question.</p>`,
          questions: [
            choice("q1", "Which order is correct for loading https://example.com?", ["DNS → TCP → TLS → HTTP → render", "TCP → DNS → HTTP → TLS → render", "HTTP → DNS → TCP → TLS → render", "TLS → TCP → DNS → HTTP → render"], 0, "Name, connect, encrypt, ask, show.", "DNS lookup, TCP handshake, TLS handshake, HTTP request/response, then rendering."),
            choice("q2", "Which component would block an SQL injection attempt before it reaches the web server?", ["CDN", "Load balancer", "WAF", "DNS resolver"], 2, "A firewall for web apps.", "A WAF inspects and filters HTTP requests."),
          ],
        },
      ],
      recap: ["Page load: DNS → routing → TCP handshake → TLS → HTTP request → server code (+ database) → response → rendering (+ more requests).", "Load balancers spread traffic and health-check servers; CDNs cache static files near users; WAFs filter malicious requests.", "Web servers (Apache, Nginx, IIS, Node.js) serve a document root and use virtual hosts (Host header).", "Static vs dynamic content; keep secrets and backups out of the document root."],
    },
  ],
  rewind: {
    intro: "Topic Rewind: How The Web Works.",
    questions: [
      text("r1", "Which DNS record type holds an IPv4 address?", ["a", "a record"], "One letter.", "A."),
      text("r2", "Which status code means Forbidden?", ["403"], "4xx.", "403.", { mode: "number" }),
      text("r3", "Which HTTP method submits data to create something?", ["post"], "Four letters.", "POST."),
      choice("r4", "Where should security checks be enforced?", ["Front end", "Back end", "CDN only", "Browser extensions"], 1, "Users control the front end.", "Back end."),
      text("r5", "Which header stores a cookie?", ["set-cookie"], "Set-…", "Set-Cookie."),
      choice("r6", "What reads the Host header to choose which site to serve?", ["DNS", "Virtual hosting on the web server", "The CDN only", "ARP"], 1, "One server, many sites.", "Virtual hosts."),
    ],
  },
};
