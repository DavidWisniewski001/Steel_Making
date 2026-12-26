# Steel Making

Interactive lessons on how steel is made.

## Inside the oxygen furnace

Run a 45-minute heat in a cutaway steel shop, then work seven problems. Each one has a prediction, controls, worked steps that update as you change values, and a check question.

1. Preparing the iron: silicon, sulfur and phosphorus before the converter
2. The blow: which element burns first, and what lance height does
3. The charge: hot metal, scrap, lime and oxygen for one tonne of steel
4. Scrap and freezing: how much cold scrap the bath can take
5. The last carbon: what the final hundredths of a percent cost
6. Phosphorus and sulfur: what the slag can hold
7. Reheating with aluminium

**To open it:** download [`basic-oxygen-furnace/index.html`](basic-oxygen-furnace/index.html) and open it in a browser. It is one file and needs no install. Without an internet connection it falls back to a system font.

> For learning only. These are simplified models, not operating instructions.

## Change the lesson

Edit the files in `basic-oxygen-furnace/src`, then run this with Node.js:

```shell
cd basic-oxygen-furnace/src
node test.mjs     # checks the model against the published answers
node build.mjs    # writes ../index.html
```

| File | Holds |
|---|---|
| `model.js` | The steelmaking math |
| `scene.js`, `figs.js` | The drawings |
| `lesson.js` | Problems, wording and controls |
| `page.html`, `fig.css` | Page layout and colors |
| `kit.js`, `kit.css` | Drawing kit, see [THIRD_PARTY.md](THIRD_PARTY.md) |

## Sources

- World Steel Association, *Basic Oxygen Steelmaking Simulation User Guide*, version 2.00 (not included here)
- Ispat Guru: [Understanding steel making operations in basic oxygen furnace](https://www.ispatguru.com/understanding-steel-making-operations-in-basic-oxygen-furnace/)
- Ispat Guru: [Pre-treatment of hot metal](https://www.ispatguru.com/pre-treatment-of-hot-metal/)
- JFE 21st Century Foundation: [Hot metal pretreatment](https://www.jfe-21st-cf.or.jp/chapter_2/2e_1.html)
- Total Materia: [The oxygen steelmaking process](https://www.totalmateria.com/en-us/articles/the-oxygen-steelmaking-process/)

The lesson's notes list the places where it departs from the user guide, and why.
