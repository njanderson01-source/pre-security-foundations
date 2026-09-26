import type { Module } from "./types";
import { choice, done, text } from "./q";

export const m2: Module = {
  id: "computer",
  title: "Computer Fundamentals",
  summary: "What's inside a computer, the many shapes computers come in, how clients talk to servers, and how virtualisation and the cloud work.",
  rooms: [
    {
      id: "inside-a-computer", thmCode: "insideacomputer", title: "Inside a Computer System", minutes: 45,
      summary: "The core components of a computer and what happens between pressing the power button and seeing your desktop.",
      objectives: ["Name the core hardware components and what each does", "Explain the difference between memory (RAM) and storage", "Put the boot process steps in order"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p>You can't protect something you don't understand. A security guard who doesn't know where the doors, safes and server room are can't guard a building well. Computers are the same: attacks target specific parts (memory, storage, the start-up process), so defenders need a mental map of the machine.</p>
<p>This room builds that map. No jargon overload: just what each part does, how they work together, and how a computer starts up.</p>`,
          questions: [done("Let's get started!")],
        },
        {
          id: "components", title: "Inside a Computer System",
          lab: "component-match",
          body: `<p>Almost every computer (laptop, phone, server, even a smart TV) is built from the same building blocks. Picture a <strong>restaurant kitchen</strong>:</p>
<table><thead><tr><th scope="col">Component</th><th scope="col">What it does</th><th scope="col">In the kitchen</th></tr></thead><tbody>
<tr><td><strong>CPU</strong> (Central Processing Unit)</td><td>Carries out program instructions: calculations, comparisons, decisions. Billions of simple steps per second.</td><td>The chef who does the cooking</td></tr>
<tr><td><strong>RAM</strong> (Random Access Memory)</td><td>Fast, temporary workspace for programs and data in use right now. It's <em>volatile</em>: everything in it disappears when the power goes off.</td><td>The counter space the chef works on</td></tr>
<tr><td><strong>Storage</strong> (SSD or HDD)</td><td>Keeps files, apps and the operating system permanently, even without power. Slower than RAM. SSDs use flash chips; HDDs use spinning magnetic disks.</td><td>The pantry and fridge</td></tr>
<tr><td><strong>Motherboard</strong></td><td>The main circuit board. Every other part plugs into it, and it carries data and power between them.</td><td>The kitchen's layout and hallways</td></tr>
<tr><td><strong>PSU</strong> (Power Supply Unit)</td><td>Converts mains electricity into the steady low voltages the components need. (Laptops and phones add a battery.)</td><td>The gas and electricity supply</td></tr>
<tr><td><strong>GPU</strong> (Graphics Processing Unit)</td><td>Does many simple calculations in parallel. Built for drawing graphics, now also used for AI and password cracking.</td><td>A team of assistants chopping vegetables at once</td></tr>
<tr><td><strong>NIC</strong> (Network Interface Card)</td><td>Connects the computer to a network by cable (Ethernet) or radio (Wi-Fi).</td><td>The order window to the dining room</td></tr>
</tbody></table>
<p>Why RAM <em>and</em> storage? Storage is big and permanent but slow; RAM is small and fast but forgets everything without power. When you open an app, it's copied from storage into RAM so the CPU can work with it quickly.</p>
<p><strong>Security angle:</strong> passwords and encryption keys often sit in RAM while in use, which is why attackers try to read memory. Deleted files can linger on storage, which is why forensics can recover them.</p>
<p>Try the matching exercise below: pair each component with its job.</p>`,
          questions: [
            text("q1", "Which component executes program instructions, the 'brain' of the computer?", ["cpu", "central processing unit", "processor"], "Three letters; the chef in our kitchen.", "The CPU (Central Processing Unit) carries out instructions."),
            choice("q2", "You're writing a document and the power cuts out before you save. Where was the unsaved text, and why is it lost?", ["In storage, because SSDs are volatile", "In RAM, because RAM is volatile and loses its contents without power", "In the PSU", "In the NIC"], 1, "Which component forgets everything when power stops?", "Unsaved work lives in RAM, which is volatile. Saving writes it to storage, which keeps data without power."),
            text("q3", "Which component connects a computer to a network?", ["nic", "network interface card", "network card", "network adapter", "network interface controller"], "Three letters; the order window.", "The NIC (Network Interface Card/Controller) handles wired or wireless network connections."),
          ],
        },
        {
          id: "boot", title: "What Happens When You Press the Start Button?",
          lab: "boot-order",
          body: `<p>Between pressing the power button and seeing a login screen, a computer runs through a careful start-up sequence called <strong>booting</strong>:</p>
<ol>
<li><strong>Power on.</strong> The button signals the PSU, which starts supplying power to the motherboard and components.</li>
<li><strong>Firmware starts.</strong> A small program stored on a chip on the motherboard runs first. On modern PCs this firmware is <strong>UEFI</strong> (Unified Extensible Firmware Interface), which replaced the older <strong>BIOS</strong> (Basic Input/Output System). People still often say "BIOS" for both.</li>
<li><strong>POST (Power-On Self-Test).</strong> The firmware checks that essential hardware (CPU, RAM, storage, graphics) is present and working. If something is wrong, you may hear beeps or see an error.</li>
<li><strong>Choose a boot device.</strong> The firmware walks through its <em>boot order</em> list (internal SSD, USB stick, network…) to find a device with an operating system.</li>
<li><strong>Bootloader.</strong> A small program on that device (for example Windows Boot Manager or GRUB on Linux) loads the operating system's core, the <strong>kernel</strong>, from storage into RAM.</li>
<li><strong>The OS takes over.</strong> The operating system starts its services and drivers and shows you the login screen.</li>
</ol>
<p><strong>Security angle:</strong> if an attacker can tamper with firmware or the bootloader, their code runs <em>before</em> the operating system and its antivirus. Malware of this kind is called a <em>bootkit</em>. UEFI's <strong>Secure Boot</strong> feature helps by only running bootloaders that carry a trusted digital signature. Setting a firmware password and disabling USB booting also stop someone with physical access from booting their own OS to bypass yours.</p>
<p>Use the lab to put the boot steps in the right order.</p>`,
          questions: [
            text("q1", "What is the name of the modern firmware that replaced BIOS on most PCs?", ["uefi", "unified extensible firmware interface"], "Four letters, starts with U.", "UEFI (Unified Extensible Firmware Interface) replaced legacy BIOS."),
            text("q2", "What does POST stand for?", ["power-on self-test", "power on self test", "power-on self test"], "Power-On Self-...", "POST = Power-On Self-Test, the hardware check the firmware runs at start-up."),
            choice("q3", "What is the bootloader's job?", ["To test the RAM", "To load the operating system kernel from storage into RAM", "To supply electricity", "To connect to Wi-Fi"], 1, "It's the step right before the OS takes over.", "The bootloader loads the OS kernel into memory and hands control to it."),
            text("q4", "Which UEFI feature only allows bootloaders with a trusted digital signature to run?", ["secure boot"], "Two words: it makes booting 'secure'.", "Secure Boot checks signatures so tampered bootloaders (bootkits) are refused."),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>You now know the core parts of a computer (CPU, RAM, storage, motherboard, PSU, GPU, NIC) and the boot sequence: power → firmware (UEFI/BIOS) → POST → boot device → bootloader → operating system.</p>
<p>These ideas come back again and again in security: memory attacks, disk forensics, bootkits, hardware theft. Next, you'll see how different mixes of these same parts produce very different kinds of computers.</p>`,
          questions: [done("I'm ready to discover the different types of computers!")],
        },
      ],
      recap: ["CPU executes instructions; RAM is fast volatile working memory; storage (SSD/HDD) keeps data without power.", "The motherboard connects everything; the PSU powers it; the GPU does parallel maths; the NIC connects to networks.", "Boot: power → UEFI/BIOS firmware → POST → boot device → bootloader loads the kernel → OS.", "Secure Boot and firmware passwords protect the start-up process from tampering."],
    },
    {
      id: "computer-types", thmCode: "computertypes", title: "Computer Types", minutes: 30,
      summary: "From laptops and servers to the tiny computers hidden in coffee machines and cars.",
      objectives: ["Recognise personal computers, servers, mobile, embedded and IoT devices", "Explain why computers are specialised for different jobs", "Explain why every one of them needs security"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p>When you hear "computer", you probably picture a laptop. But the same building blocks you just learned about (CPU, memory, storage, networking) are inside your phone, your car, your router, a supermarket's card reader and the huge machines that run websites.</p>
<p>Each is tuned for a job: a phone for battery life, a server for running non-stop, a thermostat for being tiny and cheap. Attackers don't care what shape a computer is. If it runs code and connects to a network, it can be attacked.</p>`,
          questions: [done("Let's go hunting for hidden computers.")],
        },
        {
          id: "hidden-1", title: "Hidden Computers, Part 1: At Home and Work",
          body: `<p>Follow Maya through a normal Monday and count the computers.</p>
<ul>
<li><strong>Smartphone</strong> (07:00). The alarm rings. Her phone is a complete computer: CPU, RAM, flash storage, radios for Wi-Fi, cellular and Bluetooth, a battery, and an operating system (Android or iOS).</li>
<li><strong>Smart speaker and thermostat</strong> (07:15). Both are <strong>IoT</strong> (Internet of Things) devices: small computers with sensors that connect to the internet. They often run a stripped-down version of Linux.</li>
<li><strong>Laptop</strong> (09:00). A <strong>personal computer</strong> built for one person at a time, balancing performance, battery and portability. A <strong>desktop</strong> or <strong>workstation</strong> is the same idea without the battery, and can have more power and cooling.</li>
<li><strong>Servers</strong> (09:05). When she opens her work email, her laptop talks to a <strong>server</strong>: a computer that provides a service to many users over a network. Servers usually have no screen, sit in racks in a data centre, and have redundant power supplies and storage so they can run 24/7.</li>
</ul>`,
          questions: [
            choice("q1", "What makes a server different from a personal laptop?", ["It can't connect to networks", "It provides services to many users over a network and is built to run continuously", "It has no CPU", "It only runs games"], 1, "Think about who uses it and for how long.", "Servers serve many clients, typically headless (no screen), with redundant parts for 24/7 operation."),
            text("q2", "What's the term for everyday objects (like thermostats and speakers) that contain small computers connected to the internet?", ["internet of things", "iot"], "Three letters: the I... of T...", "IoT = Internet of Things."),
          ],
        },
        {
          id: "hidden-2", title: "Hidden Computers, Part 2: Around Town",
          body: `<ul>
<li><strong>Embedded systems</strong> (12:30). The coffee machine, the microwave and the car's braking system each contain an <strong>embedded</strong> computer: a small, dedicated computer built into a larger device to do one job. They often use a <em>microcontroller</em>, a whole tiny computer on a single chip.</li>
<li><strong>Payment terminal and ATM</strong> (12:35). Specialised computers that handle money. They're popular targets, and skimmers are fake parts attackers fit to them.</li>
<li><strong>Industrial control systems</strong> (15:00). Traffic lights, water treatment and factory robots are run by computers such as <strong>PLCs</strong> (Programmable Logic Controllers). Attacks here can have physical consequences.</li>
<li><strong>Mainframes and supercomputers</strong> (evening). Banks and airlines still use <strong>mainframes</strong> for huge volumes of reliable transactions. <strong>Supercomputers</strong> combine thousands of processors for scientific work like weather forecasting.</li>
</ul>
<p>By bedtime Maya has used dozens of computers without thinking about most of them.</p>`,
          questions: [
            text("q1", "What do we call a small, dedicated computer built into a larger device to do one specific job (like in a microwave)?", ["embedded system", "embedded computer", "embedded", "embedded device"], "It's 'built in', or embedded.", "Embedded systems are dedicated computers inside other devices."),
            choice("q2", "Which type of computer is known for processing enormous volumes of reliable transactions for banks and airlines?", ["Smartwatch", "Mainframe", "Games console", "Thermostat"], 1, "Big iron.", "Mainframes are designed for massive, reliable transaction processing."),
          ],
        },
        {
          id: "flavours", title: "Why Computers Come in Different Flavours",
          body: `<p>Designers make trade-offs between <strong>performance, power use, size, cost and reliability</strong>:</p>
<ul><li>A phone favours low power (battery) and small size.</li><li>A server favours reliability and throughput: error-correcting (ECC) memory, spare disks, remote management.</li><li>An embedded controller favours low cost and doing one job predictably for years.</li><li>A gaming PC favours raw GPU performance.</li></ul>
<p><strong>Security angle:</strong> small and cheap devices often get the least security attention. They ship with default passwords, rarely get updates and are forgotten once installed. That's why IoT devices are frequently hijacked into <em>botnets</em>. The 2016 Mirai botnet grew to hundreds of thousands of cameras and routers mostly by trying factory-default passwords.</p>`,
          questions: [
            choice("q1", "Why are many IoT devices easy targets for attackers?", ["They have more RAM than servers", "They often ship with default passwords and rarely receive updates", "They can't connect to the internet", "They use too much electricity"], 1, "Think of the Mirai botnet.", "Default credentials and missing updates make many IoT devices easy to take over."),
          ],
        },
        {
          id: "summary", title: "Summary",
          body: `<p>Computers range from mainframes and servers through personal computers and phones to embedded, IoT and industrial controllers. They share the same building blocks but are specialised for different trade-offs. Every one of them runs code, and many connect to networks, so every one of them needs securing.</p>`,
          questions: [done("On to client-server basics!")],
        },
      ],
      recap: ["Personal computers (desktop, laptop, workstation), mobile devices, servers, mainframes and supercomputers.", "Embedded systems and IoT devices are small dedicated computers inside everyday things; PLCs run industrial processes.", "Designs trade off performance, power, size, cost and reliability.", "Cheap connected devices are often insecure (default passwords, no updates), as the Mirai botnet showed."],
    },
    {
      id: "client-server-basics", thmCode: "clientserverbasics", title: "Client-Server Basics", minutes: 60,
      summary: "How one computer asks and another answers: the model behind the web, email, apps and games.",
      objectives: ["Define client, server, request and response", "Explain why servers listen on ports", "Send a real HTTP request and read the response"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p>Almost everything you do online follows one pattern: a <strong>client</strong> asks for something, and a <strong>server</strong> provides it. Your browser asks a web server for a page. Your email app asks a mail server for new messages. A game asks a game server where the other players are.</p>
<p>Understanding this pattern is essential for security, because attackers either pretend to be a client (sending malicious requests) or target the server that holds the data.</p>`,
          questions: [done("Let's see how it works.")],
        },
        {
          id: "library", title: "The Library Desk",
          lab: "seq-client-server",
          body: `<p>Imagine a library with a closed stack. You (the <strong>client</strong>) go to the desk and fill in a request slip: "Book: <em>Networking for Beginners</em>". A librarian (the <strong>server</strong>) checks the catalogue, fetches the book and hands it back (the <strong>response</strong>). If the book doesn't exist, you get a note saying so instead. That's an error response.</p>
<ul>
<li><strong>Client</strong>: the program that starts the conversation and makes requests (a browser, an app).</li>
<li><strong>Server</strong>: the program (and the machine running it) that waits for requests and answers them. One server serves many clients.</li>
<li><strong>Request</strong> and <strong>response</strong>: the messages exchanged. Both sides must follow the same rules, a <strong>protocol</strong>, such as HTTP for the web.</li>
</ul>
<p>The desk has a fixed spot so people know where to go. Servers are the same: they have an address (an <strong>IP address</strong>, found through a name via DNS) and they <em>listen</em> on a numbered <strong>port</strong> for each service: 80 for HTTP, 443 for HTTPS, 25 for sending email between mail servers.</p>
<p>The step-through below shows one request and response, message by message.</p>`,
          questions: [
            text("q1", "In the client-server model, which side starts the conversation by sending a request?", ["client", "the client"], "You at the library desk.", "The client initiates; the server listens and responds."),
            text("q2", "What do we call the agreed set of rules both sides follow when communicating (HTTP is one)?", ["protocol", "a protocol"], "Diplomats follow one too.", "A protocol defines the format and order of messages."),
            text("q3", "Which port number does a web server normally listen on for HTTPS?", ["443"], "HTTP is 80; HTTPS is a three-digit number starting with 4.", "HTTPS uses TCP port 443 by default; plain HTTP uses port 80.", { mode: "number" }),
          ],
        },
        {
          id: "practice", title: "Web Communication in Practice",
          lab: "http",
          body: `<p>Let's make it real. The tool below sends <strong>real HTTP requests</strong> from your browser to public test servers and shows exactly what came back: the <strong>status code</strong> (did it work?), the <strong>headers</strong> (information about the response) and the <strong>body</strong> (the content).</p>
<ol><li>Pick the preset <em>GET a page of JSON</em> and press <strong>Send</strong>. You're the client; httpbin.org is the server. Look at the status code.</li><li>Try the <em>404 Not Found</em> preset. That's the server's way of saying "no such book".</li></ol>
<p>Browsers protect you with a rule called <strong>CORS</strong>: a page may only read responses from other websites if those sites allow it. That's why this tool only works with a short list of servers that do.</p>`,
          questions: [
            text("q1", "Send the 'GET a page of JSON' preset. What status code does the server return?", ["200", "200 ok"], "Success codes are in the 200s. Use the Send button in the lab.", "200 OK means the request succeeded."),
            text("q2", "Send the '500 Server Error' preset. What does the 5 at the start of a 5xx code tell you about who is at fault?", ["server", "the server", "server error", "server side", "the server is at fault", "server fault", "the servers fault"], "4xx = client's fault; 5xx = …", "5xx codes mean the server failed to handle a valid request."),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>Clients send requests, servers send responses, and protocols define the rules. Servers wait at an address and a port. You sent real requests and read real status codes. You'll dig much deeper into HTTP in the <em>How The Web Works</em> module.</p>
<p><strong>Security angle:</strong> a server must never trust a client blindly. Anyone can craft a request with any content, as you just did. Checking every request (who's asking, and is it allowed and well-formed?) is the foundation of web security.</p>`,
          questions: [done("On to virtualisation!")],
        },
      ],
      recap: ["The client initiates requests; the server listens and responds, serving many clients.", "Protocols (like HTTP) are the shared rules; servers listen on ports (80 HTTP, 443 HTTPS).", "Status codes summarise the result: 2xx success, 4xx client error, 5xx server error.", "Servers must validate every request: clients can send anything."],
    },
    {
      id: "virtualisation-basics", thmCode: "virtualisationbasics", title: "Virtualisation Basics", minutes: 30,
      summary: "Run many isolated computers on one physical machine, and why that's great for efficiency and for security labs.",
      objectives: ["Explain what a virtual machine and a hypervisor are", "Compare type 1 and type 2 hypervisors", "Describe snapshots and why isolation matters for security"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p>Physical servers used to run one operating system each, and most sat idle most of the time. <strong>Virtualisation</strong> changed that. Software lets one physical computer act like many separate computers, each with its own operating system. Today it powers data centres, the cloud, and safe practice labs (including many cyber security training labs).</p>`,
          questions: [done("Let's virtualise.")],
        },
        {
          id: "overview", title: "Virtualisation Overview",
          body: `<p>A <strong>virtual machine (VM)</strong> is a software-based computer. It has virtual CPUs, virtual RAM, a virtual disk (really just a big file) and a virtual network card, and it runs a normal operating system called the <strong>guest</strong>. The real hardware underneath is the <strong>host</strong>.</p>
<p>Think of an apartment building: one building (the physical server), many apartments (VMs). Each has its own locked door, rooms and address. Residents don't see into each other's homes, but they share the building's foundations, water and power.</p>
<h3>Why organisations use it</h3>
<ul><li><strong>Efficiency:</strong> several lightly used servers become VMs on one machine, saving hardware, power and space.</li><li><strong>Isolation:</strong> a crash or infection in one VM doesn't directly affect the others.</li><li><strong>Flexibility:</strong> VMs can be created in minutes, copied, moved between hosts and deleted.</li><li><strong>Testing:</strong> try updates or open suspicious files in a VM without risking your real computer.</li></ul>`,
          questions: [
            text("q1", "What do we call the operating system running inside a virtual machine?", ["guest", "guest os", "guest operating system", "the guest"], "The physical machine is the host; the VM's OS is the…", "The OS inside a VM is the guest; the physical machine is the host."),
            choice("q2", "Which is a key security benefit of virtualisation?", ["VMs never need updates", "Isolation: a problem in one VM doesn't directly spread to the others", "VMs make passwords unnecessary", "VMs can't be hacked"], 1, "Separate apartments.", "Isolation contains failures and infections, though VMs still need patching and hardening."),
          ],
        },
        {
          id: "components", title: "Virtualisation Components",
          body: `<p>The software that creates and runs VMs is the <strong>hypervisor</strong> (also called a Virtual Machine Monitor). It shares out the real CPU, memory, storage and network between VMs and keeps them apart.</p>
<table><thead><tr><th scope="col">Type</th><th scope="col">Runs on</th><th scope="col">Examples</th><th scope="col">Typical use</th></tr></thead><tbody>
<tr><td><strong>Type 1</strong> ("bare-metal")</td><td>Directly on the hardware, with no normal OS underneath</td><td>VMware ESXi, Microsoft Hyper-V, KVM, Xen</td><td>Data centres and the cloud</td></tr>
<tr><td><strong>Type 2</strong> ("hosted")</td><td>As an app on top of a normal OS</td><td>Oracle VirtualBox, VMware Workstation, Parallels</td><td>Your laptop: labs and testing</td></tr>
</tbody></table>
<p>Type 1 is faster and more secure because there's less software in between. Type 2 is easy to install on your own computer.</p>
<p><strong>Containers</strong> (for example Docker) are a lighter relative. Instead of each having a full operating system, containers share the host's OS kernel and only package the app and its files. They start in seconds, but their isolation is weaker than a VM's because they share that kernel.</p>`,
          questions: [
            text("q1", "What is the software that creates and manages virtual machines called?", ["hypervisor", "a hypervisor", "virtual machine monitor", "vmm"], "It supervises the 'supervisors' (the guest OSes).", "The hypervisor (VMM) allocates hardware to VMs and isolates them."),
            choice("q2", "VirtualBox installed as an app on your Windows laptop is an example of…", ["A type 1 (bare-metal) hypervisor", "A type 2 (hosted) hypervisor", "A container", "A mainframe"], 1, "Is there a normal OS underneath it?", "VirtualBox runs on top of a host OS, so it's a type 2 (hosted) hypervisor."),
            choice("q3", "What do containers share with the host that full VMs don't?", ["The keyboard", "The operating system kernel", "Nothing at all", "The internet connection only"], 1, "That's why they're lighter.", "Containers share the host kernel, which makes them light but less isolated than VMs."),
          ],
        },
        {
          id: "managing", title: "Managing Virtual Machines",
          body: `<p>Everyday VM management:</p>
<ul><li><strong>Create</strong>: choose how many virtual CPUs, how much RAM and disk, then install a guest OS from an installer image (an ISO file).</li><li><strong>Start, pause, stop</strong>: like a physical power button, but instant.</li><li><strong>Snapshot</strong>: save the VM's exact state at a moment in time. If something goes wrong (a bad update, malware), you <em>revert</em> to the snapshot and it's as if nothing happened.</li><li><strong>Clone and template</strong>: copy a prepared VM to create many identical ones.</li><li><strong>Networking modes</strong>: <em>NAT</em> (the VM reaches the internet through the host), <em>bridged</em> (the VM appears as its own device on your network) or <em>host-only/internal</em> (isolated from the internet, ideal for malware analysis).</li></ul>
<p><strong>Security angle:</strong> analysts open malware inside an isolated VM, watch what it does, then revert to a clean snapshot. On the other side, a rare but serious bug called <em>VM escape</em> lets code break out of a guest into the host, so hypervisors must be patched promptly.</p>`,
          questions: [
            text("q1", "What VM feature saves its exact state so you can roll back later?", ["snapshot", "snapshots", "a snapshot"], "Like a photo of the machine at one moment.", "Snapshots capture a VM's state so you can revert to it."),
            choice("q2", "Which networking mode is best for analysing malware safely?", ["Bridged, so it can reach everything", "Host-only/internal, isolated from the internet and your real network", "NAT with all ports open", "Whatever is default"], 1, "Keep the malware in its cage.", "An isolated (host-only/internal) network stops malware reaching the internet or your LAN."),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>Virtualisation lets one physical host run many isolated guests through a hypervisor. Type 1 runs on bare metal and type 2 runs on top of an OS. Containers share the host kernel. Snapshots and isolated networks make VMs the standard tool for safe security labs. Next, you'll see how the cloud rents out virtualised computing to anyone.</p>`,
          questions: [done("On to cloud computing!")],
        },
      ],
      recap: ["A VM is a software computer (guest) running on a physical host.", "The hypervisor allocates hardware and isolates VMs: type 1 bare-metal (ESXi, Hyper-V, KVM), type 2 hosted (VirtualBox).", "Containers share the host kernel: lighter, less isolated.", "Snapshots and isolated networks make VMs ideal for testing and malware analysis; patch hypervisors against VM escape."],
    },
    {
      id: "cloud-computing-fundamentals", thmCode: "cloudcomputingfundamentals", title: "Cloud Computing Fundamentals", minutes: 30,
      summary: "Renting computing power over the internet: service models, deployment models and who is responsible for security.",
      objectives: ["Define cloud computing and its main benefits", "Tell IaaS, PaaS and SaaS apart", "Explain the shared responsibility model"],
      tasks: [
        {
          id: "intro", title: "Introduction",
          body: `<p>Building a data centre means buying servers, cooling, power and staff before you've served a single customer. <strong>Cloud computing</strong> flips this. You rent computing resources (servers, storage, databases, apps) over the internet, when you need them, and pay for what you use. Big providers include Amazon Web Services (AWS), Microsoft Azure and Google Cloud.</p>`,
          questions: [done("Let's go to the cloud.")],
        },
        {
          id: "overview", title: "Cloud Computing Overview",
          body: `<p>"The cloud" is simply someone else's data centres, full of virtualised servers, offered as a service. Key characteristics:</p>
<ul><li><strong>On-demand self-service</strong>: create a server in minutes through a website or API, with no purchase orders.</li><li><strong>Scalability and elasticity</strong>: add capacity when traffic spikes and remove it when it drops.</li><li><strong>Pay-as-you-go</strong>: a running cost instead of a big upfront purchase.</li><li><strong>Global reach and resilience</strong>: run in several regions so one failure doesn't take you offline.</li></ul>
<h3>Service models: how much do you manage?</h3>
<table><thead><tr><th scope="col">Model</th><th scope="col">Provider gives you</th><th scope="col">You manage</th><th scope="col">Example</th></tr></thead><tbody>
<tr><td><strong>IaaS</strong> (Infrastructure as a Service)</td><td>Virtual machines, storage, networks</td><td>The OS, patches, apps, data</td><td>AWS EC2, Azure Virtual Machines</td></tr>
<tr><td><strong>PaaS</strong> (Platform as a Service)</td><td>A ready platform to run your code</td><td>Your app and data</td><td>Google App Engine, Heroku</td></tr>
<tr><td><strong>SaaS</strong> (Software as a Service)</td><td>A finished application</td><td>Your data, users and settings</td><td>Gmail, Microsoft 365</td></tr>
</tbody></table>
<p>A pizza comparison: IaaS is renting a kitchen, PaaS is buying a take-and-bake pizza, and SaaS is eating out.</p>
<h3>Deployment models</h3>
<p><strong>Public cloud</strong> (shared provider infrastructure), <strong>private cloud</strong> (dedicated to one organisation), and <strong>hybrid</strong> (a mix, for example sensitive data on-premises and web front-ends in the public cloud).</p>`,
          questions: [
            choice("q1", "A company rents virtual machines and installs and patches the operating systems itself. Which service model is this?", ["SaaS", "PaaS", "IaaS", "On-premises"], 2, "They get raw infrastructure.", "Renting VMs where you manage the OS is Infrastructure as a Service."),
            text("q2", "Which service model describes Gmail: a finished application you just log in to and use?", ["saas", "software as a service"], "Four letters: S..S", "SaaS = Software as a Service."),
            text("q3", "What's the name for a deployment that combines public cloud with private/on-premises infrastructure?", ["hybrid", "hybrid cloud"], "A mix, like a hybrid car.", "A hybrid cloud mixes public and private infrastructure."),
          ],
        },
        {
          id: "deploying", title: "Deploying a Cloud Instance",
          body: `<p>A virtual server in the cloud is called an <strong>instance</strong>. Launching one usually involves:</p>
<ol><li>Choose a <strong>region</strong> (where in the world it runs).</li><li>Choose an <strong>image</strong>: the OS template, like Ubuntu Linux or Windows Server.</li><li>Choose an <strong>instance size</strong>: how many virtual CPUs and how much RAM.</li><li>Configure <strong>networking and firewall rules</strong> (often called <em>security groups</em>). For example, allow port 443 from anywhere but SSH (22) only from your own IP.</li><li>Set up <strong>access</strong>: usually an SSH key pair instead of a password.</li><li>Launch, get a public IP address, connect.</li></ol>
<h3>The shared responsibility model</h3>
<p>Security in the cloud is split. The provider secures the <strong>cloud itself</strong>: buildings, hardware, hypervisors, their network. You secure what you put <strong>in the cloud</strong>: your data, user accounts and passwords, OS patches (for IaaS) and firewall settings. Many real cloud breaches weren't the provider being hacked. They were customer mistakes, like a storage bucket accidentally set to public or an admin account without multi-factor authentication.</p>`,
          questions: [
            text("q1", "What is a virtual server in the cloud usually called?", ["instance", "an instance", "cloud instance", "virtual machine", "vm"], "You 'launch an ___'.", "Cloud virtual servers are called instances (they are VMs)."),
            choice("q2", "Under the shared responsibility model, who is responsible for a storage bucket that you accidentally made public?", ["The cloud provider", "You, the customer", "Nobody", "The internet service provider"], 1, "Security IN the cloud vs security OF the cloud.", "Configuration of your resources and data is the customer's responsibility."),
          ],
        },
        {
          id: "conclusion", title: "Conclusion",
          body: `<p>The cloud rents out virtualised computing on demand. IaaS, PaaS and SaaS differ in how much you manage; public, private and hybrid describe where it runs. Security is shared: the provider protects the platform, and you protect your configuration, identities and data.</p>`,
          questions: [done("Module rooms complete: time for the Topic Rewind!")],
        },
      ],
      recap: ["Cloud = on-demand, scalable, pay-as-you-go computing over the internet (AWS, Azure, Google Cloud).", "IaaS (you manage the OS up), PaaS (you manage the app), SaaS (you use the finished app).", "Public, private and hybrid deployment models.", "Shared responsibility: the provider secures the cloud; you secure what you put in it (config, data, accounts)."],
    },
  ],
  rewind: {
    intro: "Topic Rewind: Computer Fundamentals. Mixed questions from all five rooms.",
    questions: [
      choice("r1", "Which component is volatile, losing its contents when power is removed?", ["SSD", "HDD", "RAM", "Motherboard"], 2, "The chef's counter.", "RAM is volatile."),
      text("r2", "Which step of booting checks that the hardware works?", ["post", "power-on self-test", "power on self test"], "Four letters.", "POST."),
      choice("r3", "A smart thermostat is an example of…", ["A mainframe", "An IoT device", "A type 1 hypervisor", "SaaS"], 1, "Internet of…", "IoT device."),
      text("r4", "In the client-server model, which side listens on a port and responds?", ["server", "the server"], "Not the client.", "The server."),
      choice("r5", "Which hypervisor type runs directly on the hardware?", ["Type 1", "Type 2", "Type 3", "Containers"], 0, "Bare metal.", "Type 1 (bare-metal)."),
      choice("r6", "Microsoft 365 is an example of which cloud model?", ["IaaS", "PaaS", "SaaS", "Private cloud"], 2, "A finished app.", "SaaS."),
    ],
  },
};
