package com.wavelinkllc.hoyst

import io.sentry.*
import io.sentry.protocol.*
import java.io.StringWriter
import org.junit.Assert.*
import org.junit.Test

class HoystNativeMonitoringTest {
  @Test fun nativePayloadDropsPrivateContentAndRetainsCrashStructure() {
    val frame = SentryStackFrame().apply {
      filename = "libhoyst.so?private-token"; function = "saveTapIn"; lineno = 42
      instructionAddr = "0x1234"; vars = mapOf("secret" to "private-note")
      unknown = mapOf("context_line" to "private-content")
    }
    val original = SentryEvent().apply {
      release = "hoyst@1.0+2"; dist = "2"; environment = "android-native-qa"
      user = User().apply { id = "private-uid"; email = "private@example.invalid"; ipAddress = "192.0.2.1" }
      request = Request().apply { url = "https://hoyst.app/join/private-code" }
      message = Message().apply { formatted = "private-message" }
      setExtra("note", "private-note"); setTag("circle", "private-code")
      addBreadcrumb(Breadcrumb("private-breadcrumb"))
      contexts["private-context"] = mapOf("text" to "private-text")
      contexts.setDevice(Device().apply { model = "Pixel"; name = "private-name"; id = "private-id" })
      exceptions = listOf(SentryException().apply {
        type = "RuntimeException"; value = "private-exception"
        mechanism = Mechanism().apply { type = "UncaughtExceptionHandler"; isHandled = false; data = mapOf("private-key" to "private-value") }
        stacktrace = SentryStackTrace(listOf(frame))
      })
      threads = listOf(SentryThread().apply {
        id = 1; name = "private-thread"; isCrashed = true
        stacktrace = SentryStackTrace(listOf(frame))
      })
    }
    val safe = HoystNativeMonitoring.sanitize(original)
    val json = StringWriter().also { SentryOptions().serializer.serialize(safe, it) }.toString()
    assertFalse(json.contains("private"))
    assertFalse(json.contains("192.0.2.1"))
    assertEquals("hoyst@1.0+2", safe.release)
    assertEquals("native-android-v1", safe.getTag("privacy_filter"))
    assertEquals("Pixel", safe.contexts.device?.model)
    assertEquals("libhoyst.so", safe.exceptions?.first()?.stacktrace?.frames?.first()?.filename)
    assertEquals("0x1234", safe.threads?.first()?.stacktrace?.frames?.first()?.instructionAddr)
    assertEquals(false, safe.exceptions?.first()?.mechanism?.isHandled)
    assertEquals("private-uid", original.user?.id)
  }
}
