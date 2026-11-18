#include <jni.h>

// Local QA only: a named, symbolicated frame without application/user content.
__attribute__((noinline)) static void HoystNativeQaCrash() {
  volatile int *address = nullptr;
  *address = 1;
}

extern "C" JNIEXPORT void JNICALL
Java_com_wavelinkllc_hoyst_HoystNativeCrashProbeActivity_crashNative(JNIEnv *, jobject) {
  HoystNativeQaCrash();
}
