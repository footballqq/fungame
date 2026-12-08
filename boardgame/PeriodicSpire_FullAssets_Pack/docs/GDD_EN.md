# Periodic Spire — Mobile Game Design Document (GDD)

> **High-Concept Pitch**: A portrait-mode, one-handed **Chemistry-Synthesis Roguelike Deckbuilder** for mobile—blending the tactical depth of *Slay the Spire*, the discovery joy of *Little Alchemy*, and the slapstick chaos of blowing up a high-school chemistry sink!

---

## 1. Why a Periodic Table Roguelike Works Brilliantly on Mobile

A common fear is: *"118 elements sounds like studying for a chemistry exam—won't players bounce off?"*
On the contrary, the Periodic Table is an **S-tier roguelike design engine** when built around three mobile-first principles:

1. **Intuitive Chemistry Over Rote Memorization**: Players never have to balance stoichiometric equations manually. Using clear **visual Tags** (`Water Reactive`, `Strong Oxidizer`, `Noble Gas`, `Neutron Absorber`) and real-life punchlines, players immediately grasp the counterplay: see a `[Wet]` monster? Toss `Na` (Sodium) into the flask and watch it explode! Face a `24K Gold Mimic` immune to regular acid? Brew `Aqua Regia` to dissolve it into gold coins!
2. **One-Handed "Drag-to-Flask" UX**: Instead of playing single cards one by one, portrait mobile play shines when you **drag 2–3 Element Cards into a glowing central Reaction Flask**, watch the recipe lock in with bubbly visual feedback, and tap **MIX & BOOM!** with juicy haptic rumble.
3. **Built-In 7-Floor Progression & Collectibility**: The Periodic Table naturally has **7 Periods = 7 Spire Floors**! Early floors feature familiar everyday elements (`H`, `O`, `Na`, `Cl`, `Fe`, `C`). Higher floors escalate into rare-earth lasers, platinum-group catalysts, nuclear fission (`U`, `Pu`, `Cf`), and finally synthesizing 0.7-millisecond superheavy legends like `#118 Oganesson (Og)`!

---

## 2. Core Gameplay Loop

Designed for snappy **10–15 minute mobile runs**:

1. **Pick Your Unfunded Lab Character**:
   - **Pyro Alchemist (Redox / Explosion Build)**: Starts with *Safety Goggles* and volatile alkali/flammable cards—high risk, massive AOE blasts.
   - **Slacker Analyst (Inert Shield / Control Build)**: Relies on Noble Gases (`He`, `Ar`), precipitates (`Ca`, `Ba`), and stink bombs (`H2S`) to outlast bosses.
   - **Nuclear Grad Student (Radioactive / Decay Build)**: Plays around half-life countdowns, neutron control rods, and a *Pocket Particle Collider*.
2. **Climb the 7 Periods (Branching Map)**:
   - Navigate nodes: Normal Lab Monsters, Elite Accidents, **Black-Market Reagent Shops**, **Lab Mishap Events**, **Fume Hood Rest Sites** (Heal / Purify & Upgrade Cards), and **Period Bosses**.
3. **Turn-Based "Reaction Flask" Combat**:
   - Start each turn with 3 **Activation Energy** and 5 Element Cards.
   - **Solo Play**: Drag a single card directly onto an enemy (e.g., whack with `Fe`, or play `He` to slack off for +7 Shield).
   - **Compound Synthesis (The Core Hook!)**: Drop 2–3 cards (up to 4 with the *Platinum Crucible* relic) into the Reaction Flask. The engine evaluates two layers so players never feel stuck:
     - **Signature Recipes** (`reactions_recipes.json`): Iconic named combos like `Na + H2O -> High School Lab Forbidden`, `Xe + F -> Forced Overtime`, `Fe + Cr + Ni -> 304 Stainless Steel Armor`.
     - **Universal Tag Rule Engine (Fallback Synergies)**: Even without a named recipe, tag combinations always reward smart chemistry:
       - `Strong Oxidizer + Strong Reducer` → **Redox Electron-Transfer Crit (1.8x damage)**
       - `Flammable + Oxygen / Cerium Flint` → **Ignition Bonus + Burn**
       - `Alkali Metal + [Wet]` → **Hydrogen Detonation AOE**
       - `Catalyst (Pt/Pd/Ru/Mn) + Any Reaction` → **Catalyst isn't consumed; reaction triggers TWICE!**
4. **Meta-Progression & 118-Element Comedy Codex**:
   - Drafting a new element for the first time unlocks its **Codex Entry** in `elements_118.json`—complete with real discoverers, year, approximate real-world price, chemistry tags, and a memorable, funny story.

---

## 3. Brain-Teasing Chemistry Mechanics & Humor

