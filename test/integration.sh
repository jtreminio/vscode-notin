#!/bin/bash
set -eu
profile=$(mktemp -d)
"/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code" --user-data-dir="$profile" --extensions-dir="$profile/extensions" --disable-extensions --disable-workspace-trust --extensionDevelopmentPath="$PWD" --extensionTestsPath="$PWD/test/integration.js" --wait
grep -h 'Passed typing tests' "$profile"/logs/*/window*/renderer.log
