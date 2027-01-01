# Sara — Chibi AI Companion

Mobile-first React + TypeScript + Three.js + Capacitor app. The product name is **Sara**.

## Included in this project
- Sara dashboard and launch companion popup with glass UI.
- Built-in procedural chibi fallback with lighting, blush, hair and procedural knit-like fabric texture.
- Character Vault: import and persist `.glb`, `.gltf` or `.vrm` in IndexedDB. GLB is recommended because it can contain textures/materials in one file. GLTF files that refer to external texture files may not load from the single-file picker.
- Three.js GLTFLoader plus `@pixiv/three-vrm` plugin to render VRM and GLB/GLTF assets. Model animation rigs/expressions are not yet mapped to Sara's mood states; imported models render, while mood motion currently animates the fallback rig.
- Memory Vault save/edit/delete/wipe.
- Gemini cloud and private Ollama-compatible endpoint settings.
- PWA service worker caches the app shell for offline launch after the first successful install/load. Capacitor also bundles the web app locally.
- Basic voice capture with browser speech recognition fallback and requested echo cancellation/noise suppression/automatic gain control.

## Offline: what works and what is required
1. **Offline app shell:** after the first online install/load, the PWA cache can reopen the dashboard and companion UI without internet. In a Capacitor APK, the built web assets are bundled.
2. **Offline AI chat:** select Private LLM / Ollama and enter an Ollama-compatible server URL that is reachable without internet. For example, a local PC running Ollama on the same Wi-Fi can use `http://192.168.1.20:11434` (replace with the PC's LAN IP). Pull the model before going offline, e.g. `ollama pull llama3.2`. Enable network access/CORS on that server as appropriate.
3. **Important Android localhost note:** `127.0.0.1` on a physical Android phone points to the phone, not your computer. Android emulator can usually reach host computer through `10.0.2.2`; a physical phone should use the computer's LAN IP.
4. **True on-device model inference:** not bundled in this starter. It requires packaging a quantized model and integrating a native Android/iOS inference runtime (for example llama.cpp through a maintained Capacitor/native plugin). Model size, RAM, CPU/GPU support and app-store policy need device-specific testing. Do not interpret a local-network Ollama server as on-device inference.
5. Gemini requires internet. Gemini is not an offline model.

## Security and privacy
- A Gemini key in localStorage is extractable from an APK. This is a development-only convenience. Production should use an authenticated backend proxy with quotas and secret storage.
- The memory store and character model are local to the app's WebView/IndexedDB. They are not encrypted or cloud-synced. Avoid storing secrets or sensitive personal data.
- Voice recognition and noise filters vary by browser/device. `echoCancellation`, `noiseSuppression` and `autoGainControl` are requests, not guarantees. VAD is only an energy threshold; it is not speaker identification.
- The browser SpeechRecognition API is not reliably available in all Capacitor Android/iOS WebViews. Use a maintained native speech-to-text plugin or a streaming STT backend for production.
- Do not use covert always-on microphone access. Ask permission, show a clear active indicator, and provide a stop control. iOS and Android background microphone policies are restrictive.
- Camera and screen-context controls in this starter are UI toggles only. They do not silently capture camera or screen. Implement native camera permission and user-initiated ReplayKit/MediaProjection flows before enabling actual capture.

## Install and build Android
Requirements: Node.js 20+, npm, Android Studio, Android SDK and JDK supported by your Capacitor/Android Gradle versions.

```bash
npm install
npm run build
npx cap add android       # first time only
npx cap sync android
npx cap open android
```

In Android Studio wait for Gradle sync, select a device/emulator and press Run. To build a debug APK from project root:

```bash
cd android
./gradlew assembleDebug
```

APK output:
`android/app/build/outputs/apk/debug/app-debug.apk`

After changing web code, run from project root:
`npm run build && npx cap sync android`

For iOS, use macOS + Xcode:
`npx cap add ios && npx cap sync ios && npx cap open ios`

## Android manifest permissions
After `npx cap add android`, edit `android/app/src/main/AndroidManifest.xml`. Add inside the root `<manifest>` (not inside `<application>`) only the permissions actually used:

```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
```

Only when implementing a real, user-visible Android microphone foreground service, also evaluate:
```xml
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MICROPHONE" />
```
A service, ongoing notification, runtime permission flow and Android-version-specific foreground-service compliance are still required; manifest lines alone do not create an always-listening service. `SYSTEM_ALERT_WINDOW` is not needed for this in-app popup and is intentionally omitted.

In `ios/App/App/Info.plist`, add `NSMicrophoneUsageDescription` and `NSCameraUsageDescription` with clear user-facing reasons before using those native features.

## Blood language
Blood is an optional experimental side note only. It is not used by the app build or production stack.

## GitHub Actions build

The workflow is at `.github/workflows/android-build.yml`. Upload the contents of this project directory to the repository root so `package.json` is at the top level. The workflow currently uses `npm install` without npm caching because this project package did not include a committed `package-lock.json`; this avoids the previous `setup-node` lockfile error. See `BUILD_CHECKLIST.md` for the full checklist.
