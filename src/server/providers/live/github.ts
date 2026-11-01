import type { GitHubGateway } from "@/server/providers/types";

export interface GitHubClient {
  listRepos(userId: string): Promise<string[]>;
  putFile(input: {
    userId: string;
    repo: string;
    branch: string;
    filePath: string;
    message: string;
    bytes: Uint8Array;
  }): Promise<{ id: string }>;
}

export function liveGitHub(client: GitHubClient): GitHubGateway {
  return {
    listRepos: (userId) => client.listRepos(userId),
    commit: (input) => client.putFile(input),
  };
}
