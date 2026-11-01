import { execFile } from "node:child_process";
import { access, mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

import { z } from "zod";

import { MAX_FILE_BYTES, FILE_TOO_LARGE_MESSAGE } from "@/lib/files/limits";
import type { FileVersion, GitHubGateway } from "@/server/providers/types";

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
      const names = await readdir(dir);
      return names.filter((name) => name.endsWith(".git")).map((name) => name.slice(0, -4));
    },
    async connectRepo(userId, repo) {
      const name = repoName.parse(repo);
      const bare = path.join(root, "git", userId, `${name}.git`);
      if (!(await exists(bare))) {
        await mkdir(path.dirname(bare), { recursive: true });
        await git(["init", "--bare", bare]);
      }
    },
    async commit(input) {
      if (input.bytes.byteLength > MAX_FILE_BYTES) {
        throw new Error(FILE_TOO_LARGE_MESSAGE);
      }
      const repo = repoName.parse(input.repo);
      const known = await this.listRepos(input.userId);
      if (!known.includes(repo)) {
        throw new Error("Connect that repository before committing to it.");
      }
      const branch = branchName.parse(input.branch);
      const relative = filePath.parse(input.filePath);
      const bare = path.join(root, "git", input.userId, `${repo}.git`);
      await mkdir(path.dirname(bare), { recursive: true });
      const work = await mkdtemp(path.join(root, "work-"));
      try {
        let cloned = false;
        if (await exists(bare)) {
          try {
            await git(["clone", bare, work]);
            await git(["rev-parse", "HEAD"], work);
            cloned = true;
          } catch {
            await rm(work, { recursive: true, force: true });
            await mkdir(work);
            await git(["init", "-b", branch, work]);
          }
        } else {
          await git(["init", "-b", branch, work]);
        }
        const destination = path.join(work, relative);
        if (cloned && (await exists(destination)) && !input.overwrite) {
          return { id: await git(["rev-parse", "HEAD"], work), conflict: true };
        }
        await mkdir(path.dirname(destination), { recursive: true });
        await writeFile(destination, input.bytes);
        await git(["add", "--", relative], work);
        await git(
          ["-c", "user.name=peedeeif-demo", "-c", "user.email=demo@localhost", "commit", "-m", input.message],
          work,
        );
        if (!cloned) {
          await rm(bare, { recursive: true, force: true });
          await git(["clone", "--bare", work, bare]);
        } else {
          await git(["push", "origin", `HEAD:refs/heads/${branch}`], work);
          await git(["symbolic-ref", "HEAD", `refs/heads/${branch}`], bare);
        }
        return { id: await git(["rev-parse", "HEAD"], work) };
      } finally {
        await rm(work, { recursive: true, force: true });
      }
    },
    async listFiles(userId, repo) {
      const name = repoName.parse(repo);
      return inWork(root, userId, name, async (work) => {
        const listed = await git(["ls-tree", "-r", "--name-only", "HEAD"], work);
        return listed.length === 0 ? [] : listed.split("\n").filter((line) => line.endsWith(".pdf"));
      });
    },
    async readFile(userId, repo, relativePath, commitId) {
      const name = repoName.parse(repo);
      const relative = filePath.parse(relativePath);
      const revision = commitId ?? "HEAD";
      if (!/^[0-9a-f]{40}$/.test(revision) && revision !== "HEAD") {
        throw new Error("That commit id is not valid.");
      }
      return inWork(root, userId, name, async (work) => {
        const result = await exec("git", ["show", `${revision}:${relative}`], { cwd: work, encoding: "buffer" });
        return new Uint8Array(result.stdout);
      });
    },
    async versions(userId, repo, relativePath) {
      const name = repoName.parse(repo);
      const relative = filePath.parse(relativePath);
      return inWork(root, userId, name, async (work) => {
        const log = await git(["log", "--pretty=format:%H%x09%aI%x09%s", "--", relative], work);
        if (log.length === 0) {
          return [];
        }
        const versions: FileVersion[] = [];
        for (const line of log.split("\n")) {
          const [id, date, message] = line.split("\t");
          if (!id || !date || message === undefined) {
            continue;
          }
          const size = Number(await git(["cat-file", "-s", `${id}:${relative}`], work));
          versions.push({ id, date, message, size });
        }
        return versions;
      });
    },
  };
}

async function inWork<T>(root: string, userId: string, repo: string, visit: (work: string) => Promise<T>): Promise<T> {
  const bare = path.join(root, "git", userId, `${repo}.git`);
  const work = await mkdtemp(path.join(root, "work-"));
  try {
    await git(["clone", bare, work]);
    return await visit(work);
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}
