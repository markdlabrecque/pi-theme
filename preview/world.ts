// A Pi of its own to look at a theme in: a real server on a temporary data directory with this plugin, three projects
// with sessions in every state (running, unread, read), a real git repository with a change, and a browser signed in as
// its owner. Nothing of the machine's running Pi is touched. Everything shown is made here by real sessions with a
// scripted model.

import { execFile } from "node:child_process";
import { cp, mkdir, mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import {
	type Ctx,
	BACKGROUND_CONTEXT as context,
	idOf,
	type SessionId,
	sessionOf,
	type ThingId,
	ThingsList,
	until,
	uuidv7,
	type WorkspaceId,
	withTicks,
} from "@earendil-works/pi-roam/v1";
import { Project } from "@earendil-works/pi-roam/v1/coding";
import { MyPreferences } from "@earendil-works/pi-roam/v1/preferences";
import { makeThing, makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { AgentConversation, AgentKind, SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	callAnswer,
	callsAnswer,
	DESKTOP,
	ids,
	type OpenedPage,
	openPage,
	owner,
	TEST_MODEL_PROVIDER,
	testModelProvider,
	type Viewport,
	within,
} from "@earendil-works/pi-roam/v1/testing";
import type { ConversationView } from "@earendil-works/pi-roam/v1/web";
import { ProjectColorKind } from "../color-kind.ts";
import type { ColorChoice } from "../colors.ts";
import { type StyleValue, ThemeStyle } from "../style.ts";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

/** The sessions and projects of a preview. */
export type PreviewWorld = {
	readonly page: OpenedPage;
	readonly pi: WorkspaceId;
	readonly projects: { readonly tidewatch: WorkspaceId; readonly notes: WorkspaceId; readonly nix: WorkspaceId };
	readonly sessions: {
		/** A long answer with a heading, code, a list and tool calls, then a run still going. */
		readonly main: SessionId;
		/** Answered and never opened. */
		readonly unread: SessionId;
		/** A run still going, in another project. */
		readonly running: SessionId;
		/** Answered; open it for a session at rest. */
		readonly done: SessionId;
	};
	/** Saves `style` as the person's preference, as the settings row does. */
	pick(style: StyleValue): Promise<void>;
	/** Makes a project named `name` inside `parent`. */
	project(name: string, parent: WorkspaceId): Promise<WorkspaceId>;
	/** Gives a project without one its own "Project color", as + New here and a pick do; its id. */
	color(project: WorkspaceId, color: ColorChoice): Promise<ThingId>;
	close(): Promise<void>;
};

/** This plugin's files alone, `files` written over them, in a folder of its own: its own holds Pi Roam in `node_modules`. */
export async function pluginCopy(files: Readonly<Record<string, string>>): Promise<string> {
	const copy = await realpath(await mkdtemp(join(tmpdir(), "pi-theme-")));
	await cp(ROOT, copy, {
		recursive: true,
		filter: (from) => !/\/(node_modules|\.git|test|preview|concepts|shots)$/.test(from),
	});
	for (const [file, text] of Object.entries(files)) await writeFile(join(copy, file), text);
	return copy;
}

/** Starts a preview (see the file's head) and signs its browser in at `viewport`. */
export async function previewWorld(options: {
	readonly viewport?: Viewport;
	readonly colorScheme?: "light" | "dark";
	/** Leaves out the sessions and their answers: a page with an empty project only. */
	readonly empty?: boolean;
	/** Files of the plugin written over in the preview's copy, by their path in it: a test's own theme. */
	readonly files?: Readonly<Record<string, string>>;
}): Promise<PreviewWorld> {
	const plugin = await pluginCopy(options.files ?? {});
	const folder = await realpath(await mkdtemp(join(tmpdir(), "pi-theme-work-")));
	const page = await openPage(
		{
			plugins: [plugin, TEST_MODEL_PROVIDER],
			as: owner,
			viewport: options.viewport ?? DESKTOP,
			colorScheme: options.colorScheme ?? "dark",
			allowWarnings: "a preview is looked at, not judged",
			idleMs: 600_000,
		},
		context,
	);
	const by = { kind: "person", person: page.as.person } as const;
	const asServer = <T>(fn: (ctx: Ctx) => Promise<T>) => page.server.host.root(fn, context);
	const client = await page.server.client(page.as, context);
	const asOwner = <T>(fn: (ctx: Ctx) => Promise<T>) => client.root(fn, context);
	const close = async () => {
		await page.close(context).finally(async () => {
			await rm(plugin, { recursive: true, force: true });
			await rm(folder, { recursive: true, force: true });
		});
	};
	try {
		const pi = await asServer(async (ctx) => (await ctx.get(Things, {})).pi({}, ctx));
		const project = async (name: string, parent = pi) => {
			const path = join(folder, name);
			await mkdir(path);
			return asServer(async (ctx) => {
				const made = await makeWorkspace(
					await ctx.get(Things, {}),
					Project,
					{ workspace: parent, name, input: { folder: ids.folder(path) }, by },
					ctx,
				);
				return made.workspace;
			});
		};
		const projects = {
			tidewatch: await project("tidewatch"),
			notes: await project("field-notes"),
			nix: await project("nix-setup"),
		};
		await repository(join(folder, "tidewatch"));

		/** A session named `name` whose model answers `script` in turn; `ask` sends its messages, waiting for all but the last with `running`. */
		const session = async (
			workspace: WorkspaceId,
			name: string,
			messages: readonly string[],
			script: readonly string[],
			running = false,
		): Promise<SessionId> => {
			const provider = await testModelProvider(page.server, { workspace: pi, by: page.as, script, name }, context);
			const made = await asServer(async (ctx) =>
				makeWorkspace(
					await ctx.get(Things, {}),
					SessionWorkspace,
					{
						workspace,
						name,
						input: { model: { provider, model: "faux-1" as never, thinking: "off" } },
						by,
					},
					ctx,
				),
			);
			const id = sessionOf(made.workspace);
			await asOwner(async (ctx) => {
				const things = await ctx.get(ThingsList, { workspace: made.workspace, kind: AgentKind.name, from: "" });
				const [row] = (await until(things.list, (list) => list.rows.length > 0, within("the agent", ctx))).rows;
				const agent = await ctx.get(AgentKind.contract, {
					workspace: made.workspace,
					thing: idOf(AgentKind, row!)!,
				});
				const main = (await until(agent.main, (key) => key !== null, within("the conversation", ctx)))!;
				const feed = await ctx.get(AgentConversation, { session: id, conversation: main });
				for (const [index, text] of messages.entries()) {
					await withTicks(feed, "send")!.submit({ parts: [text], whenBusy: "steer", requestId: uuidv7() }, ctx);
					const goesOn = running && index === messages.length - 1;
					await until(
						withTicks(feed, "read")!.view,
						(view) =>
							goesOn ? calling(view as ConversationView | null) : atRest(view as ConversationView | null),
						within(`${name}: message ${index + 1}`, ctx),
					);
				}
			});
			return id;
		};
		const none = "" as SessionId;
		const sessions =
			options.empty === true
				? { main: none, unread: none, running: none, done: none }
				: {
						done: await session(
							projects.tidewatch,
							"Drop the chart library",
							["How much would we save by dropping the chart library?"],
							["About 84 kB gzipped. The tide curve is the only chart left, and it is one path and two axes."],
						),
						unread: await session(
							projects.nix,
							"Backups to restic",
							["Move the nightly backup over to restic."],
							["Done, and I restored one file from it to check. The old job stays on until Sunday."],
						),
						running: await session(
							projects.notes,
							"Import paper scans",
							["Read the scans in inbox/ and file each page by its date."],
							[callAnswer("bash", { command: "sleep 900" })],
							true,
						),
						main: await session(
							projects.tidewatch,
							"Late-night tide drift",
							[
								"Tide times on the station pages are off by most of an hour late in the evening, then fix themselves. Can you find out why?",
								"Good find. Check nothing else builds keys this way.",
							],
							MAIN_SCRIPT,
							true,
						),
					};
		return {
			page,
			pi,
			projects,
			sessions,
			project,
			color: (workspace, color) =>
				asServer(async (ctx) => {
					const things = await ctx.get(Things, {});
					const made = { workspace, name: "Project color", input: { color }, by };
					return (await makeThing(things, ProjectColorKind, made, ctx)).thing;
				}),
			pick: (style) =>
				asOwner(async (ctx) => {
					const mine = await ctx.get(MyPreferences, { key: ThemeStyle.name });
					await mine.set({ version: ThemeStyle.version, value: style }, ctx);
				}),
			close,
		};
	} catch (error) {
		await close();
		throw error;
	}
}

/** Opens the colours of `project` from its row's menu, as a person does: ⋯ on a desktop, the drawer and its ⋯ on a phone. */
export async function openColors(browser: OpenedPage["browser"], project: WorkspaceId): Promise<void> {
	const row = `document.querySelector('[data-coding-row="${project}"]')`;
	const phone = await browser.evaluate<boolean>("innerWidth < 768");
	if (phone) await browser.click("[data-coding-rail-open]");
	await browser.wait(`${row} !== null`);
	await browser.evaluate(
		`${row}.closest("[data-coding-item] > *").parentElement.querySelector("[data-coding-more]").click()`,
	);
	const item = '[data-coding-action="pi-theme.project-color"]';
	await browser.wait(`document.querySelector('${item}') !== null`);
	await browser.evaluate(`document.querySelector('${item}').click()`);
	await browser.wait(`document.querySelector("[data-project-colors]") !== null`);
}

/** Whether the conversation answered its last message and rests. */
function atRest(view: ConversationView | null): boolean {
	return view !== null && view.entries.at(-1)?.kind === "pi.assistant" && !calling(view);
}

/** Whether the conversation's newest answer called a tool that has no result yet. */
function calling(view: ConversationView | null): boolean {
	const last = view?.entries.at(-1);
	return last?.kind === "pi.assistant" && JSON.stringify(last).includes('"toolCall"');
}

/** The long session's answers, in turn. */
const MAIN_SCRIPT = [
	callsAnswer([
		{ tool: "read", args: { path: "src/cache.ts" } },
		{ tool: "bash", args: { command: "grep -rn cacheKey src" } },
	]),
	callAnswer("edit", {
		path: "src/cache.ts",
		edits: [
			{
				oldText:
					"export function cacheKey(station: Station) {\n\tconst day = new Date().toISOString().slice(0, 10);",
				newText:
					"export function cacheKey(station: Station, at: Date) {\n\t// The station's own day, not the server's.\n\tconst day = new Intl.DateTimeFormat(\"en-CA\", { timeZone: station.timeZone }).format(at);",
			},
		],
	}),
	callAnswer("bash", { command: "echo '3 passed'" }),
	[
		"## The cache key used the server's day",
		"In Halifax the server reaches tomorrow four hours early, so from 8 pm the page showed the next day's table. Tides come about 50 minutes later each day, which is why it looked like drift.",
		"The key now uses the station's own calendar day:",
		"```ts\nexport function cacheKey(station: Station, at: Date) {\n\t// The station's own day, not the server's.\n\tconst zone = { timeZone: station.timeZone };\n\treturn [station.id, new Intl.DateTimeFormat('en-CA', zone).format(at)].join(':');\n}\n```",
		"- All tests pass.\n- `tides.ts` hands the request time through, and nothing else calls it.\n- See the [Intl docs](https://developer.mozilla.org) for the format.",
		"> A quote, to see one.",
		"| Station | Zone |\n| --- | --- |\n| Halifax | UTC-4 |\n| Victoria | UTC-8 |",
	].join("\n\n"),
	callAnswer("bash", { command: "sleep 900" }),
];

/** A small git repository in `path`, committed, with the file the long session edits. */
async function repository(path: string): Promise<void> {
	await mkdir(join(path, "src"));
	await writeFile(
		join(path, "src/cache.ts"),
		// biome-ignore lint/suspicious/noTemplateCurlyInString: the file's own source.
		'import type { Station } from "./tides.ts";\n\nexport function cacheKey(station: Station) {\n\tconst day = new Date().toISOString().slice(0, 10);\n\treturn `${station.id}:${day}`;\n}\n',
	);
	await writeFile(join(path, "README.md"), "# Tidewatch\n\nTide times for small harbours.\n");
	const git = (...args: string[]) =>
		promisify(execFile)("git", ["-c", "user.name=Preview", "-c", "user.email=preview@example.org", ...args], {
			cwd: path,
		});
	await git("init", "-q");
	await git("add", ".");
	await git("commit", "-qm", "Start");
}
