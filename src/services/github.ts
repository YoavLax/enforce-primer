import { Octokit } from '@octokit/rest';
import { execSync } from 'child_process';
import { Repository } from './types.js';

/**
 * Get GitHub token from environment or gh CLI
 */
export async function getGitHubToken(): Promise<string> {
  // First check environment variable
  if (process.env.GITHUB_TOKEN) {
    return process.env.GITHUB_TOKEN;
  }

  // Try to get from gh CLI
  try {
    const token = execSync('gh auth token', { encoding: 'utf-8' }).trim();
    if (token) {
      return token;
    }
  } catch (error) {
    throw new Error(
      'GitHub token not found. Please set GITHUB_TOKEN environment variable or run: gh auth login'
    );
  }

  throw new Error('GitHub token not found');
}

/**
 * List all repositories in an organization
 */
export async function listOrgRepos(
  token: string,
  org: string,
  limit?: number
): Promise<Repository[]> {
  const octokit = new Octokit({ auth: token });
  const repos: Repository[] = [];

  try {
    let page = 1;
    const perPage = 100;

    while (true) {
      const response = await octokit.repos.listForOrg({
        org,
        per_page: perPage,
        page,
        sort: 'updated',
        direction: 'desc',
      });

      if (response.data.length === 0) {
        break;
      }

      for (const repo of response.data) {
        repos.push({
          id: repo.id,
          name: repo.name,
          fullName: repo.full_name,
          owner: repo.owner.login,
          defaultBranch: repo.default_branch,
          cloneUrl: repo.clone_url,
          isPrivate: repo.private,
        });

        if (limit && repos.length >= limit) {
          return repos;
        }
      }

      if (response.data.length < perPage) {
        break;
      }

      page++;
    }

    return repos;
  } catch (error: any) {
    throw new Error(`Failed to list repositories for org "${org}": ${error.message}`);
  }
}

/**
 * Check if a repository has copilot-instructions.md file
 */
export async function checkRepoHasInstructions(
  token: string,
  owner: string,
  repo: string
): Promise<boolean> {
  const octokit = new Octokit({ auth: token });

  try {
    await octokit.repos.getContent({
      owner,
      repo,
      path: '.github/copilot-instructions.md',
    });
    return true;
  } catch (error: any) {
    if (error.status === 404) {
      return false;
    }
    throw new Error(`Failed to check instructions for ${owner}/${repo}: ${error.message}`);
  }
}

/**
 * Check multiple repositories for instructions
 */
export async function checkReposForInstructions(
  token: string,
  repos: Repository[],
  onProgress?: (repo: Repository, hasInstructions: boolean) => void
): Promise<Repository[]> {
  const results: Repository[] = [];

  for (const repo of repos) {
    try {
      const hasInstructions = await checkRepoHasInstructions(token, repo.owner, repo.name);
      const repoWithStatus = { ...repo, hasInstructions };
      results.push(repoWithStatus);

      if (onProgress) {
        onProgress(repoWithStatus, hasInstructions);
      }
    } catch (error) {
      // On error, assume it doesn't have instructions
      results.push({ ...repo, hasInstructions: false });
    }
  }

  return results;
}

/**
 * Create a pull request
 */
export async function createPullRequest(params: {
  token: string;
  owner: string;
  repo: string;
  title: string;
  body: string;
  head: string;
  base: string;
}): Promise<number> {
  const octokit = new Octokit({ auth: params.token });

  try {
    const response = await octokit.pulls.create({
      owner: params.owner,
      repo: params.repo,
      title: params.title,
      body: params.body,
      head: params.head,
      base: params.base,
    });

    return response.data.number;
  } catch (error: any) {
    throw new Error(`Failed to create PR for ${params.owner}/${params.repo}: ${error.message}`);
  }
}
