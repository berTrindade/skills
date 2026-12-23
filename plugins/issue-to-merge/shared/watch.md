# Issue to merge: stage 14

## 14. Watch the deploy

When this run merged, or when a person runs the skill again after the merge, run the
`issue-to-merge:prod-watch` skill with the merged PR. It follows the deploy to the first environment the
merge reaches, which is production only when the project deploys on merge. It reads that
environment's pipeline checks, uses the product there once, reads errors and metrics for
the first minutes, and opens an issue for each new problem, which goes back to stage 1.
It never promotes, rolls back or touches data. Promotion to a later environment is a
person's or the pipeline's. When the merge doesn't reach production, end with the command
to run after the promotion, such as `/issue-to-merge:prod-watch <release>`.
