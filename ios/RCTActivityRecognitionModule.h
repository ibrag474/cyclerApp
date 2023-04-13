//
//  RCTActivityRecognitionModule.h
//  Cyqler
//
//  Created by Ibragim on 2023-04-13.
//
#import <CoreMotion/CoreMotion.h>

@interface RCTActivityRecognitionModule : NSObject <RCTBridgeModule> {
  CMMotionActivityManager *_activityManager;
}
@end
