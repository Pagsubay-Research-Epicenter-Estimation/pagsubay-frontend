## Welcome to Pagsubay Research Frontend Repository

This repository houses the frontend composition of the Epicenter Estimation Project created by the Pagsubay Research Team

## Cloning process:

-> Copy repo link <br> -> VS Code <br> -> Open Ticket host folder <br> -> Terminal <br> -> run command "git clone https://github.com/pagsubayresearch25/pagsubay-frontend.git" <br> -> cd pagsubay-frontend <br> -> npm i

## How to run:

cd pagsubay-frontend
<br>
npm run dev

### Testing KYC review locally

Sign in as a super admin and open `/super-admin/kyc-management`. By default, the page calls the configured API. To exercise review while the queue and document endpoints are in progress, set `NEXT_PUBLIC_KYC_MOCKS=true` in `.env.local` and restart `npm run dev`.

This development setting supplies 30 fictional applicants and local PNG, JPG and PDF files. Review decisions stay in memory and a full reload resets the queue. Authentication and invites still use the backend. Remove the setting and restart to test the live API. Production builds always use the API.

## Branch naming:

Feat: features that you've added to the porject
<br>
Chore: Tasks that you've done for the project
<br>
Fix: bug fixes or for QA tickets
<br>
Refactor: Code improvements and feature fixing

e.g.
<br>
feat/1--repoSetup
<br>
chore/1--changedTheBackgroundColor
<br>
fix/1--fixedImageAlignment
<br>
refactor/1--improvedLandingPageResponsiveness

## Commit messages:

feat: commit message
<br>
fix: commit message
<br>
refactor: commit message
<br>
chore: commit message

## Commits Guidelines:

Commit often but meaningful
Small, logical commits to make it easier to review, understand, and roll back changes if needed.
Always start the commit message with a verb:

## feat: Add/Change/Made/Remove something

## Pull Requersts Format:

Feature:
<br>
-Description
<br>
-Description
<br>
-Description
<br>
Image(screenshot both desktop & mobile if necessary):
<br>
Ticket link:
