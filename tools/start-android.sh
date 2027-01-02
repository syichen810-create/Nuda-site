#!/usr/bin/env bash
set -euo pipefail
# Only needed for a new pair or the explicit end-to-end check.
image='system-images;android-33;google_apis;x86_64'
sdk="$ANDROID_HOME"
export PATH="$sdk/cmdline-tools/latest/bin:$sdk/emulator:$sdk/platform-tools:$PATH"
sudo chown "$(id -u)" /dev/kvm
export BUILD_TOOLS="$ANDROID_HOME/build-tools/36.0.0"
echo "BUILD_TOOLS=$BUILD_TOOLS" >> "$GITHUB_ENV"
timeout 360 sdkmanager --install "emulator" "build-tools;36.0.0" "$image" > "$RUNNER_TEMP/sdk.log" 2>&1 || { tail -n 15 "$RUNNER_TEMP/sdk.log"; exit 1; }
export ANDROID_USER_HOME="$HOME/.android"
export ANDROID_AVD_HOME="$ANDROID_USER_HOME/avd"
mkdir -p "$ANDROID_AVD_HOME"
echo no | avdmanager create avd -f -n nuda -k "$image" -p "$ANDROID_AVD_HOME/nuda.avd"
test -f "$ANDROID_AVD_HOME/nuda.avd/config.ini"
printf 'avd.ini.encoding=UTF-8\npath=%s/nuda.avd\ntarget=android-33\n' "$ANDROID_AVD_HOME" > "$ANDROID_AVD_HOME/nuda.ini"
emulator -list-avds | grep -x nuda
emulator -avd nuda -no-window -no-audio -no-snapshot -no-boot-anim -gpu swiftshader -memory 2048 -cores 2 > "$RUNNER_TEMP/emulator.log" 2>&1 &
pid=$!
trap 'tail -n 24 "$RUNNER_TEMP/emulator.log"' ERR
adb start-server
for i in {1..80}; do
  kill -0 "$pid"
  if adb shell getprop sys.boot_completed 2>/dev/null | grep -q 1; then break; fi
  sleep 3
done
adb shell getprop sys.boot_completed | grep -q 1
trap - ERR
# Android may report boot completion before the default network is up.
adb shell svc wifi enable
adb shell svc data enable
sleep 8
tmp="$RUNNER_TEMP/nuda-client"
mkdir -p "$tmp"
javac --release 8 -d "$tmp" tools/FetchApk.java
"$BUILD_TOOLS/d8" --min-api 31 --output "$tmp/fetch.jar" "$tmp/FetchApk.class"
adb push "$tmp/fetch.jar" /data/local/tmp/fetch.jar
adb shell chmod 444 /data/local/tmp/fetch.jar
