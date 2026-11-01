import { execFile } from "node:child_process";
import { access, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

import { z } from "zod";

import type { GitHubGateway } from "@/server/providers/types";

const exec = promisify(execFile);
const repoName = z.string().regex(/^[A-Za-z0-9._-]+$/);
const branchName = z.string().regex(/^[A-Za-z0-9._/-]+$/).refine((value) => !value.split("/").includes(".."));
const filePath = z.string().regex(/^[A-Za-z0-9._/-]+$/).refine((value) => !value.split("/").includes(".."));

async function git(args: readonly string[], cwd?: string): Promise<string> {
  const result = await exec("git", [...args], { cwd });
  return result.stdout.trim();
}

async function exists(target: string): Promise<boolean> {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

export function demoGitHub(root: string): GitHubGateway {
  return {
    async listRepos(userId) {
      const dir = path.join(root, "git", userId);
      if (!(await exists(dir))) {
        return [];
      }
      const { readdir } = await import("node:fs/promises");
      const names = await readdir(dir);
      return names.filter((name) => name.endsWith(".git")).map((name) => name.slice(0, -4));
    },
    async commit(input) {
      const repo = repoName.parse(input.repo);
      const branch = branchName.parse(input.branch);
      const relative = filePath.parse(input.filePath);
      const bare = path.join(root, "git", input.userId, `${repo}.git`);
      await mkdir(path.dirname(bare), { recursive: true });
      const work = await mkdtemp(path.join(root, "work-"));
      try {
        if (await exists(bare)) {
          await git(["clone", bare, work]);
        } else {
          await git(["init", work]);
        }
        const destination = path.join(work, relative);
        await mkdir(path.dirname(destination), { recursive: true });
        await writeFile(destination, input.bytes);
        await git(["add", "--", relative], work);
        await git(
          ["-c", "user.name=peedeeif-demo", "-c", "user.email=demo@localhost", "commit", "-m", input.message],
          work,
        );
        if (!(await exists(bare))) {
          await git(["clone", "--bare", work, bare]);
        } else {
          await git(["push", "origin", `HEAD:refs/heads/${branch}`], work);
        }
        return { id: await git(["rev-parse", "HEAD"], work) };
      } finally {
        await rm(work, { recursive: true, force: true });
      }
    },
  };
}
