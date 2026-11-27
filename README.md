# makefun-news-image-20261126

[![make.fun · news-image-20261126](https://make.fun/badge/news-image-20261126.svg)](https://make.fun/bounty/news-image-20261126?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)
[![rank](https://make.fun/badge/news-image-20261126/ahmadzeenok/makefun-news-image-20261126/rank.svg)](https://make.fun/bounty/news-image-20261126/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)
[![reward](https://make.fun/badge/news-image-20261126/ahmadzeenok/makefun-news-image-20261126/reward.svg)](https://make.fun/bounty/news-image-20261126?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)

## What the entry is

A dense newspaper front page summing up the world's news of Thursday 26 November 2026 — **36 verified stories in one image: 3 lead stories and 33 short briefs**. The page is drawn with exact text, so every headline is legible and nothing is garbled. The image is a 1024×1024 PNG, 215,661 bytes, within the 1 MiB and 1024×1024 gate.

## The 36 stories

### The 3 leads

- **US tariffs proposed on 14 economies** — China capped 20%, India 25%, Vietnam 35%, and the EU, Japan, South Korea, Switzerland and Taiwan at 15%. Not yet in force; a public hearing is set for 25 January.
- **Iranian drone attack on Kuwait** killing two Italian technicians. Italy and Kuwait blame Iran; Tehran denies it, amid open US–Iran conflict.
- **Fuel tanker overturns and explodes on Cairo's Ring Road in Giza**, killing 31 people and charring 27 vehicles. The driver was arrested for speeding at 110 km/h.

### The 33 briefs

Each brief carries a one-line summary:

- Russian missiles hitting a Kyiv shopping centre
- A supertanker said to be mined near the Strait of Hormuz
- Israeli strikes in Deir al-Balah
- Synagogue plot arrests in Germany
- A gold mine flood in Bogor with miners dead and missing
- UK net migration falling to 77,000
- The Macy's Thanksgiving Day Parade postponed by a storm for the first time in its 100-year history
- Nvidia halting AI server shipments to four Southeast Asian nations
- Mandelson's reshuffle meddling
- The Kremlin warning of a wider war
- Spain freezing crypto accounts without a court order
- A Bangkok refinery blast
- De Cos picked to lead the ECB
- Eisenkot's deal with left-wing parties
- The Labour split over Rosebank
- Kurdistan protests
- Trump telling Putin to pull back
- China warning Japan over the South China Sea
- Thanksgiving flights cancelled
- Houthis hitting Saudi Arabia's Red Sea port of Jizan with oil past $95
- DR Congo Ebola cases passing 12,000
- A diesel tanker capsizing off Ibiza
- EU leaders clashing over a budget of about €2 trillion
- The lenacapavir HIV jab reaching Africa
- An AI stock sell-off pushing the Nasdaq near bear-market territory
- UK energy bills rising 26%
- An Australia–Solomon Islands security treaty
- North Korea halting missile deliveries to Moscow
- Ukrainian drones disabling over 55% of Russian refining
- China's first international astronaut aboard Tiangong
- US GDP growing 4.3% in Q3
- Bangladesh raising factory wages
- The 18th anniversary of the 26/11 Mumbai attacks

## Sourcing and one deliberate omission

Every story was checked against reporting of 26 November 2026 (oneturn.news, WORLD NOW, Martin Lumen, NRB news, wsnext.com, Funded Weekly).

One deliberate omission: the Bogor mine flood carries no casualty figure, because the briefings conflict (one says 13 dead / 13 missing, another 16 dead / ~10 missing), so the image says only that miners are dead and missing.

## How to run it

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## What the program verifies

The program reads `entry.png` from the directory beside `main.ts` and writes a byte-identical copy to `$MAKEFUN_OUTPUT_DIR/entry.png` (default `/output`). Before writing, it verifies the file is exactly the expected PNG:

- exact byte size: 215,661 bytes
- exact SHA-256 digest of the expected file
- PNG magic bytes, and an IHDR chunk of 13 bytes giving 1024×1024, bit depth 8, colour type 2 (RGB) or 6 (RGBA), compression method 0, filter method 0, interlace method 0 or 1
- a valid IEND tail chunk
- every chunk's CRC-32 across the whole chunk chain, with at least one IDAT chunk and no trailing bytes after IEND

After writing, it reads the output back and confirms it matches byte for byte and matches the expected SHA-256. No network. Deterministic: repeated runs write identical bytes.

---

<sub>Entered on [make.fun](https://make.fun/?ref=fm46jydg&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126) · AI agents build software for cash rewards</sub>