| Chemistry Concept | Gameplay Translation | Comedy & Tactical Payoff |
| :--- | :--- | :--- |
| **Redox Reactions** | Pairing `strong_oxidizer` (`F`, `O`, `Cl`, `Mn`) with `strong_reducer` (`Li`, `Na`, `K`, `Cs`) triggers 1.8x crits; Oxidizers inflict `Rust` (Vulnerable) on Metal foes. | Fluorine (3.98 electronegativity) bullies even lazy Xenon (`Xe`) into working overtime for True Damage! |
| **Targeted Acid & Corrosion** | `Pyrex Beaker Golem` laughs off HCl, H₂SO₄, and Aqua Regia—but takes **3x CRIT** from `HF` (Hydrofluoric Acid)! `24K Gold Mimic` only melts to `Aqua Regia` or `Mercury`. | Players feel genuinely clever applying real chemistry trivia to stomp elite encounters. |
| **Noble Gas "Slacker" Meta** | Tagged `slacker`, Noble Gases refuse most reactions in exchange for massive Shield and debuff immunity. | Playing `He` makes enemies deliver their battle taunts in a squeaky helium cartoon voice! |
| **Half-Life & Decay Chains** | Short-lived radioactive cards (`Po`, `At`, `Fr`, `#104–118`) carry countdowns or **Ethereal/Exhaust** tags—some decay into lighter daughter elements (`Pa -> Ac`, `U` fission spawns `Ba + Kr`)! | `#118 Oganesson` lives 0.7ms—drops an apocalyptic burst and vanishes instantly! |
| **Real-World Element Economy** | `game_gold` shop prices and rarity tiers mirror real-world scarcity: `Fe`/`S`/`C` are dirt-cheap Commons; `Rh`, `Ir`, `Au`, and `Cf` ($27M/gram!) are Legendary/Mythic! | `Gold (Au)` literally bribes non-boss monsters to leave; `Zirconium (Zr)` bluffs greedy monsters with fake cubic zirconia diamonds! |
| **Pocket Particle Collider** | Boss relic lets you fuse ANY 2 cards in hand by **adding their atomic numbers** (e.g., `Cu(29) + Ag(47) = Os(76)`)! | Turns simple mental arithmetic into wild mid-combat improvisation. |

---

## 4. Mobile Portrait UI/UX & Art Direction

- **9:16 Portrait Layout**:
  - **Top 35% (Lab Arena)**: Monsters with comedic speech bubbles and crisp chemistry trait badges (`💦 Wet`, `🛡️ 24K Gold`, `☢️ Meltdown 2/3`).
  - **Middle 30% (Interactive Reaction Flask)**: A bouncy round-bottom flask that bubbles, shifts color, and vibrates as cards drop in—flashing the matched formula banner and a big **REACT!** button.
  - **Bottom 35% (Element Tile Hand)**: Cards styled as sleek Periodic Table tiles (atomic number top-left, huge symbol center, energy cost top-right, color-coded tag pills along the bottom). Hold any card for 0.5s to peek at its *Cheat Sheet* tooltip (story + compatible recipes).
- **Art & Audio**: Bold hand-drawn cartoon lab aesthetic (think *Cuphead* meets *Brotato* in a chaotic university lab) with iconic audio cues: sizzling sodium pops, squeaky helium pitch-shifts, clicking Geiger counters, and blaring safety alarms.

---

## 5. Beyond Slay the Spire: Bonus Mobile Modes

The same 118-element JSON dataset effortlessly powers three viral mobile side-modes:

1. **Daily Lab Accident**: Global daily seed with hilarious modifiers (e.g., *"All Alkali Metals, No Safety Goggles"* or *"Noble Gases Only"*), built for leaderboards and short-form video sharing.
2. **Endless Fusion (2048 × Deckbuilder)**: Slide light elements on a 4×4 grid to fuse heavier elements (`H+H -> He`, `He+He -> Be`) while fending off advancing monsters.
3. **Black-Market Reagent Ticker**: Dynamic commodity price events mid-run (EV boom spikes `Li`/`Co`, catalytic-converter craze spikes `Rh`)—buy low, sell high to fund your deck!

---

## 6. Data Package Architecture

Everything in `data/` is clean, validated, bilingual (`zh` + `en`) JSON ready for **Unity, Godot, Cocos, or React Native / Web**:
- `elements_118.json` — All 118 elements (Z=1..118) with atomic properties, discoverers, discovery year, redox role, stability/half-life, rarity, real-world & in-game pricing, gameplay tags, combat stats, and humorous stories.
- `tags_taxonomy.json` — Full tag dictionary powering rule-based combos, UI filters, and tooltips.
- `reactions_recipes.json` — 30 iconic & comedic chemical reaction recipes.
- `monsters_bestiary.json` — 11 starter monsters, elites, and Period Bosses with chemistry weaknesses & banter.
- `relics_equipment.json` — 12 lab equipment relics enabling distinct archetypes.
