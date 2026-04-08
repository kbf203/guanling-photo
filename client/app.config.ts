import { ExpoConfig, ConfigContext } from 'expo/config';

const projectId = process.env.COZE_PROJECT_ID || process.env.EXPO_PUBLIC_COZE_PROJECT_ID;

export default ({ config }: ConfigContext): ExpoConfig => {
  return {
    ...config,
    "name": "影像智拍",
    "slug": "guanling-photo",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "guanling",
    "userInterfaceStyle": "automatic",
    "newArchEnabled": true,
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": `com.guanling.photo${projectId || ''}`,
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#1a1a2e"
      },
      "package": `com.guanling.photo${projectId ? projectId.replace(/-/g, '') : 'app'}`,
      "permissions": [
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE",
        "READ_MEDIA_IMAGES"
      ]
    },
    "web": {
      "bundler": "metro",
      "output": "single",
      "favicon": "./assets/images/favicon.png"
    },
    "plugins": [
      "expo-router",
      [
        "expo-splash-screen",
        {
          "image": "./assets/images/splash-icon.png",
          "imageWidth": 200,
          "resizeMode": "contain",
          "backgroundColor": "#1a1a2e"
        }
      ],
      [
        "expo-image-picker",
        {
          "photosPermission": "允许影像智拍App访问您的相册，以便您上传或保存图片。",
          "cameraPermission": "允许影像智拍App使用您的相机，以便您直接拍摄照片上传。",
          "microphonePermission": "允许影像智拍App访问您的麦克风，以便您拍摄带有声音的视频。"
        }
      ],
      [
        "expo-camera",
        {
          "cameraPermission": "影像智拍App需要访问相机以拍摄照片和视频。",
          "microphonePermission": "影像智拍App需要访问麦克风以录制视频声音。",
          "recordAudioAndroid": true
        }
      ]
    ],
    "experiments": {
      "typedRoutes": true
    },
    "extra": {
      "eas": {
        "projectId": "ac986b25-7b82-44dc-ac01-c493e8b1c9cd"
      }
    }
  }
}
