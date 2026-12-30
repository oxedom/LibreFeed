#!/bin/sh
# One-time setup: let this repo's release workflow use the Chrome Web Store API without a stored key.
# Run it in https://shell.cloud.google.com. Usage: sh store/chrome/setup.sh [existing-project-id]
# Only jobs of oxedom/LibreFeed that run in its "stores" environment can sign in.
set -eu
repo_id=1516776098
project=${1:-}
if [ -z "$project" ]; then
  project="librefeed-$(date +%s)"
  gcloud projects create "$project" --name=LibreFeed
fi
gcloud services enable chromewebstore.googleapis.com iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com --project="$project"
number=$(gcloud projects describe "$project" --format='value(projectNumber)')
account="store-publisher@$project.iam.gserviceaccount.com"
pool="projects/$number/locations/global/workloadIdentityPools/github"

gcloud iam service-accounts create store-publisher --project="$project" --display-name='LibreFeed store publisher'
gcloud iam workload-identity-pools create github --project="$project" --location=global --display-name='GitHub Actions'
gcloud iam workload-identity-pools providers create-oidc librefeed --project="$project" --location=global \
  --workload-identity-pool=github --issuer-uri=https://token.actions.githubusercontent.com \
  --attribute-mapping='google.subject=assertion.sub,attribute.repository_id=assertion.repository_id' \
  --attribute-condition="assertion.repository_id == '$repo_id' && assertion.environment == 'stores'"
# A new service account can take a few seconds to appear.
sleep 15
gcloud iam service-accounts add-iam-policy-binding "$account" --project="$project" \
  --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/$pool/attribute.repository_id/$repo_id" > /dev/null

cat <<END

Done. In the Chrome developer dashboard, add this service account under Account:
  $account

Then set these repository variables. The publisher ID is in the dashboard, under Publisher > Settings.
  gh variable set CHROME_SERVICE_ACCOUNT -R oxedom/LibreFeed -b '$account'
  gh variable set CHROME_IDENTITY_PROVIDER -R oxedom/LibreFeed -b '$pool/providers/librefeed'
  gh variable set CHROME_PUBLISHER_ID -R oxedom/LibreFeed -b 'YOUR-PUBLISHER-ID'
END
