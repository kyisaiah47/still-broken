// Asks one AI model from the command line. Used by agent-test.mjs and matcher-test.mjs.
//   MODEL   the exact model name. It goes into the saved results, so there is no short name like "haiku".
//   RUNNER  a command that takes the options of `claude -p`, if it is not `claude` itself.
import {spawn} from "node:child_process";
import {tmpdir} from "node:os";
export const MODEL = process.env.MODEL ?? "";
if (!/\d/.test(MODEL)) throw new Error("Set MODEL to the exact model name, such as MODEL=claude-haiku-5-5.");
export function ask(system, prompt, model = MODEL) {
  return new Promise((resolve, reject) => {
    const run = spawn(process.env.RUNNER ?? "claude", ["-p", "--model", model, "--tools", "", "--strict-mcp-config", "--setting-sources", "", "--no-session-persistence", "--output-format", "json", "--system-prompt", system], {cwd: tmpdir()});
    let out = "", err = "";
    run.stdout.on("data", d => { out += d; }); run.stderr.on("data", d => { err += d; });
    run.on("error", reject);
    run.on("close", () => {
      try {
        const reply = JSON.parse(out), used = Object.keys(reply.modelUsage ?? {});
        if (reply.is_error) throw new Error(reply.result);
        // When the command says which model answered, that name wins over the one we asked for.
        resolve({text: reply.result, model: used[0] ?? model});
      } catch (error) { reject(new Error(`${error.message} ${(err || out).slice(-300)}`)); }
    });
    run.stdin.end(prompt);
  });
}
