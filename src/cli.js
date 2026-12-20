import { Command } from "commander";

/**
 * Parses the server's command-line flags.
 *
 * Since Commander 7, option values are no longer stored as properties of the command
 * (`program.port`); they are read through `program.opts()`.
 */
export function parseCliArgs(argv) {
  const program = new Command();
  program
    .option("-p, --port <number>", "port to listen on", "3000")
    .option("-H, --host <name>", "host to bind", "127.0.0.1")
    .option("-v, --verbose", "log every request");
  program.parse(argv, { from: "user" });
  const opts = program.opts();
  return {
    port: Number(opts.port),
    host: opts.host,
    verbose: Boolean(opts.verbose)
  };
}
