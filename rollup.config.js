const url = require("@rollup/plugin-url");
const svelte = require("rollup-plugin-svelte");
const resolve = require("@rollup/plugin-node-resolve").default;
const commonjs = require("@rollup/plugin-commonjs");
const css = require("rollup-plugin-css-only");

module.exports = {
  input: "renderer/main.js",
  output: {
    sourcemap: false,
    format: "iife",
    name: "app",
    file: "renderer/bundle.js",
  },
  plugins: [
    url({
      include: ["**/*.png", "**/*.jpg", "**/*.jpeg", "**/*.svg"],
      limit: 0,
      fileName: "[name][extname]",
      publicPath: "./"
    }),
    svelte({
      compilerOptions: {
        dev: false
      }
    }),
    css({ output: "bundle.css" }),
    resolve({ browser: true, dedupe: ["svelte"] }),
    commonjs(),
  ],
};