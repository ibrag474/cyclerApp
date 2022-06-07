import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import * as Notifications from 'expo-notifications';
import { getRideNotifications } from '../api/notificationsApi';
import { NEW_RIDE_NOTIFICATION_FETCH_TASK } from '@env'
import i18n from '../i18n';

const BACKGROUND_FETCH_TASK = NEW_RIDE_NOTIFICATION_FETCH_TASK;

export default class NewRideNotificationFetch {
    //Note: This needs to be called in the global scope (e.g outside of your React components)
    static defineTask() {
        if (!TaskManager.isTaskDefined()) {
            TaskManager.defineTask(BACKGROUND_FETCH_TASK, async () => {
                getRideNotifications()
                    .then(async res => {
                        if (res.newRidesCount > 0) {
                            Notifications.scheduleNotificationAsync({
                                content: {
                                    title: i18n.t("newRideLocalNotifTitle"),
                                    body: i18n.t(
                                        "newRideLocalNotifBody",
                                        { newRides: res.newRidesCount }
                                    )
                                },
                                trigger: {
                                    hour: 18,
                                    minute: 30,
                                    repeats: false
                                },
                            });
                        }
                    })
                return BackgroundFetch.BackgroundFetchResult.NewData;
            })
            return new NewRideNotificationFetch()
        }
    }

    async registerBackgroundFetchAsync() {
        return BackgroundFetch.registerTaskAsync(BACKGROUND_FETCH_TASK, {
            minimumInterval: 86400, // seconds
            stopOnTerminate: false, // android only,
            startOnBoot: true, // android only
        });
    }

    async unregisterBackgroundFetchAsync() {
        return BackgroundFetch.unregisterTaskAsync(BACKGROUND_FETCH_TASK);
    }
}