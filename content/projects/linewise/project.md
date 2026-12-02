---
name: Linewise
tagline: A speed test that explains why your internet feels slow, not just how fast it is.
status: Live on the web
theme:
  bg: '#0E0F0D'
  fg: '#ECEDE6'
  muted: '#8A8D83'
  accent: '#C8F169'
  onAccent: '#11130C'
  line: '#262822'
  display: "'Geist', system-ui, sans-serif"
  fonts: family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@500
stats:
  - { value: '8 KB', label: lite page, loads on a bad line }
  - { value: 'A+ to F', label: grade for lag under load }
  - { value: '79', label: unit tests on the parsers and verdicts }
what: Speed, ping and lag under load, then a plain-English verdict for calls, games and 4K. It also watches your line for drops, sizes the plan you actually need, reads your Wi-Fi and router from one pasted command, and drafts the complaint to your ISP.
hardTitle: A speed test that works on the connection it's testing
web: https://speed.abishekre.in
github: https://github.com/abishekre/linewise
screensAlt: Linewise's test, plan advisor, home network, ISP check and toolbox screens
notes:
  stack: [Astro, Svelte, TypeScript, IndexedDB, Service worker, Cloudflare speed endpoints, M-Lab NDT7]
  tests: Vitest unit tests and Playwright on desktop and mobile
  platforms: Web (installable)
  when: 2026
---

A speed test is most needed on a bad connection, so the home page is a complete test in one 8 KB response, with no fonts or frameworks. The build fails if it grows past 14 KB. Once it has loaded, it quietly caches the full lab for next time.

The engine is careful about what it measures. It skips TCP's slow start, stops early once the speed settles to save data, takes the server's own processing time out of ping, and pings during the transfer to catch bufferbloat. On HTTP/1.1 it caps the streams at four, so those pings never queue behind the download and fake a bad grade.

Browsers can't look inside your home network, so Linewise gives you one read-only command to paste. From that it reads signal, band, channel, the router's maker and every device on the network, parsed on your device. Nothing is uploaded, and there are no accounts.
