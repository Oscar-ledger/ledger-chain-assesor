/**
 * DOCUMENT SEARCH SERVICE
 * 
 * Searches GitHub and documentation sources for relevant chain documentation
 */

import { openai } from './openai';
import { DocumentSource } from '@/app/types/assessment';

interface GitHubSearchResult {
  name: string;
  full_name: string;
  html_url: string;
  description: string;
  score: number;
}

interface DocumentSearchResult {
  sources: DocumentSource[];
  summary: string;
}

/**
 * Search GitHub for chain documentation
 */
export async function searchGitHubDocs(chainName: string): Promise<DocumentSource[]> {
  try {
    const githubToken = process.env.GITHUB_TOKEN;
    const query = `${chainName} blockchain documentation OR ${chainName} chain docs OR ${chainName} integration guide`;
    
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=10`;
    
    const headers: HeadersInit = {
      'Accept': 'application/vnd.github.v3+json',
    };
    
    if (githubToken) {
      headers['Authorization'] = `token ${githubToken}`;
    }

    const response = await fetch(url, { headers });
    
    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const data = await response.json();
    const repos: GitHubSearchResult[] = data.items || [];

    // Find documentation files in top repos
    const docSources: DocumentSource[] = [];
    
    for (const repo of repos.slice(0, 5)) {
      // Search for README or docs in the repo
      const readmeUrl = `https://raw.githubusercontent.com/${repo.full_name}/main/README.md`;
      const docsUrl = `https://api.github.com/repos/${repo.full_name}/contents/docs`;
      
      docSources.push({
        type: 'github',
        url: repo.html_url,
        relevance: repo.score / 100, // Normalize score
      });

      // Try to get README
      try {
        const readmeResponse = await fetch(readmeUrl);
        if (readmeResponse.ok) {
          docSources.push({
            type: 'github',
            url: readmeUrl,
            relevance: repo.score / 100,
          });
        }
      } catch (e) {
        // Ignore README fetch errors
      }
    }

    return docSources;
  } catch (error) {
    console.error('GitHub search error:', error);
    return [];
  }
}

/**
 * Use AI to find most relevant documentation
 */
export async function findRelevantDocs(
  chainName: string,
  sources: DocumentSource[]
): Promise<DocumentSource[]> {
  if (sources.length === 0) return [];

  try {
    const prompt = `Given the following documentation sources for ${chainName} blockchain, identify the 3-5 most relevant ones for integration assessment. Focus on:
- Technical documentation
- Integration guides
- API references
- Architecture documentation

Sources:
${sources.map((s, i) => `${i + 1}. ${s.url} (relevance: ${s.relevance || 0})`).join('\n')}

Return a JSON array with the most relevant sources, ranked by relevance.`;

    const completion = await openai().chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-5',
      messages: [
        {
          role: 'system',
          content: 'You are a documentation expert. Analyze documentation sources and identify the most relevant ones for blockchain integration assessment.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      max_tokens: 500,
    });

    const response = completion.choices[0]?.message?.content;
    if (!response) return sources.slice(0, 5);

    // Try to parse JSON response
    try {
      const parsed = JSON.parse(response);
      if (Array.isArray(parsed)) {
        return parsed.slice(0, 5);
      }
    } catch (e) {
      // If parsing fails, return top sources by relevance
    }

    // Fallback: return top sources by relevance
    return sources
      .sort((a, b) => (b.relevance || 0) - (a.relevance || 0))
      .slice(0, 5);
  } catch (error) {
    console.error('AI document search error:', error);
    // Fallback: return top sources by relevance
    return sources
      .sort((a, b) => (b.relevance || 0) - (a.relevance || 0))
      .slice(0, 5);
  }
}

/**
 * Search for chain documentation
 */
export async function searchChainDocs(chainName: string): Promise<DocumentSearchResult> {
  const githubDocs = await searchGitHubDocs(chainName);
  const relevantDocs = await findRelevantDocs(chainName, githubDocs);

  const summary = `Found ${relevantDocs.length} relevant documentation sources for ${chainName}.`;

  return {
    sources: relevantDocs,
    summary,
  };
}

/**
 * Extract text from uploaded document
 */
export async function extractDocumentText(file: File): Promise<string> {
  if (file.type === 'text/plain' || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
    return await file.text();
  }

  if (file.type === 'application/pdf') {
    // For PDF, we'd need a PDF parser library
    // For now, return a placeholder
    return `[PDF content extraction not yet implemented for ${file.name}]`;
  }

  return `[Unsupported file type: ${file.type}]`;
}

