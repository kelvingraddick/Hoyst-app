package com.wavelinkllc.hoyst

import android.app.Activity
import android.os.Bundle
import io.sentry.Sentry
import android.util.Log
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.BridgeReactContext
import io.invertase.firebase.common.ReactNativeFirebaseModule

/** Explicit local QA entry point. This source set is excluded from public builds. */
class HoystNativeCrashProbeActivity : Activity() {
  private external fun crashNative()
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    when (intent.getStringExtra("kind")) {
      "firestore-executor" -> {
        // Deterministically reproduce the shutdown window using the real native
        // modules. No backend calls or snapshots containing user data are needed.
        val context = BridgeReactContext(applicationContext)
        for (kind in listOf("Collection", "Document")) {
          val type = Class.forName("io.invertase.firebase.firestore.ReactNativeFirebaseFirestore${kind}Module")
          val module = type.getDeclaredConstructor(ReactApplicationContext::class.java).apply {
            isAccessible = true
          }.newInstance(context) as ReactNativeFirebaseModule
          val executor = if (kind == "Collection") module.getTransactionalExecutor("987654") else module.executor
          executor.shutdownNow()
          val args: Array<Class<*>> = if (kind == "Collection") arrayOf(
            String::class.java, String::class.java, Int::class.javaPrimitiveType!!,
            Class.forName("com.google.firebase.firestore.QuerySnapshot"), Class.forName("com.google.firebase.firestore.MetadataChanges"),
          ) else arrayOf(
            String::class.java, String::class.java, Int::class.javaPrimitiveType!!,
            Class.forName("com.google.firebase.firestore.DocumentSnapshot"),
          )
          val method = type.getDeclaredMethod("sendOnSnapshotEvent", *args).apply { isAccessible = true }
          if (kind == "Collection") method.invoke(module, "[DEFAULT]", "(default)", 987654, null, Class.forName("com.google.firebase.firestore.MetadataChanges").getField("EXCLUDE").get(null))
          else method.invoke(module, "[DEFAULT]", "(default)", 987654, null)
          module.invalidate()
          Log.i("HoystFirestoreQa", "$kind rejected-executor regression passed")
        }
        finish()
      }
      "handled" -> {
        Sentry.captureException(IllegalStateException("Hoyst controlled native QA receipt"))
        Sentry.flush(5000)
        finish()
      }
      "java" -> throw IllegalStateException("Hoyst controlled native Java QA crash")
      "ndk" -> {
        System.loadLibrary("hoyst_qa_probe")
        crashNative()
      }
      else -> finish()
    }
  }
}
