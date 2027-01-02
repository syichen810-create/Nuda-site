#!/usr/bin/env bash
set -euo pipefail
# Only needed for a new pair or the explicit end-to-end check.
image='system-images;android-33;google_apis;x86_64'
sdk="$ANDROID_HOME"
export PATH="$sdk/cmdline-tools/latest/bin:$sdk/emulator:$sdk/platform-tools:$PATH"
sudo chown "$(id -u)" /dev/kvm
sdkmanager --install "emulator" "$image" > "$RUNNER_TEMP/sdk.log" 2>&1 || { tail -n 15 "$RUNNER_TEMP/sdk.log"; exit 1; }
echo no | avdmanager create avd -f -n nuda -k "$image"
emulator -avd nuda -no-window -no-audio -no-snapshot -no-boot-anim -gpu swiftshader_indirect -memory 2048 -cores 2 > "$RUNNER_TEMP/emulator.log" 2>&1 &
timeout 210 adb wait-for-device || { tail -n 15 "$RUNNER_TEMP/emulator.log"; exit 1; }
timeout 240 bash -c 'until adb shell getprop sys.boot_completed | grep -q 1; do sleep 3; done'
tmp="$RUNNER_TEMP/nuda-client"
mkdir -p "$tmp"
javac --release 8 -d "$tmp" tools/FetchApk.java
"$BUILD_TOOLS/d8" --min-api 31 --output "$tmp/fetch.jar" "$tmp/FetchApk.class"
adb push "$tmp/fetch.jar" /data/local/tmp/fetch.jar
adb shell chmod 444 /data/local/tmp/fetch.jar
