import React from 'react';
import 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as Linking from 'expo-linking';
import { navigationRef } from './RootNavigation';
import * as StatusBar from 'expo-status-bar';
import { osName } from 'expo-device';

import MessagesScreen from './components/screens/messagesScreen';
import FiltersScreen from './components/screens/filtersScreen';
import NewRideScreen from './components/screens/newRide/newRideScreen';
import MyStravaRidesScreen from './components/screens/newRide/myStravaRidesScreen';
import EditRideScreen from './components/screens/editRideScreen';
import RideScreen from './components/screens/ride/rideScreen';
import RideCommentsScreen from './components/screens/ride/commentsScreen';
import MyRidesScreen from './components/screens/myRidesScreen';
import SettingsScreen from './components/screens/settings/settingsScreen';
import HomeScreen from './components/screens/homeScreen';
import LoginScreen from './components/screens/login/loginScreen';
import GetStartedScreen from './components/screens/login/getStartedScreen';
import ImageViewerScreen from './components/screens/imageViewerScreen';
import NotificationSettingsScreen from './components/screens/settings/notificationsScreen';
import NewRideNotificationSettingsScreen from './components/screens/settings/newRideNotificationSettingsScreen';
import MapScreen from './components/screens/map/mapScreen';
import MyAccountScreen from './components/screens/settings/myAccountScreen';
import AccountScreen from './components/screens/account/accountScreen';
import LegalInfoScreen from './components/screens/settings/legalInfoScreen';
import RideParticpantsScreen from "./components/screens/ride/rideParticipantsScreen";
import AllowNotificationScreen from "./components/screens/login/allowNotificationScreen";

import amp from "./utils/analyticsAmplitude"

const Stack = createStackNavigator();

const config = {
  screens: {
    Ride: {
      path: "ride/:rideId",
      parse: {
        rideId: (rideId) => `${rideId}`,
      },
    },
    RideComments: {
      path: "discussion/:rideId",
      parse: {
        rideId: (rideId) => `${rideId}`,
      },
    },
  },
};

export default class App extends React.Component {
  state = {
    appIsReady: false,
    initialRouteName: ''
  }

  linking = {
    prefixes: ["cyqler://app"],
    config
  };

  async componentDidMount() {
    if (osName == "Android") {
      StatusBar.setStatusBarTranslucent(true)
      StatusBar.setStatusBarBackgroundColor("transparent")
    }
    StatusBar.setStatusBarStyle("auto")
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: true,
      }),
    });
    notificationsPermission()
    setDefaultPreferences()
    SecureStore.getItemAsync("refreshToken").then(value => {
      if (!value) {
        amp.track("NOT_LOGGED_IN_USER_ENTERED")
        this.setState({
          appIsReady: true,
          initialRouteName: "GetStarted"
        })
      } else {
        amp.track("LOGGED_IN_USER_ENTERED")
        this.setState({
          appIsReady: true,
          initialRouteName: "Home"
        })
      }
    })
    // notification click handling
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      Linking.openURL(data.url)
      subscription.remove()
    })
  }

  render() {
    if (!this.state.appIsReady) {
      return null;
    }
    return (
      <NavigationContainer ref={navigationRef} linking={this.linking}>
        <Stack.Navigator
          initialRouteName={this.state.initialRouteName}
          screenOptions={{
            headerShown: false
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Messages" component={MessagesScreen} />
          <Stack.Screen name="Filters" component={FiltersScreen} />
          <Stack.Screen name="NewRide" component={NewRideScreen} />
          <Stack.Screen name="MyStravaRides" component={MyStravaRidesScreen} />
          <Stack.Screen name="EditRide" component={EditRideScreen} />
          <Stack.Screen name="Ride" component={RideScreen} />
          <Stack.Screen name="RideComments" component={RideCommentsScreen} />
          <Stack.Screen name="MyRides" component={MyRidesScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
          <Stack.Screen name="NewRideNotificationSettings" component={NewRideNotificationSettingsScreen} />
          <Stack.Screen name="GetStarted" component={GetStartedScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="ImageViewer" component={ImageViewerScreen} />
          <Stack.Screen name="Map" component={MapScreen} />
          <Stack.Screen name="Account" component={AccountScreen} />
          <Stack.Screen name="MyAccount" component={MyAccountScreen} />
          <Stack.Screen name="LegalInfo" component={LegalInfoScreen} />
          <Stack.Screen name="RideParticpants" component={RideParticpantsScreen} />
          <Stack.Screen name="AllowNotification" component={AllowNotificationScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    )
  }
}

const notificationsPermission = async () => {
  let permission = await Notifications.getPermissionsAsync()
  if (permission.status !== 'granted') {
    let { status } = await Notifications.requestPermissionsAsync()
  }
}

const setDefaultPreferences = async () => {
  const ridesFilter = await AsyncStorage.getItem('rides_filter')
  const dateLow = new Date(), dateHigh = new Date()
  dateHigh.setDate(dateLow.getDate() + 60)
  //if (ridesFilter == null) {
    AsyncStorage.setItem('rides_filter', JSON.stringify({
      onlyMyRides: false,
      onlyFriendRides: false,
      bikeType: null,
      groupType: null,
      maxStartDist: 100,
      avgSpdLow: null,
      avgSpdHigh: null,
      preferedDistLow: null,
      preferedDistHigh: null,
      rideTimeLow: 0,
      rideTimeHigh: 24,
      rideDateLow: dateLow,
      rideDateHigh: dateHigh,
      wattsKgLow: null,
      wattsKgHigh: null
    }))
  /*} else {
    let parsed = JSON.parse(ridesFilter)
    parsed.rideDateLow = dateLow
    parsed.rideDateHigh = dateHigh
    AsyncStorage.setItem('rides_filter', JSON.stringify(parsed))
  }*/

  if (await AsyncStorage.getItem("showAllowNotificationReminder") == null) {
    AsyncStorage.setItem('showAllowNotificationReminder', JSON.stringify(true))
  }

  let settings = JSON.parse(await AsyncStorage.getItem('settings'))
  if (settings != null) {
    if (!settings.hasOwnProperty("onlyMyRides")) settings.onlyMyRides = false
    if (!settings.hasOwnProperty("onlyFriendRides")) settings.onlyFriendRides = false
    if (!settings.hasOwnProperty("bikeType")) settings.bikeType = 'road'
    if (!settings.hasOwnProperty("groupType")) settings.groupType = 'A'
    if (!settings.hasOwnProperty("avgSpd")) settings.avgSpd = 20
    if (!settings.hasOwnProperty("preferedDistLow")) settings.preferedDistLow = 0
    if (!settings.hasOwnProperty("preferedDistHigh")) settings.preferedDistHigh = 100
    if (!settings.hasOwnProperty("measureSystem")) settings.measureSystem = "metric"
    if (!settings.hasOwnProperty("use24Hour")) settings.use24Hour = true
  } else {
    settings = {}
    settings.onlyMyRides = false
    settings.onlyFriendRides = false
    settings.bikeType = 'road'
    settings.groupType = 'A'
    settings.avgSpd = 20
    settings.preferedDistLow = 0
    settings.preferedDistHigh = 100
    settings.measureSystem = "metric"
    settings.use24Hour = true
  }

  AsyncStorage.setItem('settings', JSON.stringify(settings))
}