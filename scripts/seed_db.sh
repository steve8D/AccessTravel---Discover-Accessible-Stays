#!/usr/bin/env sh

# if not set MONGODB_URL, set it to the default value
if [ -z "$MONGODB_URL" ]; then
  export MONGODB_URL="mongodb://0.0.0.0:27017/mongodb"
fi

# This expects to be executed from the root of the project
cd back-end
npx tsx ./src/utils/seed.ts
