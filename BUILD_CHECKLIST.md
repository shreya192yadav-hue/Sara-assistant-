# SARA Android Build Checklist

## GitHub Actions build checklist

- [ ] Upload the **contents** of this project folder to the repository root (the root must contain `package.json`).
- [ ] Confirm `.github/workflows/sara-android-build.yml` exists in the repository.
- [ ] Confirm the workflow is on the `main` or `master` branch, or run it using **Actions → SARA Android Build → Run workflow**.
- [ ] Confirm Node.js 22 and Java 17 setup steps pass.
- [ ] Confirm `npm install --no-audit --no-fund` passes.
- [ ] Confirm `npm run build` passes (TypeScript + Vite).
- [ ] Confirm Capacitor Android platform creation/sync passes.
- [ ] Confirm `./gradlew assembleDebug --no-daemon` passes.
- [ ] Download the `sara-android-debug-apk` artifact from the completed workflow run.

## Why the previous workflow failed

The previous YAML used `actions/setup-node` with `cache: npm`, but the repository did not contain a `package-lock.json` (or another supported npm lockfile). `setup-node` stopped before dependency installation. This corrected workflow intentionally removes npm caching, so it does not require a lockfile just to start. `npm install` resolves dependencies during the run.

For reproducible builds, generate and commit `package-lock.json` from the project root using `npm install`, then you may enable npm caching with `cache: npm` again.

## Local build requirements

- Node.js 22.x and npm
- JDK 17
- Android Studio with Android SDK installed
- Android SDK platform/build-tools compatible with the Capacitor Android version

## Local commands

```bash
npm install
npm run build
npx cap add android   # first time only, if android/ does not exist
npx cap sync android
npx cap open android  # optional: open in Android Studio
```

Or build a debug APK from the terminal:

```bash
cd android
./gradlew assembleDebug
```

Expected APK:

`android/app/build/outputs/apk/debug/app-debug.apk`

## Important

A successful workflow run proves that the debug APK was built. It does not by itself verify camera, microphone, speech recognition, offline model inference, or every imported 3D model on a physical phone. Test those features separately on the target device.
