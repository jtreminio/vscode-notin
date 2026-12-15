#!/bin/bash
set -eu
profile=$(mktemp -d)
"/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code" --user-data-dir="$profile" --extensions-dir="$profile/extensions" --disable-extensions --disable-workspace-trust --extensionDevelopmentPath="$PWD" --extensionTestsPath="$PWD/dist/test/integration.js" --wait
for language in python javascript typescript; do
  grep -h "Passed typing tests for $language" "$profile"/logs/*/window*/renderer.log
done
