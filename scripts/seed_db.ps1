# If not set MONGODB_URL, set it to the default value
if ([string]::IsNullOrEmpty($env:MONGODB_URL)) {
  $env:MONGODB_URL = "mongodb://0.0.0.0:27017/mongodb"
}

# This expects to be executed from the root of the project
Set-Location back-end
npx tsx ./src/utils/seed.ts
