/* All site content lives here. Edit this file to update the portfolio. */
window.SITE = {
  name: 'Christopher Umechukwu',
  short: 'Christopher U.',
  role: 'Software Engineer',
  location: 'Lagos, Nigeria',
  email: 'chrisumechukwu@gmail.com',
  github: 'https://github.com/Chrisbankz0',
  linkedin: 'https://linkedin.com/in/chris-umechukwu',
  whatsapp: '2347061446572', // international format, no + or spaces
  whatsappText: 'Hi Christopher, I found your portfolio and would like to talk.',
  resume: 'assets/Christopher-Umechukwu-CV.pdf',
  // Create a form at https://formspree.io and paste its ID here (the part after /f/).
  formspreeId: 'YOUR_FORM_ID',
  cities: ['New York', 'London', 'Tokyo', 'Lagos', 'Paris', 'Dubai', 'Toronto', 'Remote'],
  stats: { years: '2 yrs', shipped: '5' },

  legs: [
    {
      when: 'Jul 2026 — Now', where: 'Remote', now: true,
      title: 'Technical Product Manager Intern · Bleeq',
      note: 'Turning user feedback into prioritised work for Bleeq’s TypeScript/Next.js product: triaging reported issues, working with engineers on fixes, and testing and shipping updates to production.'
    },
    {
      when: 'Apr 2026 — Now', where: 'Remote', now: true,
      title: 'Open Source Contributor · Stellar / Soroban',
      note: 'Soroban smart contracts for Harvest Finance, RemitWise, PetAd and Revora: admin-rotation safety flows and a contributor tiering system.'
    },
    {
      when: 'Nov 2025 — Nov 2026', where: 'Lagos', now: false,
      title: 'Software Engineering Programme · Semicolon Africa',
      note: 'Completed a one-year, project-based programme building full-stack apps in Java/Spring Boot, Python/FastAPI and PHP/Laravel. Implemented all 23 GoF design patterns.'
    },
    {
      when: 'Expected 2028', where: 'Online', now: false,
      title: 'Business Management · Miva Open University',
      note: 'Degree in progress, after completing the JUPEB pre-degree programme.'
    }
  ],

  skills: [
    { name: 'Frontend', tools: 'TypeScript · Next.js · React', pct: 85 },
    { name: 'Backend', tools: 'Spring Boot · FastAPI · Laravel', pct: 80 },
    { name: 'Architecture', tools: 'REST · SOLID · Design patterns', pct: 75 },
    { name: 'Smart contracts', tools: 'Soroban · Stellar', pct: 60 }
  ],

  projects: [
    {
      slug: 'gravity-blocks', code: 'CU-101', year: '2026', status: 'flight',
      name: 'Gravity Blocks', role: 'Game designer & developer',
      summary: 'An original 8×8 block puzzle with a twist: after a line clears, blocks fall, and every fall can set off a chain reaction.',
      route: ['Static puzzle', 'Chain reactions'],
      fields: { time: 'In development', crew: 'Solo', stack: 'HTML5 Canvas · JavaScript' },
      live: '', repo: '',
      shot: { type: 'image', src: 'assets/shots/gravity-blocks.png', url: 'gravity-blocks · prototype', caption: 'Playable prototype running in the browser' },
      stages: [
        { phase: 'Pre-flight', title: 'The problem', body: 'Most block puzzles go still once a line clears: you place, you clear, and the board just waits. I wanted every clear to have a consequence you could plan for.' },
        { phase: 'Route planning', title: 'The approach', body: 'Add gravity. After each clear the remaining blocks fall, which can complete new lines and trigger chains. I designed two rules to test against each other:', list: ['Clusters: blocks of the same colour stick together and fall as one piece.', 'Classic: every block falls on its own.'] },
        { phase: 'In flight', title: 'The build', body: 'A single-file HTML5 canvas prototype with an Endless mode and 15 levels, each with its own goal: clear lines, build chains, collect gems or gold, or hit a target score.' },
        { phase: 'Landing', title: 'Next stop: the App Store', body: 'The prototype is playable now. Next come playtesting the two gravity rules, polishing the art and preparing the iOS build for release.' }
      ],
      facts: [
        { k: 'Levels', v: '15', d: 'Goal-based levels, plus an Endless mode.' },
        { k: 'Gravity rules', v: '2', d: 'Clusters and Classic, built so they can be playtested against each other.' },
        { k: 'Board', v: '8×8', d: 'Small enough to read fast, big enough for long chains.' }
      ]
    },
    {
      slug: 'shoot-rps', code: 'CU-102', year: '2026', status: 'landed',
      name: 'Shoot RPS', role: 'Solo developer',
      summary: 'Rock, paper, scissors grown into a real online game: live matchmaking, friends, tournaments and a global leaderboard.',
      route: ['Playground game', 'Live multiplayer'],
      fields: { time: '2026', crew: 'Solo', stack: 'JavaScript · Firebase · PeerJS · Vercel' },
      live: 'https://shoot-rps.vercel.app', repo: 'https://github.com/Chrisbankz0/rock-paper-scissors',
      shot: { type: 'image', src: 'assets/shots/shoot-rps.png', url: 'shoot-rps.vercel.app', caption: 'Live at shoot-rps.vercel.app' },
      stages: [
        { phase: 'Pre-flight', title: 'The problem', body: 'Everyone knows rock, paper, scissors, but online versions are usually one-screen toys against a computer. I wanted it to feel like a real competitive game you’d come back to.' },
        { phase: 'Route planning', title: 'The approach', body: 'Peer-to-peer matches with PeerJS keep games fast. Firebase Firestore handles everything that has to persist: players, the leaderboard, friends and daily stats.' },
        { phase: 'In flight', title: 'The build', body: 'One HTML file grew into a full game:', list: ['Random matchmaking, friend challenges and mutual friends lists', 'Blitz, Mind Games and Tournament modes, plus daily missions', 'Push notifications through a Vercel serverless function', 'Five languages, and an admin page for reports and bans'] },
        { phase: 'Landing', title: 'The outcome', body: 'Live on Vercel and GitHub Pages, installable as an app (PWA), and shipped one feature at a time with every push going straight to production.' }
      ],
      facts: [
        { k: 'Languages', v: '5', d: 'The game is translated into five languages.' },
        { k: 'Game modes', v: '3+', d: 'Blitz, Mind Games and Tournament, plus classic and daily missions.' },
        { k: 'Deploys', v: '2', d: 'Every push ships to both Vercel and GitHub Pages.' }
      ]
    },
    {
      slug: 'weather', code: 'CU-103', year: '2026', status: 'landed',
      name: 'Weather', role: 'Full-stack developer',
      summary: 'A clean weather app: search any place on Earth, check today’s conditions and compare locations side by side.',
      route: ['Cluttered forecasts', 'Weather at a glance'],
      fields: { time: '2026', crew: 'Solo', stack: 'Firebase · WeatherAPI · Geoapify' },
      live: 'https://chris-weather.bleeq.app', repo: '',
      shot: { type: 'image', src: 'assets/shots/weather.png', url: 'chris-weather.bleeq.app', caption: 'Live at chris-weather.bleeq.app, showing the forecast for Lagos' },
      stages: [
        { phase: 'Pre-flight', title: 'The problem', body: 'Weather sites bury the one thing you want under ads and noise, and comparing two cities means juggling tabs.' },
        { phase: 'Route planning', title: 'The approach', body: 'Show your location the moment the app opens, put the answer to “do I need an umbrella?” up front, and keep a Compare view for checking places side by side.' },
        { phase: 'In flight', title: 'The build', body: 'Weather data comes from WeatherAPI.com and place search from Geoapify (OpenStreetMap). Firebase Authentication handles sign-in and Firestore stores saved places. The app includes:', list: ['Current conditions with a plain-language tip, like “take an umbrella”', 'A 12-hour forecast and a 3-day forecast with chance of rain', 'Today’s details: feels-like, humidity and wind', '°C/°F switch, light/dark theme, saving places and sharing'] },
        { phase: 'Landing', title: 'The outcome', body: 'Deployed on Firebase App Hosting and live at chris-weather.bleeq.app.' }
      ],
      facts: [
        { k: 'Forecasts', v: '12h + 3d', d: 'Hour-by-hour for today and a three-day outlook.' },
        { k: 'Hosting', v: 'Firebase', d: 'App Hosting, Authentication and Firestore.' },
        { k: 'Data', v: '2 APIs', d: 'WeatherAPI.com forecasts and Geoapify place search.' }
      ]
    },
    {
      slug: 'wetin-e-cost', code: 'CU-104', year: '2026', status: 'landed',
      name: 'Wetin E Cost', role: 'Full-stack developer',
      summary: 'Search a product to see what it cost in Nigeria in past years, who was in power at the time, and what one dollar was worth.',
      route: ['Hard-to-find prices', 'Price history in one search'],
      fields: { time: '2026', crew: 'Solo', stack: 'Next.js 15 · TypeScript · Drizzle · Postgres' },
      live: '', repo: '',
      shot: { type: 'code', url: 'wetin-e-cost · schema', caption: 'Private repository, so here is a look at the idea in code',
        code: '<span class="c">// Search a product, travel back in time</span>\n<span class="k">const</span> result = <span class="k">await</span> priceHistory(<span class="s">"bag of rice"</span>);\n\nresult.years.map((y) =&gt; ({\n  year: y.year,            <span class="c">// e.g. 2015</span>\n  price: y.naira,          <span class="c">// what it cost then</span>\n  president: y.leader,     <span class="c">// who was in power</span>\n  usd: {\n    official: y.officialRate,\n    street: y.streetRate,  <span class="c">// the parallel market</span>\n  },\n}));' },
      stages: [
        { phase: 'Pre-flight', title: 'The problem', body: 'Everyone in Nigeria remembers when things were cheaper, but nobody can easily check what a bag of rice or a litre of fuel actually cost years ago.' },
        { phase: 'Route planning', title: 'The approach', body: 'One search box. Type a product and get its price over the years, with context: who was president, and the dollar rate at both the official and the street (parallel market) rate.' },
        { phase: 'In flight', title: 'The build', body: 'Next.js 15 and TypeScript, with Drizzle ORM on Postgres. Local development runs on PGlite, a real Postgres engine inside Node, so contributors don’t need to install a database.' },
        { phase: 'Landing', title: 'The outcome', body: 'A working full-stack app that turns scattered price memories into a clear timeline. The repository is private.' }
      ],
      facts: [
        { k: 'Rates shown', v: '2', d: 'Official and street dollar rate, side by side.' },
        { k: 'Setup', v: '0 installs', d: 'PGlite runs Postgres inside Node for local dev.' },
        { k: 'Stack', v: 'Next 15', d: 'TypeScript end to end with Drizzle ORM.' }
      ]
    },
    {
      slug: 'frankiespot', code: 'CU-105', year: '2026', status: 'landed',
      name: 'Frankies Pot', role: 'Developer',
      summary: 'An online menu for a food spot. Customers build their order on the site and send it straight to the kitchen on WhatsApp.',
      route: ['Orders in DMs', 'Orders in one tap'],
      fields: { time: '2026', crew: 'Solo', stack: 'JavaScript · Vercel · WhatsApp' },
      live: 'https://frankiespot.vercel.app', repo: 'https://github.com/Chrisbankz0/frankiespot',
      shot: { type: 'image', src: 'assets/shots/frankiespot.png', url: 'frankiespot.vercel.app', caption: 'Live at frankiespot.vercel.app' },
      stages: [
        { phase: 'Pre-flight', title: 'The problem', body: 'Small food businesses take orders through long WhatsApp chats: what’s available, how much, where to deliver. Orders get lost and details get mixed up.' },
        { phase: 'Route planning', title: 'The approach', body: 'Keep WhatsApp, because that’s where the business already works, but make the order arrive complete and clearly formatted.' },
        { phase: 'In flight', title: 'The build', body: 'A fast menu page with:', list: ['Quantity steppers and a running order panel', 'A free-text box for items not on the menu', 'Checkout for name, phone, address and preferred time', 'One tap to send the order on WhatsApp, with a backup number', '“Notify me when you’re open” for after-hours visitors'] },
        { phase: 'Landing', title: 'The outcome', body: 'Live on Vercel. Every order now reaches the business as one tidy message.' }
      ],
      facts: [
        { k: 'Checkout', v: '1 tap', d: 'From order panel to a ready-to-send WhatsApp message.' },
        { k: 'Fields', v: '4', d: 'Name, phone, address and preferred time.' },
        { k: 'Fallback', v: '2 lines', d: 'A backup number if a message doesn’t go through.' }
      ]
    },
    {
      slug: 'payment-gateway', code: 'CU-106', year: '2026', status: 'landed',
      name: 'Payment Gateway Aggregator', board: 'Payment Gateway', role: 'Backend developer',
      summary: 'A Laravel API that puts Paystack and Flutterwave behind one interface, so an app can switch payment providers without changing its code.',
      route: ['One SDK per provider', 'One API for all'],
      fields: { time: '2026', crew: 'Solo', stack: 'PHP 8 · Laravel 11 · MySQL' },
      live: '', repo: 'https://github.com/Chrisbankz0/payment-gateway',
      shot: { type: 'code', url: 'payment-gateway · architecture', caption: 'Layered architecture using the Adapter pattern',
        code: '<span class="c">// Controllers → PaymentService → PaymentProviderInterface → Adapters</span>\n\n<span class="k">interface</span> PaymentProviderInterface\n{\n    <span class="k">public function</span> initialize(Payment $payment): Checkout;\n    <span class="k">public function</span> verify(<span class="k">string</span> $reference): Status;\n}\n\n<span class="k">final class</span> PaystackAdapter <span class="k">implements</span> PaymentProviderInterface { <span class="c">/* … */</span> }\n<span class="k">final class</span> FlutterwaveAdapter <span class="k">implements</span> PaymentProviderInterface { <span class="c">/* … */</span> }' },
      stages: [
        { phase: 'Pre-flight', title: 'The problem', body: 'Every payment provider has its own SDK, payloads and quirks. Apps that hard-code one provider are stuck with it, and supporting a second one means rewriting payment logic.' },
        { phase: 'Route planning', title: 'The approach', body: 'A clean layered architecture using the Adapter pattern: controllers talk to a PaymentService, which talks to a PaymentProviderInterface. Each provider is just an adapter behind it.' },
        { phase: 'In flight', title: 'The build', body: 'Laravel 11 on PHP 8 with MySQL. Paystack and Flutterwave adapters implement the same contract, so initialising and verifying a payment looks identical whichever provider is used.' },
        { phase: 'Landing', title: 'The outcome', body: 'Adding a new provider now means writing one adapter class. Nothing else in the app has to change.' }
      ],
      facts: [
        { k: 'Providers', v: '2', d: 'Paystack and Flutterwave behind one API.' },
        { k: 'Pattern', v: 'Adapter', d: 'Providers are swappable without touching business logic.' },
        { k: 'Layers', v: '4', d: 'Controller → Service → Interface → Adapter.' }
      ]
    }
  ]
};
