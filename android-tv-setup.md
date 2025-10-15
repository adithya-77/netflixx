# Android TV APK Setup Guide

## Prerequisites
- Node.js installed
- Android Studio installed
- Java Development Kit (JDK) 11 or higher

## Step 1: Install Capacitor
```bash
# In your project directory
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android
```

## Step 2: Initialize Capacitor
```bash
# Initialize with your app details
npx cap init "My OTT App" "com.yourcompany.myottapp"

# Add Android platform
npx cap add android
```

## Step 3: Configure for Android TV
Edit `android/app/src/main/AndroidManifest.xml`:
```xml
<uses-feature
    android:name="android.software.leanback"
    android:required="true" />
<uses-feature
    android:name="android.hardware.touchscreen"
    android:required="false" />

<activity
    android:name="com.getcapacitor.BridgeActivity"
    android:exported="true"
    android:launchMode="singleTask"
    android:theme="@style/AppTheme"
    android:screenOrientation="landscape">
    
    <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
        <category android:name="android.intent.category.LEANBACK_LAUNCHER" />
    </intent-filter>
</activity>
```

## Step 4: Build and Deploy
```bash
# Build your React app
npm run build

# Sync with Android project
npx cap sync android

# Open in Android Studio
npx cap open android
```

## Step 5: Generate APK
In Android Studio:
1. Go to Build → Generate Signed Bundle/APK
2. Choose APK
3. Create new keystore or use existing
4. Build APK
5. Install on Android TV device

## Alternative: Direct APK Generation
```bash
# Build debug APK
cd android
./gradlew assembleDebug

# APK will be in: android/app/build/outputs/apk/debug/
```
