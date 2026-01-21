import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';

// Import all your services
import { summarizeCommit } from '@/lib/commit-summarizer'; 
import { GithubService } from '@/lib/github-service';   
import { saveSummaryToDB } from '@/lib/db-service';     
import { create } from 'domain';

export async function POST(request: NextRequest, context: { params: Promise<{ owner: string, repo: string }> }){
    const { owner, repo } = await context.params;
    const lastWeekCommits = fetch(`/api/repos/${owner}/${repo}/commits-last-week`)
    // 3. Fetch data from GitHub using the user's stored token
    const github = await GithubService.forUser(supabase, user.id);
    const commitData = await github.getCommitDiff(owner, repo, sha);

    // 4. Summarize the changes using the AI core
    const summaryText = await summarizeCommit(commitData.message, commitData.files);

    // 5. Save the result to the secure 'summaries' table
    await saveSummaryToDB(supabase, {
      user_id: user.id,
      repo_name: `${owner}/${repo}`,
      commit_sha: sha, // <-- FIX: Added commit_sha field
      summary: summaryText,
    });

    // 6. Return the summary to the frontend
    return NextResponse.json({ summary: summaryText });
}