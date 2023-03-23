import { NativeModules, Platform, PermissionsAndroid } from 'react-native'

const { TrackerServiceModule } = NativeModules;

export async function startTrackerService() {
    if (Platform.OS == "android") {
        try {
            const granted = await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.ACTIVITY_RECOGNITION,
              {
                title: 'Cyqler needs activity recognition permission',
                message:
                  "Cyqler needs activity recognition permission to track your bicycle rides",
                buttonPositive: 'OK',
              },
            );
            console.log(granted)
            if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                TrackerServiceModule.startActivityTrackingService()
            } else {
              console.log('Activity recognition permission denied');
            }
          } catch (err) {
            console.error(err);
          }
    }
}