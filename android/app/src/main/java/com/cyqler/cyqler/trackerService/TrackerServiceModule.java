package com.cyqler.cyqler.trackerService;

import android.content.Intent;
import android.os.Build;
import android.util.Log;

import androidx.annotation.RequiresApi;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

public class TrackerServiceModule extends ReactContextBaseJavaModule {

    private final String moduleName = TrackerServiceModule.this.getClass().getSimpleName();

    TrackerServiceModule(ReactApplicationContext context) {
        super(context);
    }

    @Override
    public String getName() {
        return moduleName;
    }

    @RequiresApi(api = Build.VERSION_CODES.O)
    @ReactMethod
    public void startActivityTrackingService() {
        Log.d(moduleName, "startActivityTrackingService: called");
        Intent serviceIntent =
                new Intent(getReactApplicationContext(), ActivityTransitionTrackingService.class);
        getReactApplicationContext().startForegroundService(serviceIntent);
    }
}
