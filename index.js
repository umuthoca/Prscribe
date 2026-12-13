const core = require('@actions/core');

const github = require('@actions/github');
const { OpenAI } = require('openai');

async function run() {
try {
const payload = github.context.payload;
if (!payload.pull_request) {
core.setFailed('Bu iş akışı yalnızca pull_request olaylarında çalıştırılabilir.');
return;
}

const octokit = github.getOctokit(core.getInput('github-token'));
const prNumber = payload.pull_request.number;
const title = payload.pull_request.title;

const { data: files } = await octokit.rest.pulls.listFiles({
  owner: github.context.repo.owner,
  repo: github.context.repo.repo,
  pull_number: prNumber,
});

let diffSummary = '';
for (const file of files) {
  if (file.patch) {
    diffSummary += `\nDosya: ${file.filename}\n${file.patch}\n`;
  }
}

const openai = new OpenAI({
  apiKey: core.getInput('openai_api_key'),
});

const response = await openai.chat.completions.create({
  model: 'gpt-4o-mini',
  messages: [
    { role: 'system', content: 'Sen uzman bir yazılımcısın. Sana verilen kod değişikliklerini (diff) inceleyip, yapılan değişiklikleri Türkçe olarak özetle.' },
    { role: 'user', content:ub-token'));
const prNumber = payload.pull_request.number;}
  ],
});

const summary = response.choices[0].message.content;

await octokit.rest.issues.createComment({
  owner: github.context.repo.owner,
  repo: github.context.repo.repo,
  issue_number: prNumber,
  body:
 ### Yapay Zeka PR Özeti\n\n${summary},

});
} catch (error) {
core.setFailed(error.message);
}
}

run();
