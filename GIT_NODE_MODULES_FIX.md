# Stop committing node_modules

node_modules is installed on each machine with `npm install`. It is generated output, so it should never be in the repository.

## 1. Add the ignore file and stop tracking the folder (run in your repository)

    # copy the .gitignore from this project into your repository root, then:
    git rm -r --cached node_modules        # stops tracking it; the files stay on disk
    git add .gitignore
    git commit -m "Stop tracking node_modules"
    git push

Check that nothing else is listed as tracked by mistake:

    git ls-files | grep '^node_modules/' | head    # should print nothing after step 1

## 2. Remove it from history (optional, but it keeps the repository small)

The commit above stops future tracking, but the old files stay in the repository history, which is what makes the push large. To remove them from history, coordinate with everyone who has a copy first, because the history changes:

    pip install git-filter-repo
    git filter-repo --invert-paths --path node_modules --force
    git push --force --all
    git push --force --tags

Everyone else then re-clones the repository.

## 3. Check that it stays out

    npm test -- scripts/gitignore-guard.test.mjs    # or: node --test scripts/gitignore-guard.test.mjs

This test fails if the ignore rule is removed or a node_modules folder appears in the project folder.

## Reinstall after cloning

    npm install
