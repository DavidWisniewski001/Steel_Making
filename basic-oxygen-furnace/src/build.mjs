// Joins the source files into one self-contained page: ../index.html
import { readFileSync, writeFileSync } from "node:fs";
const r = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const [tokens, ...rules] = r("fig.css").split("\n");
const css = [tokens, r("kit.css"), rules.join("\n")].join("\n");
const js = ["kit.js", "model.js", "scene.js", "figs.js", "lesson.js"].map(r).join("\n");
if (js.includes("</script")) throw new Error("A script file contains a closing script tag");
const note = "<!-- Drawing kit: MIT License, see THIRD_PARTY.md in the repository. -->\n";
writeFileSync(new URL("../index.html", import.meta.url), r("page.html").replace("<title>", () => note + "<title>").replace("/*ISO*/", () => css).replace("/*JS*/", () => js));
