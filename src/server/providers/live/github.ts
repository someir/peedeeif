import type { FileVersion, GitHubGateway } from "@/server/providers/types";

export interface GitHubClient {
  listRepos(userId: string): Promise<string[]>;
  connectRepo(userId: string, repo: string): Promise<void>;
  putFile(input: {
    userId: string;
    repo: string;
    branch: string;
    filePath: string;
    message: string;
    bytes: Uint8Array;
    overwrite: boolean;
  }): Promise<{ id: string; conflict?: boolean }>;
  listFiles(userId: string, repo: string): Promise<string[]>;
  readFile(userId: string, repo: string, filePath: string, commitId?: string): Promise<Uint8Array>;
  versions(userId: string, repo: string, filePath: string): Promise<FileVersion[]>;
}

export function liveGitHub(client: GitHubClient): GitHubGateway {
  return {
    listRepos: (userId) => client.listRepos(userId),
    connectRepo: (userId, repo) => client.connectRepo(userId, repo),
    commit: (input) => client.putFile(input),
    listFiles: (userId, repo) => client.listFiles(userId, repo),
    readFile: (userId, repo, filePath, commitId) => client.readFile(userId, repo, filePath, commitId),
    versions: (userId, repo, filePath) => client.versions(userId, repo, filePath),
  };
}
