import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
const read = (p) => readFileSync(p, "utf8");
const result = await build({
  plugins: [
    {
      name: "worker",
      setup(b) {
        b.onLoad({ filter: /pdf\.worker\.min\.mjs$/ }, (a) => ({
          contents: read(a.path),
          loader: "text",
        }));
      },
    },
  ],
  entryPoints: ["app.js"],
  bundle: true,
  write: false,
  minify: true,
  format: "esm",
  target: "es2024",
  loader: { ".txt": "text" },
  legalComments: "inline",
});
const notices = Object.keys(JSON.parse(read("package.json")).dependencies ?? {})
  .map((n) => {
    const p = "node_modules/" + n + "/";
    const license = ["LICENSE", "LICENSE.md", "LICENSE.txt"].find((f) =>
      existsSync(p + f),
    );
    return license ? n + "\n" + read(p + license) : "";
  })
  .join("\n");
mkdirSync("dist", { recursive: true });
const script = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const page = read("index.html")
  .replace("/* STYLE */", () => read("styles.css"))
  .replace("/* SCRIPT */", () => script);
writeFileSync(
  "dist/Redact.html",
  page + "\n<!-- " + notices.replaceAll("--", "- -") + " -->",
);
