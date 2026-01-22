const svelte = require("rollup-plugin-svelte");
const resolve = require("@rollup/plugin-node-resolve").default;
const commonjs = require("@rollup/plugin-commonjs");
const css = require("rollup-plugin-css-only");

module.exports = {
  input: "renderer/main.js",
  output: {
    sourcemap: true,
    format: "iife",
    name: "app",
    file: "renderer/bundle.js"
  },
  plugins: [
    svelte(),
    css({ output: "bundle.css" }),
    resolve({
      browser: true,
      dedupe: ["svelte"]
    }),
    commonjs()
  ]
};
