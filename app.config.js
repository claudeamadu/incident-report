module.exports = {
  expo: {
    name: "OakRidge Safe Hub",
    slug: "incident-report",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "incidentreport",
    userInterfaceStyle: "automatic",
    ios: {
      icon: "./assets/images/icon.png",
      config: {
        googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || ""
      }
    },
    android: {
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/images/icon.png",
        backgroundImage: "./assets/images/icon.png",
        monochromeImage: "./assets/images/icon.png"
      },
      config: {
        googleMaps: {
          apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || ""
        }
      },
      predictiveBackGestureEnabled: false,
      package: "com.claudeamadu.incidentreport"
    },
    web: {
      output: "static",
      favicon: "./assets/images/icon.png"
    },
    plugins: [
      "expo-router",
      [
        "expo-splash-screen",
        {
          backgroundColor: "#208AEF",
          image: "./assets/images/icon.png",
          imageWidth: 76
        }
      ],
      "expo-image"
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true
    },
    extra: {
      router: {},
      eas: {
        projectId: "dfb0d13b-f792-4495-aa58-2d948b5f0fbf"
      }
    }
  }
};
