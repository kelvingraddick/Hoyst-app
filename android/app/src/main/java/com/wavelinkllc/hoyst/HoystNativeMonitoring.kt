package com.wavelinkllc.hoyst

import android.app.Application
import io.sentry.SentryEvent
import io.sentry.android.core.SentryAndroid
import io.sentry.protocol.*

/** Native errors bypass the React Native JavaScript privacy filter. */
internal object HoystNativeMonitoring {
  fun initialize(application: Application) {
    if (BuildConfig.DEBUG || BuildConfig.SENTRY_DSN.isBlank()) return
    try {
      SentryAndroid.init(application) { options ->
        options.dsn = BuildConfig.SENTRY_DSN
        options.release = "hoyst@${BuildConfig.VERSION_NAME}+${BuildConfig.VERSION_CODE}"
        options.dist = BuildConfig.VERSION_CODE.toString()
        options.environment = if (BuildConfig.ANALYTICS_INTERNAL.toBoolean()) "android-native-qa" else BuildConfig.APP_ENV
        options.isSendDefaultPii = false
        options.tracesSampleRate = 0.0
        options.isEnableAutoSessionTracking = true
        options.isEnableNdk = true
        options.isEnableScopeSync = false
        options.isAttachScreenshot = false
        options.isAttachViewHierarchy = false
        options.isAttachAnrThreadDump = false
        options.isEnableAutoActivityLifecycleTracing = false
        options.isEnableActivityLifecycleBreadcrumbs = false
        options.isEnableAppLifecycleBreadcrumbs = false
        options.isEnableSystemEventBreadcrumbs = false
        options.isEnableNetworkEventBreadcrumbs = false
        options.isEnableUserInteractionBreadcrumbs = false
        options.setBeforeBreadcrumb { _, _ -> null }
        options.setBeforeSend { event, _ -> sanitize(event) }
      }
    } catch (_: Exception) {
      // Optional diagnostics must not prevent the app from starting.
    }
  }

  fun sanitize(event: SentryEvent): SentryEvent = SentryEvent(event.timestamp).apply {
    eventId = event.eventId
    level = event.level
    platform = event.platform
    release = event.release
    dist = event.dist
    environment = event.environment
    sdk = event.sdk
    debugMeta = event.debugMeta
    setTag("privacy_filter", "native-android-v1")
    event.contexts.app?.let { original -> contexts.setApp(App().apply {
      appIdentifier = original.appIdentifier; appVersion = original.appVersion; appBuild = original.appBuild
    }) }
    event.contexts.operatingSystem?.let { original -> contexts.setOperatingSystem(OperatingSystem().apply {
      name = original.name; version = original.version; build = original.build
    }) }
    event.contexts.device?.let { original -> contexts.setDevice(Device().apply {
      family = original.family; model = original.model; modelId = original.modelId
      archs = original.archs; isSimulator = original.isSimulator
    }) }
    event.contexts.runtime?.let { original -> contexts.setRuntime(SentryRuntime().apply {
      name = original.name; version = original.version
    }) }
    exceptions = event.exceptions?.map { original -> SentryException().apply {
      type = original.type; module = original.module; threadId = original.threadId
      value = "Error details withheld for privacy"
      mechanism = original.mechanism?.let { m -> Mechanism().apply {
        type = m.type; isHandled = m.isHandled; synthetic = m.synthetic
      } }
      stacktrace = sanitizeStack(original.stacktrace)
    } }
    threads = event.threads?.map { original -> SentryThread().apply {
      id = original.id; isCrashed = original.isCrashed; isCurrent = original.isCurrent; isMain = original.isMain
      stacktrace = sanitizeStack(original.stacktrace)
    } }
  }

  private fun sanitizeStack(stack: SentryStackTrace?): SentryStackTrace? = stack?.let {
    SentryStackTrace(it.frames?.map { original -> SentryStackFrame().apply {
      filename = original.filename?.substringBefore('?')?.substringBefore('#')
      function = original.function; module = original.module
      lineno = original.lineno; colno = original.colno; isInApp = original.isInApp
      instructionAddr = original.instructionAddr; imageAddr = original.imageAddr
      symbolAddr = original.symbolAddr; isNative = original.isNative
      `package` = original.`package`; rawFunction = original.rawFunction; symbol = original.symbol
    } })
  }
}
