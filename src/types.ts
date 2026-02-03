export interface Repository {
  id: number;
  name: string;
  fullName: string;
  owner: string;
  defaultBranch: string;
  cloneUrl: string;
  isPrivate: boolean;
  hasInstructions?: boolean;
}

export interface ProcessResult {
  repo: Repository;
  status: 'skipped' | 'processed' | 'failed';
  message: string;
  prNumber?: number;
  error?: Error;
}

export interface EnforcePrimerOptions {
  org: string;
  branch: string;
  tempDir: string;
  concurrency: number; // Always 1 for sequential processing
  dryRun: boolean;
  primerPath: string;
}
