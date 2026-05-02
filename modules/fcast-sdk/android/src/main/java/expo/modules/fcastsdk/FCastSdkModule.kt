package expo.modules.fcastsdk

import android.content.Intent
import android.webkit.CookieManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.fcast.sender_sdk.CastContext
import org.fcast.sender_sdk.CastingDevice
import org.fcast.sender_sdk.DeviceConnectionState
import org.fcast.sender_sdk.DeviceDiscovererEventHandler
import org.fcast.sender_sdk.DeviceEventHandler
import org.fcast.sender_sdk.DeviceInfo
import org.fcast.sender_sdk.KeyEvent
import org.fcast.sender_sdk.LoadRequest
import org.fcast.sender_sdk.LogLevelFilter
import org.fcast.sender_sdk.MediaEvent
import org.fcast.sender_sdk.NsdDeviceDiscoverer
import org.fcast.sender_sdk.PlaybackState
import org.fcast.sender_sdk.Source
import org.fcast.sender_sdk.initLogger
import java.util.concurrent.ConcurrentHashMap

class FCastSdkModule : Module() {

  private val castContext = CastContext()
  private var discoverer: NsdDeviceDiscoverer? = null
  private var currentDevice: CastingDevice? = null

  // Store discovered devices by name so we can reconnect by name from JS.
  private val knownDevices = ConcurrentHashMap<String, DeviceInfo>()

  override fun definition() = ModuleDefinition {
    Name("FCastSdk")

    Events(
      "onDeviceAvailable",
      "onDeviceChanged",
      "onDeviceRemoved",
      "onConnectionStateChanged",
      "onPlaybackStateChanged",
      "onTimeChanged",
      "onDurationChanged",
      "onVolumeChanged",
      "onPlaybackError",
    )

    OnCreate {
      initLogger(LogLevelFilter.DEBUG)
    }

    AsyncFunction("startDiscovery") {
      val context = appContext.reactContext
        ?: throw Exception("No application context available")

      knownDevices.clear()

      val handler = object : DeviceDiscovererEventHandler {
        override fun deviceAvailable(info: DeviceInfo) {
          knownDevices[info.name] = info
          sendEvent("onDeviceAvailable", deviceInfoToMap(info))
        }
        override fun deviceChanged(info: DeviceInfo) {
          knownDevices[info.name] = info
          sendEvent("onDeviceChanged", deviceInfoToMap(info))
        }
        override fun deviceRemoved(name: String) {
          knownDevices.remove(name)
          sendEvent("onDeviceRemoved", mapOf("name" to name))
        }
      }

      discoverer = NsdDeviceDiscoverer(context, handler)
    }

    AsyncFunction("stopDiscovery") {
      discoverer = null
    }

    AsyncFunction("connectToDevice") { deviceName: String ->
      val info = knownDevices[deviceName]
        ?: throw Exception("Device '$deviceName' not found. Start discovery first.")
      val device = castContext.createDeviceFromInfo(info)
      val handler = makeDeviceEventHandler(device)
      device.connect(null, handler, 5000u)
      currentDevice = device
    }

    AsyncFunction("disconnect") {
      currentDevice?.disconnect()
      currentDevice = null
    }

    AsyncFunction("cast") { url: String, contentType: String ->
      val device = currentDevice ?: throw Exception("Not connected to any device")
      // Pull cookies from the WebView's store so the receiver can authenticate
      // against gated streaming endpoints (e.g. /stream that requires a session).
      val cookieHeader = CookieManager.getInstance().getCookie(url)
      val headers: Map<String, String>? =
        if (!cookieHeader.isNullOrBlank()) mapOf("Cookie" to cookieHeader) else null
      device.load(
        LoadRequest.Url(
          contentType = contentType,
          url = url,
          resumePosition = 0.0,
          speed = null,
          volume = null,
          metadata = null,
          requestHeaders = headers,
        )
      )
    }

    AsyncFunction("pause") {
      currentDevice?.pausePlayback() ?: throw Exception("Not connected")
    }

    AsyncFunction("play") {
      currentDevice?.resumePlayback() ?: throw Exception("Not connected")
    }

    AsyncFunction("seek") { time: Double ->
      currentDevice?.seek(time) ?: throw Exception("Not connected")
    }

    AsyncFunction("stop") {
      currentDevice?.stopPlayback() ?: throw Exception("Not connected")
    }

    AsyncFunction("setVolume") { volume: Double ->
      currentDevice?.changeVolume(volume) ?: throw Exception("Not connected")
    }

    AsyncFunction("getSharedUrl") {
      val activity = appContext.currentActivity ?: return@AsyncFunction null
      val intent = activity.intent ?: return@AsyncFunction null
      if (intent.action == Intent.ACTION_SEND && intent.type == "text/plain") {
        intent.getStringExtra(Intent.EXTRA_TEXT)
      } else {
        null
      }
    }
  }

  private fun makeDeviceEventHandler(device: CastingDevice): DeviceEventHandler =
    object : DeviceEventHandler {
      override fun connectionStateChanged(state: DeviceConnectionState) {
        val stateStr = when (state) {
          is DeviceConnectionState.Connecting -> "connecting"
          is DeviceConnectionState.Connected -> "connected"
          else -> "disconnected"
        }
        sendEvent("onConnectionStateChanged", mapOf("state" to stateStr))
      }
      override fun volumeChanged(volume: Double) =
        sendEvent("onVolumeChanged", mapOf("volume" to volume))
      override fun timeChanged(time: Double) =
        sendEvent("onTimeChanged", mapOf("time" to time))
      override fun playbackStateChanged(state: PlaybackState) =
        sendEvent("onPlaybackStateChanged", mapOf("state" to state.name))
      override fun durationChanged(duration: Double) =
        sendEvent("onDurationChanged", mapOf("duration" to duration))
      override fun speedChanged(speed: Double) {}
      override fun sourceChanged(source: Source) {}
      override fun keyEvent(event: KeyEvent) {}
      override fun mediaEvent(event: MediaEvent) {}
      override fun playbackError(message: String) =
        sendEvent("onPlaybackError", mapOf("message" to message))
    }

  private fun deviceInfoToMap(info: DeviceInfo): Map<String, Any> {
    val addresses = info.addresses.map { it.toString() }
    return mapOf(
      "name" to info.name,
      "addresses" to addresses,
      "port" to info.port.toInt(),
      "protocol" to info.protocol.name,
    )
  }
}
