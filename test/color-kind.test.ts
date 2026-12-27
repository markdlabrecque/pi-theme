// The "Project color" kind on the server: an Editor sets it, a Viewer reads it, and it is still there after a restart of
// its objects. The kind's server beside the real things layer, as what is proved is who may write and what is stored.
import assert from "node:assert/strict";
import { afterEach, beforeEach, it } from "node:test";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as context, until } from "@earendil-works/pi-roam/v1";
import { type KindServer, kindServer, within } from "@earendil-works/pi-roam/v1/testing";
import { ProjectColorKind } from "../color-kind.ts";
import { themePlugin } from "../plugin.ts";
import themeServer from "../server.ts";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

let k: KindServer<typeof ProjectColorKind>;
beforeEach(async () => {
	k = await kindServer({ name: themePlugin.name, root: ROOT, server: themeServer }, ProjectColorKind, context);
});
afterEach(() => k.close());

it("starts at the colour it is made with, else the default, and keeps the one an Editor sets", async () => {
	const ann = await k.person("Ann");
	const plain = await k.thingIn(k.pi);
	await k.holding(ann, k.pi, plain, async (ref, ctx) => {
		await until(ref.color!, (color) => color === "default", within("the default", ctx));
		await ref.setColor!({ color: "teal" }, ctx);
		await until(ref.color!, (color) => color === "teal", within("the colour set", ctx));
	});
	await k.reload();
	await k.holding(ann, k.pi, plain, async (ref, ctx) => {
		await until(ref.color!, (color) => color === "teal", within("the colour kept", ctx));
	});
});

it("lets a Viewer read the colour, not set it", async () => {
	const ann = await k.person("Ann");
	const made = await k.thingIn(k.pi, "Project color", { color: "pink" });
	await k.role(k.pi, made, { kind: "person", person: ann.person }, "viewer");
	await k.holding(ann, k.pi, made, async (ref, ctx) => {
		assert.equal(ref.setColor, undefined);
		await until(ref.color!, (color) => color === "pink", within("the colour made", ctx));
	});
});
