# 2026-12-18 (1): a new site needs a second build

Ryan asked to make sure the repo defaults work with a new site. Simulated first builds (a fake push
event each) gave the right title, author and description for a repo with About text, one without,
and a `someone.github.io` repo.

**The gap:** a new copy's first build runs on its initial commit, before Pages and `DEPLOY_PAGES`
are set, so its deploy is skipped. Until now the `site.yaml` edit was the commit that started the
build that deployed. With the defaults, nobody has to edit it, so the site could stay a 404.

**Change:** `ci.yml` also runs on `workflow_dispatch`, so **Actions → CI → Run workflow** builds and
deploys without a commit. It also picks up later changes to the repo's name or About text, which
don't start a build themselves. The README's steps say so, and cycle-in's quick start does too
(its branch `o11-edit-check-edit`).

**Not yet tried:** a real repo made from the template. "Use this template" copies `main`, so that
has to wait for the merge.
