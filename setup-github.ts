import { Octokit } from '@octokit/rest'

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=github',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('GitHub not connected');
  }
  return accessToken;
}

async function getUncachableGitHubClient() {
  const accessToken = await getAccessToken();
  return new Octokit({ auth: accessToken });
}

async function createRepository() {
  try {
    const octokit = await getUncachableGitHubClient();
    
    // Get authenticated user info
    const { data: user } = await octokit.rest.users.getAuthenticated();
    console.log(`✓ Authenticated as: ${user.login}`);
    
    // Create the repository
    const repoName = 'link-in-bio-ai-chat';
    const { data: repo } = await octokit.rest.repos.createForAuthenticatedUser({
      name: repoName,
      description: 'Link-in-bio landing page with AI chat (OpenAI & Anthropic), analytics dashboard, and conversation persistence',
      private: false,
      auto_init: false,
    });
    
    console.log(`✓ Repository created: ${repo.html_url}`);
    console.log(`✓ Clone URL: ${repo.clone_url}`);
    console.log(`✓ SSH URL: ${repo.ssh_url}`);
    
    return {
      url: repo.html_url,
      cloneUrl: repo.clone_url,
      user: user.login,
      repoName: repoName
    };
  } catch (error: any) {
    if (error.status === 422) {
      console.error('Repository already exists. Please choose a different name or use the existing repository.');
    } else {
      console.error('Error creating repository:', error.message);
    }
    throw error;
  }
}

createRepository()
  .then(result => {
    console.log('\n=== Next Steps ===');
    console.log('Run these commands to push your code:');
    console.log(`git init`);
    console.log(`git add .`);
    console.log(`git commit -m "Initial commit: Link-in-bio app with AI chat"`);
    console.log(`git branch -M main`);
    console.log(`git remote add origin ${result.cloneUrl}`);
    console.log(`git push -u origin main`);
  })
  .catch(error => {
    console.error('Setup failed:', error.message);
    process.exit(1);
  });
