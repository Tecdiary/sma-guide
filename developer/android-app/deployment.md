---
title: "Android App: Deployment"
outline: deep
---

# Android App: Deployment

Finish the [checklist for rebranding](/developer/android-app/rebranding#_6-checklist) first. The application ID can't be changed after the first
upload.

## 1. The upload key

Google signs what people install. You sign what you upload, with a key of your own. Make it once:

```sh
mkdir -p ~/keys
keytool -genkeypair -v -keystore ~/keys/upload.jks -alias upload -keyalg RSA -keysize 4096 -validity 10000
```

Then create `keystore.properties` in the project folder. Git ignores it:

```properties
storeFile=/Users/you/keys/upload.jks
storePassword=your password
keyAlias=upload
```

Keep the key and its password somewhere safe besides your computer, and never share them or put them in a repository.

## 2. Build a release

1. Set `versionCode` and `versionName` in `app/build.gradle.kts` to where you want to start, and empty `CHANGELOG.md` below
   its introduction.
2. Write what is new in `CHANGELOG.md`, under a heading with the new version, in all four languages and at most 500
   characters each:

   ````
   ## 1.0.1

   ```
   <en-US>
   • What is new
   </en-US>
   <ar>
   …
   </ar>
   <es-ES>
   …
   </es-ES>
   <fr-FR>
   …
   </fr-FR>
   ```
   ````

3. Raise the version and build:

   ```sh
   tools/release.sh          # 1.0.0 becomes 1.0.1
   tools/release.sh minor    # or major, or a version such as 1.4.2
   tools/release.sh build    # the same version, with a new build number
   ```

The bundle is `build/release/vendime-<version>-<versionCode>.aab`, with the release notes in a text file beside it. The script
raises `versionCode` too, as Google Play takes each number once. If the build fails, it puts the old version back.

On Windows, raise both numbers yourself and run `gradlew.bat :app:bundleRelease`. The bundle is then
`app/build/outputs/bundle/release/app-release.aab`.

## 3. Google Play

1. In [Play Console](https://play.google.com/console), create the app and accept Play App Signing.
2. Upload the bundle under **Internal testing** first, and install the app from the link for testers.
3. If you sell in the app, set up a payments profile, create the products
   ([Rebranding](/developer/android-app/rebranding#_5-products-in-google-play)) and add your testers as license testers, so that they aren't
   charged. Products can only be bought in an app installed from Google Play.
4. Fill in the store listing, the content rating and the data safety form. The app sends what your server stores: account
   details, customers and sales, and for clocking in also location and photos if you use them.
5. Give Google a way to sign in: the address of a demo server and an account without two-factor authentication. If the
   purchase for other servers is kept, the demo server has to be under your `free.domains`.
6. If people can create an account in the app, Google also wants a web address where they can have it deleted.

Google may ask new personal developer accounts for a closed test before the app can go public. Play Console says what
applies to yours.

## 4. Outside Google Play

`./gradlew :app:assembleRelease` makes a signed APK in `app/build/outputs/apk/release` to install directly. Purchases don't
work in it, so use [option A](/developer/android-app/#option-a-your-own-server-or-customers-with-their-own-servers).

## 5. How a release build differs

- R8 removes and renames code, which can break what works in debug. Always try the release build itself.
- Only certificates that Android trusts are accepted, and local `*.test` servers aren't.
- It needs `brand.properties`.
- The purchase for other servers is asked for, unless `free.domains` is `*`.
- Screenshots of password and PIN pages are blocked.

Crash reports need `app/build/outputs/mapping/release/mapping.txt` to be readable. A bundle includes it for Google Play. For
APKs you share yourself, keep the file of every version.
