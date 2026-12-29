import * as assert from "assert";
import { execFileSync } from "child_process";
import testQuery from "./utils/test-query";

export const loadsSlowDependenciesOnFirstUse = () => {
  // A new process, because other tests here load the dependencies.
  const loaded = (code: string) =>
    JSON.parse(
      execFileSync(process.execPath, [
        "-e",
        `const query = require("./lib").default;
        ${code};
        const files = Object.keys(require.cache).join();
        console.log(JSON.stringify(["@babel", "@turf"].filter(d => files.includes(d))));`
      ]).toString()
    );

  assert.deepStrictEqual(loaded('query("SELECT * FROM c")'), []);
  assert.deepStrictEqual(loaded('query("SELECT * FROM c").exec([])'), [
    "@babel"
  ]);
};

export const fromNestedProperties = testQuery(
  [{ id: "x", a: { b: { v: 1 } } }, { id: "y", a: { b: { v: 2 } } }],
  { query: "SELECT VALUE d.v FROM c.a.b d WHERE d.v > 1" },
  [2]
);
