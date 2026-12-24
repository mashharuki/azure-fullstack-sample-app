import { defineConfig } from "tsdown";

// Azure Functions に zip で配置するため、依存をすべて1ファイルにまとめる。
export default defineConfig({
  entry: ["src/functions.ts"],
  outDir: "dist/app",
  format: "esm",
  platform: "node",
  target: "node24",
  dts: false,
  deps: {
    alwaysBundle: [/.*/],
    // Functions ホストが実行時に提供する仮想モジュール
    neverBundle: ["@azure/functions-core"],
    onlyBundle: false,
  },
});
