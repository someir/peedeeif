export interface SessionUser {
  id: string;
  name: string;
}

export interface SessionProvider {
  getUser(): Promise<SessionUser | null>;
}

export interface SavedDocument {
  id: string;
  userId: string;
  name: string;
  size: number;
  checksum: string;
  storagePath: string;
  createdAt: string;
}

export interface DocumentStore {
  list(userId: string): Promise<SavedDocument[]>;
  save(userId: string, name: string, bytes: Uint8Array): Promise<SavedDocument>;
  read(userId: string, id: string): Promise<Uint8Array>;
  rename(userId: string, id: string, name: string): Promise<void>;
  delete(userId: string, id: string): Promise<void>;
}

export interface HistoryEntry {
  id: string;
  userId: string;
  action: string;
  inputNames: string[];
  documentId: string | null;
  createdAt: string;
}

export interface HistoryStore {
  list(userId: string): Promise<HistoryEntry[]>;
  add(userId: string, action: string, inputNames: readonly string[], documentId: string | null): Promise<HistoryEntry>;
  delete(userId: string, id: string): Promise<void>;
}

export interface CommitResult {
  id: string;
  conflict?: boolean;
}

export interface FileVersion {
  id: string;
  date: string;
  message: string;
  size: number;
}

export interface GitHubGateway {
  listRepos(userId: string): Promise<string[]>;
  connectRepo(userId: string, repo: string): Promise<void>;
  commit(input: {
    userId: string;
    repo: string;
    branch: string;
    filePath: string;
    message: string;
    bytes: Uint8Array;
    overwrite: boolean;
  }): Promise<CommitResult>;
  listFiles(userId: string, repo: string): Promise<string[]>;
  readFile(userId: string, repo: string, filePath: string, commitId?: string): Promise<Uint8Array>;
  versions(userId: string, repo: string, filePath: string): Promise<FileVersion[]>;
}

export interface UploadTicket {
  path: string;
  url: string;
}

export interface UploadTarget {
  createTicket(userId: string, fileName: string): Promise<UploadTicket>;
}
