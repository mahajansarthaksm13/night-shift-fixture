import { Command } from "commander";

/**
 * Parses the server's command-line flags.
 *
 * Planted break: Commander 6 stores option values as properties of the command (`program.port`).
 * From Commander 7 on they are only available through `program.opts()`, so this code reads
 * `undefined` after the upgrade and the CLI tests fail. The fix is a small code change.
 */
export function parseCliArgs(argv) {
  const program = new Command();
  program
    .option("-p, --port <number>", "port to listen on", "3000")
    .option("-H, --host <name>", "host to bind", "127.0.0.1")
    .option("-v, --verbose", "log every request");
  program.parse(argv, { from: "user" });
  const options = program.opts();
  return {
    port: Number(options.port),
    host: options.host,
    verbose: Boolean(options.verbose)
  };
}
