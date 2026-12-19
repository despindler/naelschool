Start a fresh Codex session in this repository. Assume no prior conversation. Your first task is to understand what we have built so far. Keep this review read-only and wait for me to choose the next task.

1. Check the current branch, recent commits, and working tree, including staged, unstaged, and untracked work. Preserve all existing changes.
2. Read all project documentation in full. Start with `.agents/CODEX.md`, `.agents/CONTEXT.md`, `.agents/PROJECT.md`, and `README.md`. Include every other document under `.agents/`, including `.agents/skills/`, and documentation elsewhere in the repository. Treat historical plans and example tasks as background.
3. Read all project code, tests, scripts, database schema and seed data, lesson data, and configuration templates. Discover files from the current checkout so you include new or renamed components. Use `.env.example` for configuration details. Leave live secrets and private files unopened.
4. Trace how a learner moves through the app, from loading a lesson to receiving feedback. Understand how the browser, server, database, bundled content, media, and optional services fit together, what data is stored or sent, and how the project is tested and deployed. Check the documentation against the current implementation and tests. Flag any material discrepancies or gaps in your review.

Give me a brief summary of the project's purpose, how it works, and any outstanding work you found. Then ask me exactly “What would you like to do next?” and wait for my answer before making changes or taking any external action.
