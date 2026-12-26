---
name: push_commit
description: Commit all finished changes in Slop-Games and push them to main, with version labels raised and minified pages built.
argument-hint: "[commit message]"
disable-model-invocation: true
---

# Commit and push

Typing `/push_commit` is the user's request to commit and push. Do not ask again. Text after the command, if any, is the commit message: $ARGUMENTS

1. Run `git fetch`, `git status` and `git diff`. If there is nothing to commit, push any commits that are not on GitHub yet, say so and stop.
2. Look at what changed. Leave out test files, private data and anything that looks like a secret, and tell the user what was left out.
3. Check the settings:
   - `git config core.hooksPath` must print `.githooks`. If not, run `git config core.hooksPath .githooks`.
   - `git config user.email` must be a GitHub no-reply address. If not, stop and tell the user. The repo is public, so never publish a private address.
4. Raise the version label by 0.1 in each changed game that shows one, once per push. `CLAUDE.md` lists these games. Compare with `git show origin/main:<file>`, because the label may already be raised.
5. Stage the files by name and commit. Without a message from the user, write a short one in English that says what changed for players, such as `Vier Gewinnt 3D v1.3: bigger and easier to use on small screens`. The pre-commit hook builds the minified pages. If it stops the commit, fix the cause; never use `--no-verify`.
6. Run `git push`. If GitHub has newer commits, run `git pull --rebase` and push again. Never force-push. If there is a conflict, stop and explain it.
7. Check with `git status -sb` that `main` matches `origin/main`. Then reply briefly with the commit id, what went live and the link to each changed game. Name anything that was not tested.
