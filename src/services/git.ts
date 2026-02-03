import simpleGit, { SimpleGit } from 'simple-git';
import { promises as fs } from 'fs';
import * as path from 'path';

/**
 * Check if a directory is a git repository
 */
export async function isGitRepo(repoPath: string): Promise<boolean> {
  try {
    await fs.access(path.join(repoPath, '.git'));
    return true;
  } catch {
    return false;
  }
}

/**
 * Clone a repository
 */
export async function cloneRepo(
  repoUrl: string,
  destination: string,
  options?: { shallow?: boolean }
): Promise<void> {
  const git = simpleGit();

  const cloneOptions: string[] = [];
  if (options?.shallow) {
    cloneOptions.push('--depth', '1');
  }

  try {
    await git.clone(repoUrl, destination, cloneOptions);
  } catch (error: any) {
    throw new Error(`Failed to clone ${repoUrl}: ${error.message}`);
  }
}

/**
 * Create and checkout a branch
 */
export async function checkoutBranch(repoPath: string, branch: string): Promise<void> {
  const git = simpleGit(repoPath);

  try {
    await git.checkoutLocalBranch(branch);
  } catch (error: any) {
    throw new Error(`Failed to checkout branch "${branch}": ${error.message}`);
  }
}

/**
 * Stage and commit all changes
 */
export async function commitAll(repoPath: string, message: string): Promise<void> {
  const git = simpleGit(repoPath);

  try {
    await git.add('.');
    await git.commit(message);
  } catch (error: any) {
    throw new Error(`Failed to commit changes: ${error.message}`);
  }
}

/**
 * Push a branch to remote
 */
export async function pushBranch(
  repoPath: string,
  branch: string
): Promise<void> {
  const git = simpleGit(repoPath);

  try {
    await git.push('origin', branch, ['--set-upstream']);
  } catch (error: any) {
    throw new Error(`Failed to push branch "${branch}": ${error.message}`);
  }
}

/**
 * Get current branch name
 */
export async function getCurrentBranch(repoPath: string): Promise<string> {
  const git = simpleGit(repoPath);

  try {
    const status = await git.status();
    return status.current || 'main';
  } catch (error: any) {
    throw new Error(`Failed to get current branch: ${error.message}`);
  }
}
