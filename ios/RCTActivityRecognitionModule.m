//
//  RCTActivityRecognitionModule.m
//  Cyqler
//
//  Created by Ibragim on 2023-04-13.
//
#import <React/RCTBridgeModule.h>
#import <Foundation/Foundation.h>
#import "RCTActivityRecognitionModule.h"


@implementation RCTActivityRecognitionModule

RCT_EXPORT_MODULE(ActivityRecognitionModule);

RCT_EXPORT_METHOD(createCalendarEvent:(NSString *)name location:(NSString *)location)
{
}

RCT_EXPORT_METHOD(startMotionActivityUpdates) {
    NSLog(@"Cyqler startMotionActivityUpdates called");
    _activityManager = [[CMMotionActivityManager alloc] init];
    
    NSOperationQueue *queue = [[NSOperationQueue alloc] init];
    [_activityManager startActivityUpdatesToQueue:queue withHandler:^(CMMotionActivity *activity) {
        dispatch_async(dispatch_get_main_queue(), ^{
            if (activity.stationary) {
              NSLog(@"User is stationary");
            } else if (activity.walking) {
                NSLog(@"User started walking");
            } else if (activity.cycling) {
              NSLog(@"User started cycling");
            } else if (activity.unknown) {
              NSLog(@"User started unknown activity");
            }
        });
    }];
}
@end
