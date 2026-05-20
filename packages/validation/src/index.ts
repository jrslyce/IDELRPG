import { spawn } from "node:child_process";

export interface CommandResult {
  command: string;
  status: "passed" | "failed";
  exitCode: number | null;
  durationMs: number;
  output: string;
}

export function runValidationCommand(command: string, cwd: string): Promise<CommandResult> {
  const started = Date.now();
  return new Promise((resolve) => {
    const child = spawn(command, {
      cwd,
      shell: true,
      stdio: ["ignore", "pipe", "pipe"],
      env: process.env
    });

    let output = "";
    child.stdout.on("data", (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.stderr.on("data", (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.on("close", (code) => {
      resolve({
        command,
        status: code === 0 ? "passed" : "failed",
        exitCode: code,
        durationMs: Date.now() - started,
        output: output.trim()
      });
    });
    child.on("error", (error) => {
      resolve({
        command,
        status: "failed",
        exitCode: null,
        durationMs: Date.now() - started,
        output: error.message
      });
    });
  });
}
