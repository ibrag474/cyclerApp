package com.cyqler.cyqler.trackerService;

import static com.google.android.gms.location.LocationRequest.PRIORITY_BALANCED_POWER_ACCURACY;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.location.Location;
import android.os.Build;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.annotation.RequiresApi;
import androidx.core.app.ActivityCompat;

import com.cyqler.cyqler.BuildConfig;
import com.cyqler.cyqler.R;
import com.cyqler.cyqler.trackerService.activityRecorder.ActivityRecorderService;
import com.google.android.gms.location.ActivityTransition;
import com.google.android.gms.location.ActivityTransitionEvent;
import com.google.android.gms.location.ActivityTransitionResult;
import com.google.android.gms.location.DetectedActivity;
import com.google.android.gms.location.FusedLocationProviderClient;
import com.google.android.gms.location.LocationServices;
import com.google.android.gms.tasks.CancellationToken;
import com.google.android.gms.tasks.OnFailureListener;
import com.google.android.gms.tasks.OnSuccessListener;
import com.google.android.gms.tasks.OnTokenCanceledListener;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class ActionTransitionReceiver extends BroadcastReceiver {

    private final String TAG = ActionTransitionReceiver.this.getClass().getSimpleName();
    private final String TRANSITIONS_RECEIVER_ACTION =
            BuildConfig.APPLICATION_ID + "TRANSITIONS_RECEIVER_ACTION";

    private FusedLocationProviderClient fusedLocationClient;

    private static String toActivityString(int activity) {
        switch (activity) {
            case DetectedActivity.STILL:
                return "STILL";
            case DetectedActivity.WALKING:
                return "WALKING";
                case DetectedActivity.ON_BICYCLE:
                    return "ON_BICYCLE";
            default:
                return "UNKNOWN";
        }
    }

    private static String toTransitionType(int transitionType) {
        switch (transitionType) {
            case ActivityTransition.ACTIVITY_TRANSITION_ENTER:
                return "ENTER";
            case ActivityTransition.ACTIVITY_TRANSITION_EXIT:
                return "EXIT";
            default:
                return "UNKNOWN";
        }
    }

    @RequiresApi(api = Build.VERSION_CODES.O)
    @Override
    public void onReceive(Context context, Intent intent) {
        Log.d(TAG, "onReceive(): " + intent);

        if (!TextUtils.equals(TRANSITIONS_RECEIVER_ACTION, intent.getAction())) {

            /*printToScreen("Received an unsupported action in TransitionsReceiver: action = " +
                    intent.getAction());*/
            Log.d(TAG, "Received an unsupported action in TransitionsReceiver: action = " +
                    intent.getAction());
            return;
        }

        // TODO: Extract activity transition information from listener.
        if (ActivityTransitionResult.hasResult(intent)) {
            fusedLocationClient = LocationServices.getFusedLocationProviderClient(context);
            ActivityTransitionResult result = ActivityTransitionResult.extractResult(intent);

            for (ActivityTransitionEvent event : result.getTransitionEvents()) {

                String info = "Transition: " + toActivityString(event.getActivityType()) +
                        " (" + toTransitionType(event.getTransitionType()) + ")" + "   " +
                        new SimpleDateFormat("HH:mm:ss", Locale.US).format(new Date());

                //printToScreen(info);
                Log.d(TAG, info);
                sendNotification(context, info);
                if (ActivityCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION)
                        != PackageManager.PERMISSION_GRANTED
                        || ActivityCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION)
                        != PackageManager.PERMISSION_GRANTED
                        || ActivityCompat.checkSelfPermission(context, Manifest.permission.ACCESS_BACKGROUND_LOCATION)
                        != PackageManager.PERMISSION_GRANTED) {
                    return;
                }
                fusedLocationClient.getCurrentLocation(
                                PRIORITY_BALANCED_POWER_ACCURACY,
                                new CancellationToken() {
                                    @NonNull
                                    @Override
                                    public CancellationToken onCanceledRequested(@NonNull OnTokenCanceledListener onTokenCanceledListener) {
                                        return null;
                                    }

                                    @Override
                                    public boolean isCancellationRequested() {
                                        return false;
                                    }
                                })
                        .addOnSuccessListener(new OnSuccessListener<Location>() {
                            @Override
                            public void onSuccess(Location location) {
                                recordActivity(context, event, location);
                            }
                        })
                        .addOnFailureListener(new OnFailureListener() {
                            @Override
                            public void onFailure(@NonNull Exception e) {
                                e.printStackTrace();
                            }
                        });
            }
        }
    }

    private void recordActivity(Context context, ActivityTransitionEvent event, Location location) {
        Intent activityRecServiceIntent = new Intent(context, ActivityRecorderService.class);
        Bundle bundle = new Bundle();

        bundle.putString("event", "recordActivity");
        bundle.putString("activityType", toActivityString(event.getActivityType()));
        bundle.putString("transitionType", toTransitionType(event.getTransitionType()));
        bundle.putDouble("transitionLat", location.getLatitude());
        bundle.putDouble("transitionLon", location.getLongitude());
        bundle.putString("transitionTime",
                new SimpleDateFormat("HH:mm:ss", Locale.US).format(new Date()));
        activityRecServiceIntent.putExtras(bundle);

        context.startService(activityRecServiceIntent);
    }

    @RequiresApi(api = Build.VERSION_CODES.O)
    private void sendNotification(Context context, String info) {
        NotificationManager notif = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification notify = new Notification.Builder(context, "0")
                .setContentTitle("Activity transition detected")
                .setContentText(info)
                .setSmallIcon(R.drawable.notification_icon)
                .build();

        CharSequence name = "Test";
        String description = "Test description";
        int importance = NotificationManager.IMPORTANCE_DEFAULT;
        NotificationChannel channel = new NotificationChannel("0", name, importance);
        channel.setDescription(description);
        // Register the channel with the system; you can't change the importance
        // or other notification behaviors after this
        NotificationManager notificationManager = context.getSystemService(NotificationManager.class);
        notificationManager.createNotificationChannel(channel);
        notif.notify(0, notify);
    }
}