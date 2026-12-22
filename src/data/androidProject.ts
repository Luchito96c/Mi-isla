import { ACCENT_THEMES, DEVICE_PRESETS, type NotchConfig, type ProjectFile } from '../types/notch';

function hexToKotlinColor(hex: string): string {
  const clean = hex.replace('#', '').toUpperCase();
  return `Color(0xFF${clean})`;
}

/**
 * Genera el proyecto Android Studio completo en Kotlin + Jetpack Compose
 * inyectando la configuración actual del simulador directamente en NotchState.kt.
 */
export function generateAndroidProject(config: NotchConfig): ProjectFile[] {
  const theme = ACCENT_THEMES.find((t) => t.id === config.themeId) ?? ACCENT_THEMES[0];
  const device = DEVICE_PRESETS.find((d) => d.id === config.deviceId) ?? DEVICE_PRESETS[0];
  const opacityFloat = (config.capsuleOpacity / 100).toFixed(2);
  const dampingFloat = config.springDamping.toFixed(2);
  const stiffnessFloat = config.springStiffness.toFixed(1);

  return [
    {
      path: 'settings.gradle.kts',
      folder: 'Raíz del proyecto',
      name: 'settings.gradle.kts',
      language: 'gradle',
      description: 'Declara los repositorios oficiales de Google/Maven y el módulo :app.',
      content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        // Necesario para resolver com.github.skydoves:cloudy
        maven { url = uri("https://jitpack.io") }
    }
}

rootProject.name = "DynamicNotch"
include(":app")
`,
    },
    {
      path: 'build.gradle.kts',
      folder: 'Raíz del proyecto',
      name: 'build.gradle.kts',
      language: 'gradle',
      description: 'Plugins principales de Android Gradle Plugin, Kotlin y Compose Compiler.',
      content: `// Archivo Gradle raíz del proyecto DynamicNotch.
// Aquí solo declaramos las versiones de los plugins sin aplicarlos directamente.
plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.20" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.20" apply false
}
`,
    },
    {
      path: 'gradle.properties',
      folder: 'Raíz del proyecto',
      name: 'gradle.properties',
      language: 'properties',
      description: 'Memoria para Gradle y compatibilidad con AndroidX.',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
    },
    {
      path: 'app/build.gradle.kts',
      folder: 'app',
      name: 'build.gradle.kts',
      language: 'gradle',
      description: 'Configuración del módulo :app con Min SDK 26 (Android 8.0), Target SDK 34 (Android 14) y soporte hasta Android 16.',
      content: `// Archivo Gradle del módulo principal (:app).
// Configurado para Android 8.0 Oreo (SDK 26) hasta Android 16 (targetSdk 34).
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.dynamicnotch.app"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.dynamicnotch.app"
        minSdk = 26          // Android 8.0 Oreo
        targetSdk = 34       // Android 14 (compatible hasta Android 16)
        versionCode = 1
        versionName = "1.0.0"

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    // BOM de Jetpack Compose para alinear todas las versiones automáticamente
    val composeBom = platform("androidx.compose:compose-bom:2024.09.02")
    implementation(composeBom)

    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.6")
    implementation("androidx.lifecycle:lifecycle-service:2.8.6")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.6")
    implementation("androidx.activity:activity-compose:1.9.2")

    // Interfaz moderna con Material 3 e íconos extendidos
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")

    // Persistencia local de color, tamaño, posición y física spring
    implementation("androidx.datastore:datastore-preferences:1.1.1")

    // Carga eficiente de carátulas de música (Bitmap / Uri)
    implementation("io.coil-kt:coil-compose:2.7.0")

    // Corrutinas para temporizador, cronómetro y comunicación entre servicios
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")

    // ESTILO iOS CRISTAL + CÁPSULA NEGRA: blur real en tiempo de ejecución
    implementation("com.github.skydoves:cloudy:1.0.9")

    // Compatibilidad XML opcional para el contenedor del overlay
    implementation("androidx.appcompat:appcompat:1.7.0")

    debugImplementation("androidx.compose.ui:ui-tooling")
}
`,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      folder: 'app/src/main',
      name: 'AndroidManifest.xml',
      language: 'xml',
      description: 'Declara permisos SYSTEM_ALERT_WINDOW, FOREGROUND_SERVICE, POST_NOTIFICATIONS y el NotificationListenerService.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- EFECTO CRISTAL REAL CON RENDEREFFECT -->
    <!-- 1. Permite dibujar la cápsula flotante sobre otras apps y barra de estado (HyperOS / Android) -->
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />

    <!-- 2. Servicio persistente en primer plano (obligatorio en Android 8+ y HyperOS) -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />

    <!-- 3. Necesario en Android 13+ (API 33) para mostrar la notificación del servicio -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <!-- 4. Evita que HyperOS cierre el servicio al entrar en ahorro de batería -->
    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />

    <!-- 5. Permite reiniciar la cápsula automáticamente al encender el teléfono -->
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

    <!-- 6. Vibración sutil al tocar o expandir la cápsula -->
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.DynamicNotch"
        tools:targetApi="34">

        <!-- Actividad principal de configuración y permisos (Theme.DynamicNotch tiene android:windowIsTranslucent="true") -->
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:theme="@style/Theme.DynamicNotch">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Servicio en primer plano que mantiene la cápsula dibujada en WindowManager -->
        <service
            android:name=".service.MainService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="Dibuja la cápsula interactiva DynamicNotch alrededor de la cámara frontal." />
        </service>

        <!-- Listener del sistema que captura música (MediaSession), llamadas y notificaciones -->
        <service
            android:name=".service.NotchNotificationListener"
            android:label="@string/listener_service_label"
            android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE"
            android:exported="true">
            <intent-filter>
                <action android:name="android.service.notification.NotificationListenerService" />
            </intent-filter>
        </service>

        <!-- Receiver para detectar conexión/desconexión del cargador -->
        <receiver
            android:name=".receiver.BatteryReceiver"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.ACTION_POWER_CONNECTED" />
                <action android:name="android.intent.action.ACTION_POWER_DISCONNECTED" />
            </intent-filter>
        </receiver>

        <!-- Reinicia la cápsula si el usuario tenía el servicio activo antes de reiniciar -->
        <receiver
            android:name=".receiver.BootReceiver"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>

    </application>
</manifest>
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/model/NotchState.kt',
      folder: 'model',
      name: 'NotchState.kt',
      language: 'kotlin',
      description: 'Estados sellados de la isla, datos multimedia/llamadas y valores por defecto personalizados desde el simulador.',
      content: `package com.dynamicnotch.app.model

import android.app.PendingIntent
import android.app.RemoteInput
import android.graphics.Bitmap
import android.graphics.drawable.Icon
import androidx.compose.ui.graphics.Color
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Acción interactiva extraída de Notification.Action (ej. Responder, Marcar leído).
 */
data class NotificationAction(
    val title: String,
    val actionIntent: PendingIntent?,
    val remoteInput: RemoteInput? = null
) {
    val isReply: Boolean get() = remoteInput != null
}

/**
 * Tipos de eventos que la cápsula DynamicNotch puede mostrar.
 */
sealed class NotchContent {
    data object Idle : NotchContent()

    data class Music(
        val title: String,
        val artist: String,
        val albumArt: Bitmap?,
        val isPlaying: Boolean,
        val progress: Float,         // 0.0f a 1.0f
        val durationMs: Long,
        val positionMs: Long,
        val packageName: String = ""
    ) : NotchContent()

    data class Call(
        val callerName: String,
        val subtitle: String,
        val isIncoming: Boolean,
        val startedAtMs: Long,
        val answerIntent: PendingIntent? = null,
        val declineIntent: PendingIntent? = null
    ) : NotchContent()

    data class Timer(
        val label: String,
        val remainingSeconds: Int,
        val totalSeconds: Int,
        val isRunning: Boolean,
        val isStopwatch: Boolean = false
    ) : NotchContent()

    data class Battery(
        val levelPercent: Int,
        val isCharging: Boolean,
        val powerWatts: Int = 0
    ) : NotchContent()

    data class NotificationBanner(
        val id: Int,
        val appName: String,
        val title: String,
        val text: String,
        val packageName: String,
        val smallIcon: Icon? = null,
        val contentIntent: PendingIntent? = null,
        val actions: List<NotificationAction> = emptyList(),
        val canReply: Boolean = false
    ) : NotchContent() {
        val replyAction: NotificationAction? get() = actions.firstOrNull { it.isReply }
    }
}

/**
 * Configuración personalizable de la cápsula.
 * Los valores por defecto reflejan exactamente tu ajuste actual en DynamicNotch Studio
 * (perfil base: ${device.name} · tema: ${theme.name}).
 */
data class NotchConfig(
    val widthDp: Float = ${config.baseWidth}.0f,
    // ANCHO DE CÁPSULA REDUCIDO 55% (guardado en DataStore y aplicado en tiempo real)
    val capsuleWidthFraction: Float = ${(config.capsuleWidthPercent / 100).toFixed(2)}f,
    val heightDp: Float = ${config.baseHeight}.0f,
    val cornerRadiusDp: Float = ${config.cornerRadius}.0f,
    val offsetXDp: Float = ${config.offsetX}.0f,
    val offsetYDp: Float = ${config.offsetY}.0f,
    val springStiffness: Float = ${stiffnessFloat}f,
    val springDamping: Float = ${dampingFloat}f,
    val capsuleOpacity: Float = ${opacityFloat}f,
    val showBorderGlow: Boolean = ${config.showBorderGlow},
    val accentStart: Color = ${hexToKotlinColor(theme.primaryHex)},
    val accentMid: Color = ${hexToKotlinColor(theme.secondaryHex)},
    val accentEnd: Color = ${hexToKotlinColor(theme.tertiaryHex)}
)

/**
 * Bus de estado reactivo en memoria compartido entre:
 * - NotchNotificationListener (entrada de música, llamadas y notificaciones)
 * - BatteryReceiver (eventos de carga)
 * - MainService (UI flotante Compose)
 * - MainActivity (controles de prueba y personalización)
 */
object NotchStateHub {
    private val _content = MutableStateFlow<NotchContent>(NotchContent.Idle)
    val content: StateFlow<NotchContent> = _content.asStateFlow()

    private val _secondaryNotification = MutableStateFlow<NotchContent.NotificationBanner?>(null)
    val secondaryNotification: StateFlow<NotchContent.NotificationBanner?> = _secondaryNotification.asStateFlow()

    private val _isExpanded = MutableStateFlow(false)
    val isExpanded: StateFlow<Boolean> = _isExpanded.asStateFlow()

    private val _config = MutableStateFlow(NotchConfig())
    val config: StateFlow<NotchConfig> = _config.asStateFlow()

    private val _serviceRunning = MutableStateFlow(false)
    val serviceRunning: StateFlow<Boolean> = _serviceRunning.asStateFlow()

    // Acciones multimedia registradas por el NotificationListenerService
    var onMediaPlayPause: (() -> Unit)? = null
    var onMediaNext: (() -> Unit)? = null
    var onMediaPrevious: (() -> Unit)? = null
    var onMediaSeek: ((Float) -> Unit)? = null

    fun publish(newContent: NotchContent, autoExpand: Boolean = false) {
        _content.value = newContent
        if (autoExpand) _isExpanded.value = true
    }

    fun publishSecondary(notification: NotchContent.NotificationBanner?) {
        _secondaryNotification.value = notification
    }

    fun setExpanded(expanded: Boolean) {
        _isExpanded.value = expanded
    }

    fun toggleExpanded() {
        if (_content.value !is NotchContent.Idle) {
            _isExpanded.value = !_isExpanded.value
        }
    }

    fun updateConfig(transform: (NotchConfig) -> NotchConfig) {
        _config.value = transform(_config.value)
    }

    fun setServiceRunning(running: Boolean) {
        _serviceRunning.value = running
    }

    fun resetToIdle() {
        _isExpanded.value = false
        _secondaryNotification.value = null
        _content.value = NotchContent.Idle
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/data/CapsulePreferences.kt',
      folder: 'data',
      name: 'CapsulePreferences.kt',
      language: 'kotlin',
      description: 'Persistencia en DataStore Preferences para capsuleWidth (55% por defecto) aplicada en tiempo real a la cápsula.',
      content: `package com.dynamicnotch.app.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

// Instancia única de DataStore para ajustes de la cápsula
val Context.dynamicNotchDataStore: DataStore<Preferences> by preferencesDataStore(
    name = "dynamic_notch_settings"
)

/**
 * Repositorio DataStore para guardar y observar en tiempo real el ancho de la cápsula.
 */
object CapsulePreferences {
    // ANCHO DE CÁPSULA REDUCIDO 55%
    const val DEFAULT_CAPSULE_WIDTH = 0.55f
    const val MIN_CAPSULE_WIDTH = 0.35f
    const val MAX_CAPSULE_WIDTH = 0.75f

    private val CAPSULE_WIDTH_KEY = floatPreferencesKey("capsuleWidth")

    /** Flujo reactivo que emite el valor guardado de capsuleWidth (0.35f..0.75f). */
    fun capsuleWidthFlow(context: Context): Flow<Float> =
        context.dynamicNotchDataStore.data.map { prefs ->
            (prefs[CAPSULE_WIDTH_KEY] ?: DEFAULT_CAPSULE_WIDTH)
                .coerceIn(MIN_CAPSULE_WIDTH, MAX_CAPSULE_WIDTH)
        }

    /** Guarda capsuleWidth en DataStore para que persista entre reinicios. */
    suspend fun saveCapsuleWidth(context: Context, widthFraction: Float) {
        val clamped = widthFraction.coerceIn(MIN_CAPSULE_WIDTH, MAX_CAPSULE_WIDTH)
        context.dynamicNotchDataStore.edit { prefs ->
            prefs[CAPSULE_WIDTH_KEY] = clamped
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/util/NotchDetector.kt',
      folder: 'util',
      name: 'NotchDetector.kt',
      language: 'kotlin',
      description: 'Detección automática de cámara frontal/notch en Xiaomi, Redmi, POCO, Samsung y Pixel.',
      content: `package com.dynamicnotch.app.util

import android.content.Context
import android.os.Build
import android.view.WindowManager

data class DetectedCutout(
    val centerOffsetXDp: Float,
    val topOffsetDp: Float,
    val widthDp: Float,
    val heightDp: Float,
    val deviceLabel: String
)

/**
 * Detecta la geometría exacta de la perforación de cámara o notch usando
 * WindowInsets.displayCutout en Android 11+ (y heurísticas para Xiaomi/Samsung/Pixel).
 */
object NotchDetector {

    fun detect(context: Context): DetectedCutout {
        val density = context.resources.displayMetrics.density
        val screenWidthPx = context.resources.displayMetrics.widthPixels

        // Android 11+ (API 30) expone boundingRects exactos a través de currentWindowMetrics
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
            val cutout = wm.currentWindowMetrics.windowInsets.displayCutout
            val topRect = cutout?.boundingRects?.firstOrNull { it.top < 200 }

            if (topRect != null && !topRect.isEmpty) {
                val centerX = (topRect.exactCenterX() - (screenWidthPx / 2f)) / density
                return DetectedCutout(
                    centerOffsetXDp = centerX,
                    topOffsetDp = (topRect.top / density).coerceAtLeast(2f),
                    widthDp = (topRect.width() / density).coerceAtLeast(24f),
                    heightDp = (topRect.height() / density).coerceAtLeast(24f),
                    deviceLabel = "\${Build.MANUFACTURER} \${Build.MODEL} (automático)"
                )
            }
        }

        // Perfil de respaldo calibrado por fabricante cuando no hay ventana activa
        val manufacturer = Build.MANUFACTURER.lowercase()
        return when {
            manufacturer.contains("xiaomi") ||
                manufacturer.contains("redmi") ||
                manufacturer.contains("poco") -> DetectedCutout(
                centerOffsetXDp = 0f,
                topOffsetDp = 6f,
                widthDp = 112f,
                heightDp = 32f,
                deviceLabel = "Xiaomi / HyperOS (perfil estándar)"
            )

            manufacturer.contains("samsung") -> DetectedCutout(
                centerOffsetXDp = 0f,
                topOffsetDp = 7f,
                widthDp = 104f,
                heightDp = 30f,
                deviceLabel = "Samsung Galaxy (One UI)"
            )

            manufacturer.contains("google") -> DetectedCutout(
                centerOffsetXDp = 0f,
                topOffsetDp = 8f,
                widthDp = 116f,
                heightDp = 34f,
                deviceLabel = "Google Pixel"
            )

            else -> DetectedCutout(
                centerOffsetXDp = 0f,
                topOffsetDp = 6f,
                widthDp = 112f,
                heightDp = 32f,
                deviceLabel = "Android Genérico"
            )
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/util/HyperOsHelper.kt',
      folder: 'util',
      name: 'HyperOsHelper.kt',
      language: 'kotlin',
      description: 'Accesos directos a permisos especiales de Xiaomi MIUI / HyperOS (inicio automático, ventanas en segundo plano y batería).',
      content: `package com.dynamicnotch.app.util

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.provider.Settings

/**
 * Utilidad específica para equipos Xiaomi, Redmi y POCO con MIUI o HyperOS.
 * Estos dispositivos bloquean overlays y servicios en segundo plano por defecto.
 */
object HyperOsHelper {

    fun isXiaomiDevice(): Boolean {
        val brand = Build.MANUFACTURER.lowercase()
        return brand.contains("xiaomi") || brand.contains("redmi") || brand.contains("poco")
    }

    /**
     * Abre la pantalla de "Inicio automático" en HyperOS/MIUI.
     */
    fun openAutostartSettings(context: Context) {
        val candidates = listOf(
            Intent().setComponent(
                ComponentName(
                    "com.miui.securitycenter",
                    "com.miui.permcenter.autostart.AutoStartManagementActivity"
                )
            ),
            Intent().setComponent(
                ComponentName(
                    "com.miui.securitycenter",
                    "com.miui.permcenter.permissions.PermissionsEditorActivity"
                )
            ).putExtra("extra_pkgname", context.packageName)
        )

        for (intent in candidates) {
            try {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                context.startActivity(intent)
                return
            } catch (_: Exception) {
                // Intentamos el siguiente candidato o ajustes generales
            }
        }
        openAppDetails(context)
    }

    /**
     * Abre los permisos avanzados de Xiaomi ("Mostrar ventanas emergentes
     * mientras se ejecuta en segundo plano").
     */
    fun openHyperOsPopupPermissions(context: Context) {
        try {
            val intent = Intent("miui.intent.action.APP_PERM_EDITOR").apply {
                setClassName(
                    "com.miui.securitycenter",
                    "com.miui.permcenter.permissions.PermissionsEditorActivity"
                )
                putExtra("extra_pkgname", context.packageName)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        } catch (_: Exception) {
            openAppDetails(context)
        }
    }

    /**
     * Solicita excluir la app del ahorro agresivo de batería del sistema.
     */
    fun requestIgnoreBatteryOptimizations(context: Context) {
        val pm = context.getSystemService(Context.POWER_SERVICE) as PowerManager
        if (!pm.isIgnoringBatteryOptimizations(context.packageName)) {
            val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                data = Uri.parse("package:\${context.packageName}")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        }
    }

    fun isBatteryUnrestricted(context: Context): Boolean {
        val pm = context.getSystemService(Context.POWER_SERVICE) as PowerManager
        return pm.isIgnoringBatteryOptimizations(context.packageName)
    }

    private fun openAppDetails(context: Context) {
        val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
            data = Uri.parse("package:\${context.packageName}")
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/service/MainService.kt',
      folder: 'service',
      name: 'MainService.kt',
      language: 'kotlin',
      description: 'Foreground Service optimizado para HyperOS/Xiaomi que alterna dinámicamente el alto y los toques de WindowManager entre cápsula compacta y ventana expandida unificada a 14dp debajo del notch.',
      content: `package com.dynamicnotch.app.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.PixelFormat
import android.os.Build
import android.provider.Settings
import android.view.Gravity
import android.view.WindowManager
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.platform.ViewCompositionStrategy
import androidx.core.app.NotificationCompat
import androidx.lifecycle.LifecycleService
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.savedstate.SavedStateRegistry
import androidx.savedstate.SavedStateRegistryController
import androidx.savedstate.SavedStateRegistryOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner
import com.dynamicnotch.app.MainActivity
import com.dynamicnotch.app.R
import com.dynamicnotch.app.data.CapsulePreferences
import com.dynamicnotch.app.model.NotchStateHub
import com.dynamicnotch.app.ui.components.DynamicIslandView
import com.dynamicnotch.app.ui.theme.DynamicNotchTheme
import com.dynamicnotch.app.util.NotchDetector
import kotlinx.coroutines.launch

/**
 * Servicio principal en primer plano (MainService) encargado de alojar
 * DynamicIslandView sobre WindowManager.
 *
 * Clave de la nueva arquitectura:
 * - Cuando solo la cápsula superior está visible: la ventana usa WRAP_CONTENT
 *   para NO bloquear los toques sobre las apps de abajo.
 * - Cuando se abre la ventana expandida (14dp debajo del notch): la ventana pasa
 *   a MATCH_PARENT para poder detectar toques fuera de la tarjeta y cerrarla.
 */
class MainService : LifecycleService(), SavedStateRegistryOwner {

    private val savedStateRegistryController = SavedStateRegistryController.create(this)
    override val savedStateRegistry: SavedStateRegistry
        get() = savedStateRegistryController.savedStateRegistry

    private lateinit var windowManager: WindowManager
    private var overlayView: ComposeView? = null
    private var layoutParams: WindowManager.LayoutParams? = null
    private var isWindowFullscreen: Boolean = false

    override fun onCreate() {
        super.onCreate()
        savedStateRegistryController.performRestore(null)

        if (!Settings.canDrawOverlays(this)) {
            stopSelf()
            return
        }

        createNotificationChannel()
        startForeground(NOTIFICATION_ID, buildForegroundNotification())

        // Detecta automáticamente la cámara frontal en Xiaomi / HyperOS, Samsung, etc.
        val detected = NotchDetector.detect(this)
        NotchStateHub.updateConfig { current ->
            current.copy(
                offsetXDp = detected.centerOffsetXDp,
                offsetYDp = detected.topOffsetDp
            )
        }

        // Restaura y aplica en tiempo real capsuleWidth desde DataStore
        lifecycleScope.launch {
            CapsulePreferences.capsuleWidthFlow(this@MainService).collect { savedWidth ->
                NotchStateHub.updateConfig { current ->
                    current.copy(capsuleWidthFraction = savedWidth)
                }
            }
        }

        windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager
        attachOverlayWindow()
        NotchStateHub.setServiceRunning(true)
    }

    private fun attachOverlayWindow() {
        val params = createLayoutParams(fullscreenForDismiss = false)
        layoutParams = params

        val composeView = ComposeView(this).apply {
            setViewTreeLifecycleOwner(this@MainService)
            setViewTreeSavedStateRegistryOwner(this@MainService)
            setViewCompositionStrategy(ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed)
            setContent {
                val secondaryNotif by NotchStateHub.secondaryNotification.collectAsState()
                DynamicNotchTheme {
                    DynamicIslandView(
                        secondaryContent = secondaryNotif,
                        onExpandedModeChanged = { expandedActive ->
                            // Cambia entre ventana compacta (solo notch) y pantalla completa
                            // para capturar el toque fuera de la ventana expandida a 14dp del notch.
                            updateOverlayTouchBounds(expandedActive)
                        },
                        onOpenSourceApp = { pkg ->
                            if (pkg.isNotEmpty()) {
                                packageManager.getLaunchIntentForPackage(pkg)?.let { launch ->
                                    launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                    startActivity(launch)
                                }
                            }
                        }
                    )
                }
            }
        }

        overlayView = composeView
        windowManager.addView(composeView, params)
    }

    private fun createLayoutParams(fullscreenForDismiss: Boolean): WindowManager.LayoutParams {
        val baseFlags = WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
            WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS

        val flags = if (fullscreenForDismiss) {
            baseFlags or WindowManager.LayoutParams.FLAG_WATCH_OUTSIDE_TOUCH
        } else {
            baseFlags
        }

        return WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            if (fullscreenForDismiss) {
                WindowManager.LayoutParams.MATCH_PARENT
            } else {
                WindowManager.LayoutParams.WRAP_CONTENT
            },
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            flags,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
            // Compatible con Android 8.0–16; DisplayCutout solo se aplica desde Android 9.0 (API 28)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
            }
            // Mantiene el blur limpio en Android 12+ cuando el sistema lo soporta
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                blurBehindRadius = if (fullscreenForDismiss) 12 else 0
            }
        }
    }

    private fun updateOverlayTouchBounds(fullscreenForDismiss: Boolean) {
        if (isWindowFullscreen == fullscreenForDismiss) return
        val view = overlayView ?: return
        if (!view.isAttachedToWindow) return

        isWindowFullscreen = fullscreenForDismiss
        val updated = createLayoutParams(fullscreenForDismiss)
        layoutParams = updated
        try {
            windowManager.updateViewLayout(view, updated)
        } catch (_: IllegalArgumentException) {
            // La vista se desacopló justo durante la transición
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        super.onStartCommand(intent, flags, startId)
        if (intent?.action == ACTION_STOP) {
            stopSelf()
            return START_NOT_STICKY
        }
        return START_STICKY
    }

    override fun onDestroy() {
        overlayView?.let {
            if (it.isAttachedToWindow) {
                windowManager.removeView(it)
            }
        }
        overlayView = null
        NotchStateHub.setServiceRunning(false)
        super.onDestroy()
    }

    private fun createNotificationChannel() {
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Servicio DynamicNotch",
            NotificationManager.IMPORTANCE_LOW
        ).apply {
            description = "Mantiene activa la cápsula interactiva en segundo plano."
            setShowBadge(false)
        }
        val manager = getSystemService(NotificationManager::class.java)
        manager.createNotificationChannel(channel)
    }

    private fun buildForegroundNotification(): Notification {
        val openIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE
        )

        val stopIntent = PendingIntent.getService(
            this,
            1,
            Intent(this, MainService::class.java).apply { action = ACTION_STOP },
            PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setContentTitle("DynamicNotch activo")
            .setContentText("Escuchando música, llamadas y notificaciones.")
            .setOngoing(true)
            .setSilent(true)
            .setContentIntent(openIntent)
            .addAction(0, "Detener", stopIntent)
            .build()
    }

    companion object {
        private const val CHANNEL_ID = "dynamic_notch_overlay_channel"
        private const val NOTIFICATION_ID = 1001
        const val ACTION_STOP = "com.dynamicnotch.app.ACTION_STOP"

        fun start(context: Context) {
            val intent = Intent(context, MainService::class.java)
            context.startForegroundService(intent)
        }

        fun stop(context: Context) {
            context.stopService(Intent(context, MainService::class.java))
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/service/NotchNotificationListener.kt',
      folder: 'service',
      name: 'NotchNotificationListener.kt',
      language: 'kotlin',
      description: 'Escucha notificaciones del sistema, detecta MediaSession para música (con carátula y controles) y llamadas.',
      content: `package com.dynamicnotch.app.service

import android.app.Notification
import android.content.ComponentName
import android.media.MediaMetadata
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import com.dynamicnotch.app.model.NotchContent
import com.dynamicnotch.app.model.NotchStateHub
import com.dynamicnotch.app.model.NotificationAction
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * Servicio del sistema que recibe en tiempo real:
 * - Notificaciones de apps (WhatsApp, Telegram, Gmail, etc.)
 * - Estado de llamadas entrantes / activas
 * - Sesión multimedia activa (Spotify, YouTube Music, Apple Music, etc.)
 */
class NotchNotificationListener : NotificationListenerService() {

    private val scope = CoroutineScope(Dispatchers.Main + Job())
    private var mediaController: MediaController? = null
    private var progressJob: Job? = null
    private var autoDismissJob: Job? = null

    private val mediaCallback = object : MediaController.Callback() {
        override fun onMetadataChanged(metadata: MediaMetadata?) {
            pushMediaUpdate()
        }

        override fun onPlaybackStateChanged(state: PlaybackState?) {
            pushMediaUpdate()
        }
    }

    override fun onListenerConnected() {
        super.onListenerConnected()
        bindActiveMediaSession()
    }

    override fun onNotificationPosted(sbn: StatusBarNotification) {
        // Ignoramos nuestras propias notificaciones persistentes
        if (sbn.packageName == packageName) return

        val notification = sbn.notification ?: return
        val extras = notification.extras ?: return
        val category = notification.category

        // 1. Si es una llamada entrante o activa (CATEGORY_CALL)
        if (category == Notification.CATEGORY_CALL) {
            val caller = extras.getString(Notification.EXTRA_TITLE) ?: "Llamada entrante"
            val subtitle = extras.getString(Notification.EXTRA_TEXT) ?: "Llamada de voz"
            val actions = notification.actions ?: emptyArray()
            val answer = actions.firstOrNull {
                it.title?.toString()?.contains("Responder", true) == true ||
                    it.title?.toString()?.contains("Answer", true) == true
            }?.actionIntent
            val decline = actions.firstOrNull {
                it.title?.toString()?.contains("Colgar", true) == true ||
                    it.title?.toString()?.contains("Rechazar", true) == true ||
                    it.title?.toString()?.contains("Decline", true) == true
            }?.actionIntent

            NotchStateHub.publish(
                NotchContent.Call(
                    callerName = caller,
                    subtitle = subtitle,
                    isIncoming = true,
                    startedAtMs = System.currentTimeMillis(),
                    answerIntent = answer,
                    declineIntent = decline
                ),
                autoExpand = true
            )
            return
        }

        // 2. Si es notificación multimedia, refrescamos la sesión activa
        if (category == Notification.CATEGORY_TRANSPORT ||
            extras.containsKey(Notification.EXTRA_MEDIA_SESSION)
        ) {
            bindActiveMediaSession()
            return
        }

        // 3. Notificación estándar de mensajería o sistema
        val title = extras.getString(Notification.EXTRA_TITLE) ?: return
        val text = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString() ?: ""
        if (title.isBlank() && text.isBlank()) return

        val appLabel = try {
            val info = packageManager.getApplicationInfo(sbn.packageName, 0)
            packageManager.getApplicationLabel(info).toString()
        } catch (_: Exception) {
            sbn.packageName
        }

        // BOTONES RESPONDER Y LEIDO EN CRISTAL
        // Extrae acciones (Notification.Action) y detecta soporte de RemoteInput (respuesta rápida)
        val extractedActions = (notification.actions ?: emptyArray())
            .mapNotNull { act ->
                val actTitle = act.title?.toString()?.trim().orEmpty()
                if (actTitle.isEmpty()) return@mapNotNull null
                NotificationAction(
                    title = actTitle,
                    actionIntent = act.actionIntent,
                    remoteInput = act.remoteInputs?.firstOrNull()
                )
            }
            .take(3)

        // Regla 1 y 2: solo permitir "Responder" en WhatsApp, Telegram, Messenger e Instagram DM.
        // TikTok y publicaciones/likes de Instagram (sin RemoteInput ni contexto DM) no muestran botón.
        val isReplyAllowedApp = sbn.packageName in REPLY_ALLOWED_PACKAGES
        val isBlockedApp = sbn.packageName in REPLY_BLOCKED_PACKAGES
        val isInstagramPost = sbn.packageName == "com.instagram.android" &&
            !hasReplyRemoteInput(extractedActions)
        val canReply = !isBlockedApp &&
            isReplyAllowedApp &&
            !isInstagramPost &&
            hasReplyRemoteInput(extractedActions)

        // Guarda packageName, smallIcon, actions y canReply para mostrar logo real y botones
        val newBanner = NotchContent.NotificationBanner(
            id = sbn.id,
            appName = appLabel,
            title = title,
            text = text,
            packageName = sbn.packageName,
            smallIcon = notification.smallIcon,
            contentIntent = notification.contentIntent,
            actions = extractedActions,
            canReply = canReply
        )

        // Si ya había otra notificación de distinta app, la movemos al círculo secundario
        val previous = NotchStateHub.content.value as? NotchContent.NotificationBanner
        if (previous != null && previous.packageName != newBanner.packageName) {
            NotchStateHub.publishSecondary(previous)
        }

        NotchStateHub.publish(newBanner, autoExpand = true)

        // Contrae y limpia el banner automáticamente tras 5 segundos
        autoDismissJob?.cancel()
        autoDismissJob = scope.launch {
            delay(5000)
            if (NotchStateHub.content.value is NotchContent.NotificationBanner) {
                NotchStateHub.setExpanded(false)
                delay(450)
                bindActiveMediaSession()
            }
        }
    }

    private fun hasReplyRemoteInput(actions: List<NotificationAction>): Boolean =
        actions.any { it.remoteInput != null }

    companion object {
        // BOTONES RESPONDER Y LEIDO EN CRISTAL
        private val REPLY_ALLOWED_PACKAGES = setOf(
            "com.whatsapp",
            "com.whatsapp.w4b",
            "org.telegram.messenger",
            "org.telegram.messenger.web",
            "org.thunderdog.challegram",
            "com.facebook.orca",
            "com.facebook.mlite",
            "com.instagram.android" // Solo DM (verificado con RemoteInput arriba)
        )

        private val REPLY_BLOCKED_PACKAGES = setOf(
            "com.zhiliaoapp.musically",   // TikTok
            "com.ss.android.ugc.trill"    // TikTok (global)
        )
    }

    override fun onNotificationRemoved(sbn: StatusBarNotification) {
        val current = NotchStateHub.content.value
        if (current is NotchContent.Call && sbn.notification.category == Notification.CATEGORY_CALL) {
            NotchStateHub.resetToIdle()
            bindActiveMediaSession()
        }
    }

    private fun bindActiveMediaSession() {
        try {
            val msm = getSystemService(MEDIA_SESSION_SERVICE) as MediaSessionManager
            val component = ComponentName(this, NotchNotificationListener::class.java)
            val controllers = msm.getActiveSessions(component)
            val active = controllers.firstOrNull {
                it.playbackState?.state == PlaybackState.STATE_PLAYING
            } ?: controllers.firstOrNull()

            if (active != mediaController) {
                mediaController?.unregisterCallback(mediaCallback)
                mediaController = active
                mediaController?.registerCallback(mediaCallback)
            }

            // Conecta los controles de Compose a los TransportControls reales
            NotchStateHub.onMediaPlayPause = {
                val state = mediaController?.playbackState?.state
                if (state == PlaybackState.STATE_PLAYING) {
                    mediaController?.transportControls?.pause()
                } else {
                    mediaController?.transportControls?.play()
                }
            }
            NotchStateHub.onMediaNext = {
                mediaController?.transportControls?.skipToNext()
            }
            NotchStateHub.onMediaPrevious = {
                mediaController?.transportControls?.skipToPrevious()
            }
            NotchStateHub.onMediaSeek = { fraction ->
                val dur = mediaController?.metadata?.getLong(MediaMetadata.METADATA_KEY_DURATION) ?: 0L
                if (dur > 0) {
                    mediaController?.transportControls?.seekTo((dur * fraction).toLong())
                }
            }

            pushMediaUpdate()
        } catch (_: SecurityException) {
            // El usuario aún no ha habilitado el acceso a notificaciones
        }
    }

    private fun pushMediaUpdate() {
        val controller = mediaController ?: run {
            progressJob?.cancel()
            return
        }
        val metadata = controller.metadata ?: return
        val state = controller.playbackState
        val isPlaying = state?.state == PlaybackState.STATE_PLAYING
        val duration = metadata.getLong(MediaMetadata.METADATA_KEY_DURATION).coerceAtLeast(1L)
        val position = (state?.position ?: 0L).coerceIn(0L, duration)

        val art = metadata.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART)
            ?: metadata.getBitmap(MediaMetadata.METADATA_KEY_ART)

        NotchStateHub.publish(
            NotchContent.Music(
                title = metadata.getString(MediaMetadata.METADATA_KEY_TITLE) ?: "Reproduciendo",
                artist = metadata.getString(MediaMetadata.METADATA_KEY_ARTIST) ?: "Audio multimedia",
                albumArt = art,
                isPlaying = isPlaying,
                progress = position.toFloat() / duration.toFloat(),
                durationMs = duration,
                positionMs = position,
                packageName = controller.packageName
            ),
            autoExpand = false
        )

        progressJob?.cancel()
        if (isPlaying) {
            progressJob = scope.launch {
                while (true) {
                    delay(1000)
                    val cur = NotchStateHub.content.value as? NotchContent.Music ?: break
                    val nextPos = (cur.positionMs + 1000L).coerceAtMost(cur.durationMs)
                    NotchStateHub.publish(
                        cur.copy(
                            positionMs = nextPos,
                            progress = nextPos.toFloat() / cur.durationMs.toFloat()
                        )
                    )
                }
            }
        }
    }

    override fun onDestroy() {
        progressJob?.cancel()
        autoDismissJob?.cancel()
        mediaController?.unregisterCallback(mediaCallback)
        super.onDestroy()
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/receiver/BatteryReceiver.kt',
      folder: 'receiver',
      name: 'BatteryReceiver.kt',
      language: 'kotlin',
      description: 'Detecta cuando conectas el cargador y dispara la animación de batería en la cápsula.',
      content: `package com.dynamicnotch.app.receiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import com.dynamicnotch.app.model.NotchContent
import com.dynamicnotch.app.model.NotchStateHub
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * Escucha la conexión y desconexión del cargador para mostrar el nivel de batería
 * y una animación luminosa dentro de la cápsula.
 */
class BatteryReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        val statusIntent = context.registerReceiver(
            null,
            IntentFilter(Intent.ACTION_BATTERY_CHANGED)
        ) ?: return

        val level = statusIntent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
        val scale = statusIntent.getIntExtra(BatteryManager.EXTRA_SCALE, 100)
        val percent = ((level.toFloat() / scale.toFloat()) * 100).toInt().coerceIn(0, 100)
        val isCharging = intent.action == Intent.ACTION_POWER_CONNECTED

        // Aproximación de potencia de carga según voltaje/corriente si el dispositivo lo expone
        val voltageMv = statusIntent.getIntExtra(BatteryManager.EXTRA_VOLTAGE, 5000)
        val bm = context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
        val currentUa = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CURRENT_NOW)
        val watts = if (isCharging) {
            ((kotlin.math.abs(currentUa) / 1_000_000f) * (voltageMv / 1000f)).toInt().coerceIn(5, 120)
        } else 0

        NotchStateHub.publish(
            NotchContent.Battery(
                levelPercent = percent,
                isCharging = isCharging,
                powerWatts = watts
            ),
            autoExpand = true
        )

        // Tras 3.8 segundos vuelve a modo compacto o reposo
        CoroutineScope(Dispatchers.Main).launch {
            delay(3800)
            if (NotchStateHub.content.value is NotchContent.Battery) {
                NotchStateHub.resetToIdle()
            }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/receiver/BootReceiver.kt',
      folder: 'receiver',
      name: 'BootReceiver.kt',
      language: 'kotlin',
      description: 'Reinicia el servicio DynamicNotch después de encender el teléfono.',
      content: `package com.dynamicnotch.app.receiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Settings
import com.dynamicnotch.app.service.MainService

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED ||
            intent.action == Intent.ACTION_MY_PACKAGE_REPLACED
        ) {
            if (Settings.canDrawOverlays(context)) {
                MainService.start(context)
            }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/ui/theme/Theme.kt',
      folder: 'ui/theme',
      name: 'Theme.kt',
      language: 'kotlin',
      description: 'Tema oscuro OLED con degradado morado-azul-rosa fiel al ícono de DynamicNotch.',
      content: `package com.dynamicnotch.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val ObsidianBg = Color(0xFF09090C)
val SurfaceDark = Color(0xFF111116)
val SurfaceElevated = Color(0xFF17171E)
val TextPrimary = Color(0xFFF4F4F7)
val TextSecondary = Color(0xFFA1A1AA)

val AccentPurple = ${hexToKotlinColor(theme.primaryHex)}
val AccentBlue = ${hexToKotlinColor(theme.secondaryHex)}
val AccentPink = ${hexToKotlinColor(theme.tertiaryHex)}

private val DynamicNotchDarkScheme = darkColorScheme(
    primary = AccentPurple,
    secondary = AccentBlue,
    tertiary = AccentPink,
    background = ObsidianBg,
    surface = SurfaceDark,
    surfaceVariant = SurfaceElevated,
    onPrimary = Color.White,
    onBackground = TextPrimary,
    onSurface = TextPrimary,
    onSurfaceVariant = TextSecondary
)

@Composable
fun DynamicNotchTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = DynamicNotchDarkScheme,
        content = content
    )
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/ui/components/DynamicIslandView.kt',
      folder: 'ui/components',
      name: 'DynamicIslandView.kt',
      language: 'kotlin',
      description: 'Controlador principal con estados mutuamente excluyentes isCapsuleVisible / isExpandedVisible (100ms al abrir, 200ms al cerrar), contenedor unificado a 14dp y círculo secundario de 32dp para múltiples notificaciones.',
      content: `package com.dynamicnotch.app.ui.components

import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.os.Build
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.graphics.drawable.toBitmap
import com.dynamicnotch.app.model.NotchContent
import com.dynamicnotch.app.model.NotchStateHub
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

// Alias para referenciar notificaciones sin modificar otros archivos del proyecto
typealias Notification = NotchContent.NotificationBanner

/**
 * Vista principal de DynamicNotch (optimizada para HyperOS y Android 13+).
 *
 * REGLA GLOBAL DE ESTADOS:
 * - isCapsuleVisible   -> Cápsula compacta ubicada alrededor del notch/cámara frontal.
 * - isSecondaryVisible -> Círculo secundario de 32dp a la derecha (solo si secondaryNotification != null).
 * - isExpandedVisible  -> Ventana expandida unificada (mismo tamaño y posición para todos).
 * - Cuando isExpandedVisible = true, TANTO cápsula como círculo deben estar en false.
 *
 * SECUENCIA DE ANIMACIÓN (SIN CAMBIOS):
 * - Al abrir:  fadeOut + scaleOut -> 100ms después -> ventana fadeIn + scaleIn.
 * - Al cerrar: ventana fadeOut    -> 200ms después -> cápsula (+ círculo si existe) fadeIn + scaleIn.
 */
@Composable
fun DynamicIslandView(
    secondaryContent: Notification? = null,
    onExpandedModeChanged: (Boolean) -> Unit = {},
    onOpenSourceApp: (String) -> Unit = {}
) {
    val content by NotchStateHub.content.collectAsState()
    val externalExpanded by NotchStateHub.isExpanded.collectAsState()
    val config by NotchStateHub.config.collectAsState()
    val haptics = LocalHapticFeedback.current
    val scope = rememberCoroutineScope()

    // Estados mutuamente excluyentes existentes
    var isCapsuleVisible by remember { mutableStateOf(true) }
    var isExpandedVisible by remember { mutableStateOf(false) }

    // CÍRCULO SECUNDARIO PARA MÚLTIPLES NOTIFICACIONES
    // Nuevo estado solicitado para manejar la segunda notificación activa
    var secondaryNotification by remember { mutableStateOf<Notification?>(null) }
    var isSecondaryVisible by remember { mutableStateOf(false) }

    // Indica si la ventana expandida actual corresponde al círculo secundario
    var expandedTargetNotification by remember { mutableStateOf<Notification?>(null) }

    // Evita dobles toques rápidos durante las transiciones de 100ms / 200ms
    var isTransitioning by remember { mutableStateOf(false) }

    // Sincroniza la segunda notificación entrante con secondaryNotification e isSecondaryVisible
    LaunchedEffect(secondaryContent) {
        secondaryNotification = secondaryContent
        // Regla: el círculo solo aparece si hay 2da notificación y la ventana expandida está cerrada
        isSecondaryVisible = secondaryContent != null && !isExpandedVisible
    }

    // 1. Abrir ventana expandida desde la CÁPSULA principal
    // Regla 4 aplicada: cuando isExpandedVisible pasa a true, tanto cápsula como círculo quedan en false
    fun openExpandedWindow() {
        if (content is NotchContent.Idle || isExpandedVisible || isTransitioning) return
        scope.launch {
            isTransitioning = true
            expandedTargetNotification = null // Muestra el contenido principal en la ventana expandida
            isCapsuleVisible = false            // Cápsula: fadeOut + scaleOut
            isSecondaryVisible = false          // Círculo: fadeOut + scaleOut (regla isExpandedVisible = true)
            onExpandedModeChanged(true)         // Amplía área táctil en MainService para detectar toques fuera
            delay(100L)                         // Espera exacta de 100ms sin cambios
            isExpandedVisible = true            // Ventana: fadeIn + scaleIn
            NotchStateHub.setExpanded(true)
            isTransitioning = false
        }
    }

    // 2. Abrir ventana expandida desde el CÍRCULO secundario
    // Oculta tanto el círculo como la cápsula principal y abre la ventana con el tamaño único
    fun openSecondaryExpandedWindow() {
        val target = secondaryNotification ?: return
        if (isExpandedVisible || isTransitioning) return
        scope.launch {
            isTransitioning = true
            expandedTargetNotification = target // Muestra la segunda notificación en la ventana única
            isSecondaryVisible = false          // Círculo: fadeOut + scaleOut
            isCapsuleVisible = false            // Cápsula principal: fadeOut + scaleOut
            onExpandedModeChanged(true)         // Amplía área táctil en MainService
            delay(100L)                         // Espera exacta de 100ms sin cambios
            isExpandedVisible = true            // Ventana: fadeIn + scaleIn
            NotchStateHub.setExpanded(true)
            isTransitioning = false
        }
    }

    // 3. Cerrar ventana expandida: oculta ventana y tras 200ms restaura cápsula (+ círculo si existe)
    fun closeExpandedWindow() {
        if (!isExpandedVisible || isTransitioning) return
        scope.launch {
            isTransitioning = true
            isExpandedVisible = false                       // Ventana: fadeOut
            NotchStateHub.setExpanded(false)
            delay(200L)                                     // Espera exacta de 200ms sin cambios
            onExpandedModeChanged(false)                    // Devuelve WindowManager a WRAP_CONTENT
            expandedTargetNotification = null
            isCapsuleVisible = true                         // Cápsula: fadeIn + scaleIn
            isSecondaryVisible = secondaryNotification != null // Círculo vuelve si sigue habiendo 2da notif
            isTransitioning = false
        }
    }

    // BOTONES RESPONDER Y LEIDO EN CRISTAL
    // Regla 3: al enviar respuesta, cerrar la ventana expandida y ocultar también la cápsula
    fun dismissAfterReply() {
        scope.launch {
            isTransitioning = true
            isExpandedVisible = false
            isCapsuleVisible = false
            isSecondaryVisible = false
            expandedTargetNotification = null
            NotchStateHub.setExpanded(false)
            NotchStateHub.resetToIdle()
            delay(200L)
            onExpandedModeChanged(false)
            isTransitioning = false
        }
    }

    // Sincronización automática cuando llega una llamada, notificación o evento de batería
    LaunchedEffect(externalExpanded, content) {
        if (externalExpanded && content !is NotchContent.Idle && !isExpandedVisible && !isTransitioning) {
            isTransitioning = true
            expandedTargetNotification = null
            isCapsuleVisible = false
            isSecondaryVisible = false
            onExpandedModeChanged(true)
            delay(100L)
            isExpandedVisible = true
            isTransitioning = false
        } else if (!externalExpanded && isExpandedVisible && content is NotchContent.Idle && !isTransitioning) {
            isTransitioning = true
            isExpandedVisible = false
            delay(200L)
            onExpandedModeChanged(false)
            expandedTargetNotification = null
            isCapsuleVisible = true
            isSecondaryVisible = secondaryNotification != null
            isTransitioning = false
        }
    }

    // Contenido activo para la ventana expandida (principal o segunda notificación)
    val activeExpandedContent: NotchContent = expandedTargetNotification ?: content

    // Borde degradado morado -> rosa usado en la cápsula activa y en la ventana unificada
    val purplePinkBrush = Brush.linearGradient(
        colors = listOf(config.accentStart, config.accentEnd)
    )

    // ANCHO DE CÁPSULA REDUCIDO 55% (antes fillMaxWidth(0.7f), ahora 0.55f por defecto desde DataStore)
    val capsuleWidthFraction = config.capsuleWidthFraction.coerceIn(0.35f, 0.75f)

    // Contenedor raíz: en modo expandido ocupa toda la pantalla para detectar toques fuera
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .then(
                if (isExpandedVisible) {
                    Modifier
                        .fillMaxSize()
                        .clickable(
                            interactionSource = remember { MutableInteractionSource() },
                            indication = null
                        ) { closeExpandedWindow() } // Cierra al tocar fuera del contenedor
                } else {
                    Modifier.wrapContentHeight()
                }
            ),
        contentAlignment = Alignment.TopCenter
    ) {
        // ============================================================
        // A. CÁPSULA PRINCIPAL + CÍRCULO SECUNDARIO ALINEADOS EN ROW
        //    Centrados horizontalmente debajo del notch con 8dp de espacio
        // ============================================================
        // CÍRCULO SECUNDARIO PARA MÚLTIPLES NOTIFICACIONES
        Row(
            modifier = Modifier
                .align(Alignment.TopCenter)
                .padding(top = config.offsetYDp.dp)
                .offset(x = config.offsetXDp.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            // CÁPSULA NEGRA + VENTANA CRISTAL SEPARADOS
            // 1. CÁPSULA PRINCIPAL: NEGRO SÓLIDO (sin blur, sin degradados ni bordes)
            AnimatedVisibility(
                visible = isCapsuleVisible && !isExpandedVisible,
                enter = fadeIn(animationSpec = tween(durationMillis = 220)) +
                    scaleIn(initialScale = 0.80f, animationSpec = tween(durationMillis = 220)),
                exit = fadeOut(animationSpec = tween(durationMillis = 160)) +
                    scaleOut(targetScale = 0.76f, animationSpec = tween(durationMillis = 160))
            ) {
                Capsule(
                    content = content,
                    widthFraction = capsuleWidthFraction,
                    heightDp = config.heightDp,
                    cornerRadiusDp = config.cornerRadiusDp,
                    onClick = {
                        haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                        openExpandedWindow()
                    }
                )
            }

            // Círculo secundario de 32dp con borde blanco de 2dp (a la derecha de la cápsula)
            // Solo aparece si secondaryNotification != null y isExpandedVisible == false
            AnimatedVisibility(
                visible = isSecondaryVisible && secondaryNotification != null && !isExpandedVisible,
                enter = fadeIn(animationSpec = tween(durationMillis = 220)) +
                    scaleIn(initialScale = 0.80f, animationSpec = tween(durationMillis = 220)),
                exit = fadeOut(animationSpec = tween(durationMillis = 160)) +
                    scaleOut(targetScale = 0.76f, animationSpec = tween(durationMillis = 160))
            ) {
                secondaryNotification?.let { secondItem ->
                    SecondaryNotificationCircle(
                        notification = secondItem,
                        accentColor = config.accentEnd,
                        onClick = {
                            haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                            openSecondaryExpandedWindow()
                        }
                    )
                }
            }
        }

        // ============================================================
        // B. VENTANA EXPANDIDA UNIFICADA (isExpandedVisible)
        //    SIN CAMBIOS: mismo tamaño y posición (88% x 88dp, 14dp bajo el notch)
        // ============================================================
        Box(
            modifier = Modifier
                .fillMaxWidth()
                // Anclaje exacto bajo el borde del notch
                .padding(top = (config.offsetYDp + config.heightDp).dp)
                .align(Alignment.TopCenter),
            contentAlignment = Alignment.TopCenter
        ) {
            AnimatedVisibility(
                visible = isExpandedVisible && !isCapsuleVisible && !isSecondaryVisible,
                enter = fadeIn(animationSpec = tween(durationMillis = 220)) +
                    scaleIn(initialScale = 0.88f, animationSpec = tween(durationMillis = 220)),
                exit = fadeOut(animationSpec = tween(durationMillis = 180)),
                modifier = Modifier
                    .padding(top = 14.dp)
                    .align(Alignment.TopCenter)
            ) {
                // BOTONES RESPONDER Y LEIDO EN CRISTAL
                // CÁPSULA NEGRA + VENTANA CRISTAL SEPARADOS
                // Pasa actions y canReply de la notificación activa a la ventana expandida
                val currentBanner = activeExpandedContent as? NotchContent.NotificationBanner
                ExpandedView(
                    content = activeExpandedContent,
                    actions = currentBanner?.actions.orEmpty(),
                    canReply = currentBanner?.canReply == true,
                    accentStart = config.accentStart,
                    accentEnd = config.accentEnd,
                    borderBrush = purplePinkBrush,
                    onClose = {
                        haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                        closeExpandedWindow()
                    },
                    onReplySent = {
                        haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                        dismissAfterReply()
                    },
                    onOpenSourceApp = { pkg ->
                        onOpenSourceApp(pkg)
                        closeExpandedWindow()
                    }
                )
            }
        }
    }
}

// CÁPSULA NEGRA + VENTANA CRISTAL SEPARADOS
// 1. CÁPSULA: NEGRO SÓLIDO PURO (independiente de la ventana)
//    Nada de blur, degradados ni bordes. Solo negro.
@Composable
private fun Capsule(
    content: NotchContent,
    widthFraction: Float,
    heightDp: Int,
    cornerRadiusDp: Int,
    onClick: () -> Unit
) {
    val capsuleShape = RoundedCornerShape(cornerRadiusDp.dp)
    Box(
        modifier = Modifier
            // ANCHO DE CÁPSULA REDUCIDO 55%
            .fillMaxWidth(widthFraction)
            .height(heightDp.dp)
            .clip(capsuleShape)
            .background(Color.Black) // Solo negro sólido, sin blur
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = onClick
            ),
        contentAlignment = Alignment.Center
    ) {
        when (content) {
            is NotchContent.Idle -> Spacer(Modifier.fillMaxSize())
            is NotchContent.Music -> CompactMusicView(content)
            is NotchContent.Call -> CompactCallView(content)
            is NotchContent.Timer -> CompactTimerView(content)
            is NotchContent.Battery -> CompactBatteryView(content)
            is NotchContent.NotificationBanner -> CompactNotificationView(content)
        }
    }
}

// ============================================================
// CARGA DE LOGO REAL DE LA APP (packageName -> smallIcon -> defecto)
// ============================================================
@Composable
private fun RealAppIcon(
    packageName: String,
    smallIcon: android.graphics.drawable.Icon?,
    contentDescription: String,
    fallbackTint: Color,
    modifier: Modifier = Modifier,
    fallbackSizeDp: Int = 16
) {
    val context = LocalContext.current

    // Intenta primero el logo original de la app instalada; luego el smallIcon de la notificación
    val appIconBitmap: Bitmap? = remember(packageName, smallIcon) {
        val fromPackage = if (packageName.isNotBlank()) {
            try {
                context.packageManager
                    .getApplicationIcon(packageName)
                    .toBitmap(width = 64, height = 64)
            } catch (_: PackageManager.NameNotFoundException) {
                null
            } catch (_: Exception) {
                null
            }
        } else {
            null
        }

        fromPackage ?: try {
            smallIcon?.loadDrawable(context)?.toBitmap(width = 64, height = 64)
        } catch (_: Exception) {
            null
        }
    }

    if (appIconBitmap != null) {
        Image(
            bitmap = appIconBitmap.asImageBitmap(),
            contentDescription = contentDescription,
            modifier = modifier.clip(CircleShape),
            contentScale = ContentScale.Crop
        )
    } else {
        // Icono por defecto si no se puede obtener el logo real
        Icon(
            imageVector = Icons.Rounded.Notifications,
            contentDescription = contentDescription,
            tint = fallbackTint,
            modifier = Modifier.size(fallbackSizeDp.dp)
        )
    }
}

// CÍRCULO SECUNDARIO PARA MÚLTIPLES NOTIFICACIONES
/**
 * Círculo de 32dp con efecto cristal opaco sin borde que muestra el logo real
 * de la segunda app notificada junto a la cápsula principal.
 */
@Composable
private fun SecondaryNotificationCircle(
    notification: Notification,
    accentColor: Color,
    onClick: () -> Unit
) {
    // EFECTO CRISTAL OPACO SIN BORDE
    // BORDE ELIMINADO
    Box(
        modifier = Modifier
            .size(32.dp)
            .clip(CircleShape)
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = onClick
            ),
        contentAlignment = Alignment.Center
    ) {
        // Capa de vidrio esmerilado oscura (blur separado del logo/icono)
        Box(
            modifier = Modifier
                .matchParentSize()
                .then(
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                        Modifier.blur(24.dp)
                    } else {
                        Modifier
                    }
                )
                .background(Color(0xFF0E0E14).copy(alpha = 0.72f))
                .background(
                    Brush.verticalGradient(
                        colors = listOf(
                            Color.White.copy(alpha = 0.08f),
                            Color.Transparent
                        )
                    )
                )
        )

        RealAppIcon(
            packageName = notification.packageName,
            smallIcon = notification.smallIcon,
            contentDescription = notification.appName,
            fallbackTint = Color.White.copy(alpha = 0.90f),
            modifier = Modifier.fillMaxSize().padding(3.dp),
            fallbackSizeDp = 16
        )
    }
}

// ====================== VISTAS COMPACTAS DE LA CÁPSULA ======================
// Cápsula negro sólido: texto e iconos en blanco puro

@Composable
private fun CompactMusicView(music: NotchContent.Music) {
    val fg = Color.White
    Row(
        modifier = Modifier.fillMaxSize().padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        if (music.albumArt != null) {
            Image(
                bitmap = music.albumArt.asImageBitmap(),
                contentDescription = music.title,
                modifier = Modifier.size(20.dp).clip(CircleShape),
                contentScale = ContentScale.Crop
            )
        } else {
            Icon(Icons.Rounded.MusicNote, null, tint = fg, modifier = Modifier.size(16.dp))
        }
        Icon(
            imageVector = if (music.isPlaying) Icons.Rounded.GraphicEq else Icons.Rounded.Pause,
            contentDescription = null,
            tint = fg,
            modifier = Modifier.size(18.dp)
        )
    }
}

@Composable
private fun CompactCallView(call: NotchContent.Call) {
    val fg = Color.White
    Row(
        modifier = Modifier.fillMaxSize().padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Icon(Icons.Rounded.Call, null, tint = fg, modifier = Modifier.size(15.dp))
        Text(
            text = if (call.isIncoming) "Entrante" else "En llamada",
            color = fg,
            fontSize = 11.sp,
            fontWeight = FontWeight.SemiBold
        )
    }
}

@Composable
private fun CompactTimerView(timer: NotchContent.Timer) {
    val fg = Color.White
    Row(
        modifier = Modifier.fillMaxSize().padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Icon(Icons.Rounded.Timer, null, tint = fg, modifier = Modifier.size(15.dp))
        Text(
            text = formatSeconds(timer.remainingSeconds),
            color = fg,
            fontSize = 11.sp,
            fontWeight = FontWeight.SemiBold
        )
    }
}

@Composable
private fun CompactBatteryView(battery: NotchContent.Battery) {
    val fg = Color.White
    Row(
        modifier = Modifier.fillMaxSize().padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Icon(Icons.Rounded.BatteryChargingFull, null, tint = fg, modifier = Modifier.size(16.dp))
        Text(
            text = "\${battery.levelPercent}%",
            color = fg,
            fontSize = 11.sp,
            fontWeight = FontWeight.SemiBold
        )
    }
}

@Composable
private fun CompactNotificationView(item: NotchContent.NotificationBanner) {
    val fg = Color.White
    Row(
        modifier = Modifier.fillMaxSize().padding(horizontal = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        // Logo real de la app (packageName -> smallIcon -> icono por defecto blanco)
        RealAppIcon(
            packageName = item.packageName,
            smallIcon = item.smallIcon,
            contentDescription = item.appName,
            fallbackTint = fg,
            modifier = Modifier.size(19.dp),
            fallbackSizeDp = 15
        )
        Text(
            text = item.appName,
            color = fg,
            fontSize = 11.sp,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.weight(1f)
        )
    }
}

private fun formatSeconds(seconds: Int): String {
    val m = (seconds / 60).coerceAtLeast(0)
    val s = (seconds % 60).coerceAtLeast(0)
    return "%02d:%02d".format(m, s)
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/ui/screens/SettingsScreen.kt',
      folder: 'ui/screens',
      name: 'SettingsScreen.kt',
      language: 'kotlin',
      description: 'Pantalla de Configuración con Slider en tiempo real para capsuleWidth (35%–75%, default 55%) guardado en DataStore.',
      content: `package com.dynamicnotch.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dynamicnotch.app.data.CapsulePreferences
import com.dynamicnotch.app.model.NotchStateHub
import com.dynamicnotch.app.ui.theme.SurfaceDark
import com.dynamicnotch.app.ui.theme.TextMuted
import com.dynamicnotch.app.ui.theme.TextPrimary
import kotlinx.coroutines.launch

/**
 * Pantalla de Configuración de DynamicNotch.
 * Permite ajustar el ancho de la cápsula en tiempo real y lo persiste en DataStore.
 */
@Composable
fun SettingsScreen() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val config by NotchStateHub.config.collectAsState()

    // Lee el valor persistido en DataStore al abrir la pantalla (por defecto 0.55f = 55%)
    val storedWidth by CapsulePreferences
        .capsuleWidthFlow(context)
        .collectAsState(initial = CapsulePreferences.DEFAULT_CAPSULE_WIDTH)

    // Mantiene sincronizado el estado global en memoria con lo guardado en DataStore
    LaunchedEffect(storedWidth) {
        NotchStateHub.updateConfig { current ->
            current.copy(capsuleWidthFraction = storedWidth)
        }
    }

    val capsulePercent = (config.capsuleWidthFraction * 100f).toInt()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(
            text = "Configuración",
            color = TextPrimary,
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "Los cambios se guardan en DataStore y se aplican en tiempo real a la cápsula.",
            color = TextMuted,
            fontSize = 13.sp
        )

        // Tarjeta de ajuste de ancho de la cápsula (55% por defecto)
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(SurfaceDark, RoundedCornerShape(16.dp))
                .border(1.dp, Color.White.copy(alpha = 0.08f), RoundedCornerShape(16.dp))
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Ancho de cápsula",
                    color = TextPrimary,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.SemiBold
                )
                Text(
                    text = "\$capsulePercent%",
                    color = config.accentStart,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold
                )
            }

            // ANCHO DE CÁPSULA REDUCIDO 55% (ajustable entre 35% y 75%)
            Slider(
                value = config.capsuleWidthFraction,
                onValueChange = { newWidth ->
                    // 1. Aplica en tiempo real sobre DynamicIslandView
                    NotchStateHub.updateConfig { current ->
                        current.copy(capsuleWidthFraction = newWidth)
                    }
                    // 2. Guarda en DataStore
                    scope.launch {
                        CapsulePreferences.saveCapsuleWidth(context, newWidth)
                    }
                },
                valueRange = CapsulePreferences.MIN_CAPSULE_WIDTH..CapsulePreferences.MAX_CAPSULE_WIDTH
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Recomendado: 55% · Ventana expandida sin cambios (88%)",
                    color = TextMuted,
                    fontSize = 11.sp
                )
                TextButton(
                    onClick = {
                        val defaultVal = CapsulePreferences.DEFAULT_CAPSULE_WIDTH
                        NotchStateHub.updateConfig { it.copy(capsuleWidthFraction = defaultVal) }
                        scope.launch {
                            CapsulePreferences.saveCapsuleWidth(context, defaultVal)
                        }
                    }
                ) {
                    Text("Restablecer 55%", fontSize = 12.sp)
                }
            }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/ui/components/BaseExpandedContainer.kt',
      folder: 'ui/components',
      name: 'BaseExpandedContainer.kt',
      language: 'kotlin',
      description: 'Contenedor base ÚNICO (88% ancho, 88dp alto fijo, esquinas 20dp, efecto cristal nativo Android 12+ con RenderEffect + graphicsLayer, blanco 90%).',
      content: `package com.dynamicnotch.app.ui.components

import android.graphics.RenderEffect
import android.graphics.Shader
import android.os.Build
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LocalContentColor
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asComposeRenderEffect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp

/**
 * Medidas GLOBALES únicas para TODAS las ventanas expandidas de DynamicNotch.
 * Notificación, Música, Llamada, Timer y Batería comparten exactamente esta caja.
 */
object ExpandedContainerSpec {
    /** Ancho uniforme: 88% del ancho de pantalla */
    const val WIDTH_FRACTION = 0.88f

    /** Alto uniforme exacto: evita saltos de tamaño al cambiar de estado */
    val Height = 88.dp

    /** Separación vertical exacta debajo del notch / cápsula */
    val TopOffsetFromNotch = 14.dp

    /** Radio de esquinas unificado */
    val CornerRadius = 20.dp

    /** Padding interno único para todas las vistas */
    val HorizontalPadding = 14.dp
    val VerticalPadding = 8.dp
}

// BOTONES RESPONDER Y LEIDO EN CRISTAL
// CÁPSULA NEGRA + VENTANA CRISTAL SEPARADOS
// EFECTO CRISTAL REAL CON RENDEREFFECT
/**
 * Contenedor base ÚNICO con blur nativo Android 12+ mediante RenderEffect + graphicsLayer.
 * Tiene su propio .background() desde el primer frame de la animación (no hereda la cápsula).
 * En Android < 12 muestra solo fondo negro transparente sin blur para evitar crashes.
 * No modifica tamaño (88% x 88dp), animaciones ni la cápsula negra.
 */
@Composable
fun BaseExpandedContainer(
    @Suppress("UNUSED_PARAMETER") borderBrush: Brush = Brush.linearGradient(
        colors = listOf(Color.Transparent, Color.Transparent)
    ),
    onClose: () -> Unit,
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit
) {
    val cardShape = RoundedCornerShape(ExpandedContainerSpec.CornerRadius)
    val foregroundTint = Color.White.copy(alpha = 0.9f)
    val supportsRenderEffect = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S

    // Fondo propio desde el inicio de la animación (independiente de Color.Black de la cápsula)
    val baseGlassBackground = if (supportsRenderEffect) {
        Color.White.copy(alpha = 0.14f)
    } else {
        Color.Black.copy(alpha = 0.72f)
    }

    // CÁPSULA NEGRA + VENTANA CRISTAL SEPARADOS
    Box(
        modifier = modifier
            .fillMaxWidth(ExpandedContainerSpec.WIDTH_FRACTION)
            .height(ExpandedContainerSpec.Height)
            .shadow(elevation = 8.dp, shape = cardShape, clip = false)
            .clip(cardShape)
            .background(color = baseGlassBackground, shape = cardShape)
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null
            ) { }
    ) {
        if (supportsRenderEffect) {
            // Android 12+ (API 31+): capa de fondo separada con RenderEffect para no difuminar texto e íconos
            Box(
                modifier = Modifier
                    .matchParentSize()
                    .graphicsLayer {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                            renderEffect = RenderEffect
                                .createBlurEffect(45f, 45f, Shader.TileMode.CLAMP)
                                .asComposeRenderEffect()
                        }
                        clip = true
                        shape = cardShape
                    }
                    .background(
                        brush = Brush.verticalGradient(
                            colors = listOf(
                                Color.White.copy(alpha = 0.14f),
                                Color.White.copy(alpha = 0.06f)
                            )
                        ),
                        shape = cardShape
                    )
            )
        }

        // Contenido nítido siempre encima del fondo (texto e íconos en blanco 90%)
        CompositionLocalProvider(LocalContentColor provides foregroundTint) {
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(
                        horizontal = ExpandedContainerSpec.HorizontalPadding,
                        vertical = ExpandedContainerSpec.VerticalPadding
                    ),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight(),
                    contentAlignment = Alignment.CenterStart,
                    content = content
                )

                IconButton(
                    onClick = onClose,
                    modifier = Modifier
                        .size(26.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.14f))
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = "Cerrar ventana",
                        tint = foregroundTint,
                        modifier = Modifier.size(14.dp)
                    )
                }
            }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/ui/components/ExpandedView.kt',
      folder: 'ui/components',
      name: 'ExpandedView.kt',
      language: 'kotlin',
      description: 'Refactorizado para usar BaseExpandedContainer en TODOS los modos (Notificación, Música, Llamada, Timer y Batería) sin tamaños ni bordes distintos.',
      content: `package com.dynamicnotch.app.ui.components

import android.app.RemoteInput
import android.content.Intent
import android.os.Bundle
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dynamicnotch.app.model.NotchContent
import com.dynamicnotch.app.model.NotchStateHub
import com.dynamicnotch.app.model.NotificationAction

/**
 * Dispatcher único de ventanas expandidas.
 *
 * TODOS los estados (NotificationExpanded, MusicExpanded, CallExpanded,
 * TimerExpanded y BatteryExpanded) se dibujan dentro de BaseExpandedContainer,
 * garantizando exactamente el mismo tamaño (88% ancho x 88dp alto), esquinas (20dp),
 * blur, padding y posición (+14dp bajo el notch).
 */
@Composable
fun ExpandedView(
    content: NotchContent,
    actions: List<NotificationAction> = emptyList(),
    canReply: Boolean = false,
    accentStart: Color,
    accentEnd: Color,
    borderBrush: Brush,
    onClose: () -> Unit,
    onReplySent: () -> Unit = onClose,
    onOpenSourceApp: (String) -> Unit
) {
    // Solo cambia el color del borde para Música (naranja-rojo); la caja es idéntica.
    val activeBorder = if (content is NotchContent.Music) {
        MusicOrangeRedBorder
    } else {
        borderBrush
    }

    BaseExpandedContainer(
        borderBrush = activeBorder,
        onClose = onClose
    ) {
        when (content) {
            is NotchContent.NotificationBanner -> NotificationExpanded(
                item = content,
                actions = if (actions.isNotEmpty()) actions else content.actions,
                canReply = canReply || content.canReply,
                accentColor = accentStart,
                onOpen = {
                    content.contentIntent?.send()
                    onClose()
                },
                onReplySent = onReplySent,
                onActionDone = onClose
            )

            is NotchContent.Music -> MusicExpanded(
                music = content,
                onOpenApp = { onOpenSourceApp(content.packageName) }
            )

            is NotchContent.Call -> CallExpanded(
                call = content,
                onHangUp = {
                    content.declineIntent?.send()
                    NotchStateHub.resetToIdle()
                    onClose()
                }
            )

            is NotchContent.Timer -> TimerExpanded(
                timer = content,
                accentColor = accentEnd
            )

            is NotchContent.Battery -> BatteryExpanded(
                battery = content
            )

            is NotchContent.Idle -> Spacer(Modifier.fillMaxSize())
        }
    }
}

/**
 * Contenido interno de Notificación con botones de respuesta rápida y acciones
 * (dentro del contenedor único de 88% x 88dp, sin cambiar tamaño ni animaciones).
 */
@Composable
fun NotificationExpanded(
    item: NotchContent.NotificationBanner,
    actions: List<NotificationAction> = item.actions,
    canReply: Boolean = item.canReply,
    accentColor: Color,
    onOpen: () -> Unit,
    onReplySent: () -> Unit = {},
    onActionDone: () -> Unit = {}
) {
    val context = LocalContext.current
    var showReplyInput by remember(item.id) { mutableStateOf(false) }
    var replyText by remember(item.id) { mutableStateOf("") }
    val replyAction = actions.firstOrNull { it.isReply }
    val otherActions = actions.filterNot { it.isReply }.take(2)
    val hasActionRow = (canReply && replyAction != null) || otherActions.isNotEmpty()

    // BOTONES RESPONDER Y LEIDO EN CRISTAL
    fun sendQuickReply() {
        val message = replyText.trim()
        val remoteInput = replyAction?.remoteInput
        val pendingIntent = replyAction?.actionIntent
        if (message.isEmpty() || remoteInput == null || pendingIntent == null) return

        try {
            val fillInIntent = Intent()
            val bundle = Bundle().apply {
                putCharSequence(remoteInput.resultKey, message)
            }
            RemoteInput.addResultsToIntent(arrayOf(remoteInput), fillInIntent, bundle)
            pendingIntent.send(context, 0, fillInIntent)
        } catch (_: Exception) {
            // Si la app destino ya canceló el PendingIntent, cerramos sin crashear
        }
        replyText = ""
        showReplyInput = false
        // Regla 3: al enviar, cerrar ventana y ocultar cápsula
        onReplySent()
    }

    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        // Fila 1: Icono + Título y mensaje de la notificación
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .clickable { onOpen() },
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(if (hasActionRow) 32.dp else 40.dp)
                    .clip(CircleShape)
                    .background(accentColor.copy(alpha = 0.22f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    Icons.Rounded.Notifications,
                    contentDescription = item.appName,
                    tint = Color.White.copy(alpha = 0.9f),
                    modifier = Modifier.size(if (hasActionRow) 16.dp else 19.dp)
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "\${item.appName} · \${item.title}",
                    color = Color.White.copy(alpha = 0.95f),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = item.text,
                    color = Color.White.copy(alpha = 0.78f),
                    fontSize = 11.sp,
                    maxLines = if (hasActionRow) 1 else 2,
                    overflow = TextOverflow.Ellipsis,
                    lineHeight = 13.sp
                )
            }
        }

        // BOTONES RESPONDER Y LEIDO EN CRISTAL (fondo negro 40% sobre cristal)
        if (hasActionRow) {
            if (showReplyInput && replyAction != null) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(26.dp)
                        .clip(RoundedCornerShape(13.dp))
                        .background(Color.Black.copy(alpha = 0.40f))
                        .padding(start = 10.dp, end = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Box(modifier = Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
                        if (replyText.isEmpty()) {
                            Text(
                                text = "Escribe una respuesta...",
                                color = Color.White.copy(alpha = 0.60f),
                                fontSize = 11.sp,
                                maxLines = 1
                            )
                        }
                        BasicTextField(
                            value = replyText,
                            onValueChange = { replyText = it },
                            singleLine = true,
                            textStyle = TextStyle(color = Color.White, fontSize = 11.sp),
                            cursorBrush = SolidColor(Color.White),
                            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send),
                            keyboardActions = KeyboardActions(onSend = { sendQuickReply() }),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                    IconButton(
                        onClick = { sendQuickReply() },
                        modifier = Modifier
                            .size(20.dp)
                            .clip(CircleShape)
                            .background(Color.Black.copy(alpha = 0.40f))
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Send,
                            contentDescription = "Enviar respuesta",
                            tint = Color.White.copy(alpha = 0.9f),
                            modifier = Modifier.size(11.dp)
                        )
                    }
                }
            } else {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(24.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    if (canReply && replyAction != null) {
                        Row(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color.Black.copy(alpha = 0.40f))
                                .clickable { showReplyInput = true }
                                .padding(horizontal = 10.dp, vertical = 3.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Reply,
                                contentDescription = null,
                                tint = Color.White.copy(alpha = 0.9f),
                                modifier = Modifier.size(12.dp)
                            )
                            Text(
                                text = replyAction.title.ifBlank { "Responder" },
                                color = Color.White.copy(alpha = 0.9f),
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Medium,
                                maxLines = 1
                            )
                        }
                    }
                    otherActions.forEach { action ->
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color.Black.copy(alpha = 0.40f))
                                .clickable {
                                    try {
                                        action.actionIntent?.send()
                                    } catch (_: Exception) {
                                    }
                                    onActionDone()
                                }
                                .padding(horizontal = 10.dp, vertical = 3.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = action.title,
                                color = Color.White.copy(alpha = 0.9f),
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Medium,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                }
            }
        }
    }
}

/**
 * Contenido interno de Llamada (sin tamaño, borde ni padding propios).
 */
@Composable
fun CallExpanded(
    call: NotchContent.Call,
    onHangUp: () -> Unit
) {
    Row(
        modifier = Modifier.fillMaxSize(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Box(
            modifier = Modifier
                .size(40.dp)
                .clip(CircleShape)
                .background(Color(0xFF10B981).copy(alpha = 0.22f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(Icons.Rounded.Call, null, tint = Color(0xFF34D399), modifier = Modifier.size(19.dp))
        }
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = call.callerName,
                color = Color.White,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Text(
                text = call.subtitle,
                color = Color(0xFFA1A1AA),
                fontSize = 11.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
        IconButton(
            onClick = onHangUp,
            modifier = Modifier.size(30.dp).clip(CircleShape).background(Color(0xFFEF4444))
        ) {
            Icon(Icons.Rounded.CallEnd, "Colgar", tint = Color.White, modifier = Modifier.size(15.dp))
        }
        if (call.isIncoming) {
            IconButton(
                onClick = {
                    call.answerIntent?.send()
                    NotchStateHub.publish(call.copy(isIncoming = false, subtitle = "En llamada"))
                },
                modifier = Modifier.size(30.dp).clip(CircleShape).background(Color(0xFF10B981))
            ) {
                Icon(Icons.Rounded.Call, "Responder", tint = Color.White, modifier = Modifier.size(15.dp))
            }
        }
    }
}

/**
 * Contenido interno de Temporizador / Cronómetro (sin tamaño, borde ni padding propios).
 */
@Composable
fun TimerExpanded(
    timer: NotchContent.Timer,
    accentColor: Color
) {
    val progress = if (timer.totalSeconds > 0) {
        timer.remainingSeconds.toFloat() / timer.totalSeconds.toFloat()
    } else 1f

    Row(
        modifier = Modifier.fillMaxSize(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Box(contentAlignment = Alignment.Center, modifier = Modifier.size(38.dp)) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                drawArc(
                    color = Color.White.copy(alpha = 0.16f),
                    startAngle = 0f,
                    sweepAngle = 360f,
                    useCenter = false,
                    style = Stroke(width = 5f)
                )
                drawArc(
                    color = accentColor,
                    startAngle = -90f,
                    sweepAngle = 360f * progress,
                    useCenter = false,
                    style = Stroke(width = 5f, cap = StrokeCap.Round)
                )
            }
        }
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = timer.label,
                color = Color(0xFFA1A1AA),
                fontSize = 11.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Text(
                text = formatExpandedSeconds(timer.remainingSeconds),
                color = Color.White,
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold
            )
        }
    }
}

/**
 * Contenido interno de Batería (sin tamaño, borde ni padding propios).
 */
@Composable
fun BatteryExpanded(battery: NotchContent.Battery) {
    Row(
        modifier = Modifier.fillMaxSize(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Box(
            modifier = Modifier
                .size(40.dp)
                .clip(CircleShape)
                .background(Color(0xFF10B981).copy(alpha = 0.18f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = if (battery.isCharging) Icons.Rounded.BatteryChargingFull else Icons.Rounded.BatteryStd,
                contentDescription = null,
                tint = Color(0xFF34D399),
                modifier = Modifier.size(21.dp)
            )
        }
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = if (battery.isCharging) "Cargando batería" else "Desconectado",
                color = Color.White,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            if (battery.isCharging && battery.powerWatts > 0) {
                Text(
                    text = "HyperCharge · \${battery.powerWatts}W",
                    color = Color(0xFFA1A1AA),
                    fontSize = 11.sp,
                    maxLines = 1
                )
            }
        }
        Text(
            text = "\${battery.levelPercent}%",
            color = Color(0xFF34D399),
            fontSize = 16.sp,
            fontWeight = FontWeight.Bold
        )
    }
}

private fun formatExpandedSeconds(seconds: Int): String {
    val m = (seconds / 60).coerceAtLeast(0)
    val s = (seconds % 60).coerceAtLeast(0)
    return "%02d:%02d".format(m, s)
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/ui/components/MusicExpanded.kt',
      folder: 'ui/components',
      name: 'MusicExpanded.kt',
      language: 'kotlin',
      description: 'Contenido interno compacto de Música (2 filas, sin altura/ancho propios, sin borde ni botón X duplicado) renderizado dentro de BaseExpandedContainer.',
      content: `package com.dynamicnotch.app.ui.components

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.dynamicnotch.app.model.NotchContent
import com.dynamicnotch.app.model.NotchStateHub

/**
 * Degradado naranja -> rojo utilizado por BaseExpandedContainer cuando el evento es Música.
 */
val MusicOrangeRedBorder: Brush = Brush.linearGradient(
    colors = listOf(
        Color(0xFFF97316), // Naranja vibrante
        Color(0xFFEF4444)  // Rojo intenso
    )
)

/**
 * Contenido interno del reproductor compacto de Música.
 *
 * IMPORTANTE:
 * - No define width, height, border, blur ni botón X propios:
 *   todo eso proviene exclusivamente de BaseExpandedContainer.kt.
 * - Mantiene exactamente 2 filas compactas sin barra de progreso ni tiempos:
 *     Fila 1: [Carátula 40dp] [Nombre canción + Artista en 2 líneas] [Ecualizador]
 *     Fila 2: [Atrás pequeño] [Play/Pausa pequeño] [Adelante pequeño]
 */
@Composable
fun MusicExpanded(
    music: NotchContent.Music,
    onOpenApp: () -> Unit = {}
) {
    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        // FILA 1: [Carátula 40dp] [Canción + Artista en 2 líneas] [Ecualizador]
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            if (music.albumArt != null) {
                Image(
                    bitmap = music.albumArt.asImageBitmap(),
                    contentDescription = music.title,
                    modifier = Modifier
                        .size(40.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .clickable { onOpenApp() },
                    contentScale = ContentScale.Crop
                )
            } else {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0xFF1F1F29))
                        .clickable { onOpenApp() },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Rounded.MusicNote,
                        contentDescription = null,
                        tint = Color(0xFFF97316),
                        modifier = Modifier.size(20.dp)
                    )
                }
            }

            Column(
                modifier = Modifier
                    .weight(1f)
                    .clickable { onOpenApp() }
            ) {
                Text(
                    text = music.title,
                    color = Color.White,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = music.artist,
                    color = Color(0xFFA1A1AA),
                    fontSize = 11.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }

            Icon(
                imageVector = Icons.Rounded.GraphicEq,
                contentDescription = "Ecualizador",
                tint = Color(0xFFF97316),
                modifier = Modifier.size(18.dp)
            )
        }

        // FILA 2: [Atrás pequeño] [Play/Pausa pequeño] [Adelante pequeño]
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center
        ) {
            IconButton(
                onClick = { NotchStateHub.onMediaPrevious?.invoke() },
                modifier = Modifier.size(24.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.SkipPrevious,
                    contentDescription = "Anterior",
                    tint = Color.White,
                    modifier = Modifier.size(16.dp)
                )
            }

            Spacer(Modifier.width(14.dp))

            IconButton(
                onClick = { NotchStateHub.onMediaPlayPause?.invoke() },
                modifier = Modifier
                    .size(26.dp)
                    .clip(CircleShape)
                    .background(MusicOrangeRedBorder)
            ) {
                Icon(
                    imageVector = if (music.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                    contentDescription = if (music.isPlaying) "Pausar" else "Reproducir",
                    tint = Color.White,
                    modifier = Modifier.size(15.dp)
                )
            }

            Spacer(Modifier.width(14.dp))

            IconButton(
                onClick = { NotchStateHub.onMediaNext?.invoke() },
                modifier = Modifier.size(24.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.SkipNext,
                    contentDescription = "Siguiente",
                    tint = Color.White,
                    modifier = Modifier.size(16.dp)
                )
            }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/dynamicnotch/app/MainActivity.kt',
      folder: 'app/src/main/java/com/dynamicnotch/app',
      name: 'MainActivity.kt',
      language: 'kotlin',
      description: 'Pantalla de control con edge-to-edge, asistente de permisos (Android 13+ y HyperOS), activación del servicio y personalización.',
      content: `package com.dynamicnotch.app

import android.Manifest
import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import com.dynamicnotch.app.model.NotchContent
import com.dynamicnotch.app.model.NotchStateHub
import com.dynamicnotch.app.service.MainService
import com.dynamicnotch.app.service.NotchNotificationListener
import com.dynamicnotch.app.ui.theme.*
import com.dynamicnotch.app.util.HyperOsHelper

/**
 * Actividad principal de DynamicNotch.
 * Permite conceder permisos, ajustar tamaño/posición y probar la cápsula.
 */
class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        // Validación explícita de versión mínima (Android 8.0 Oreo / API 26)
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            android.widget.Toast.makeText(
                this,
                "Tu teléfono necesita Android 8.0 o más para usar la isla",
                android.widget.Toast.LENGTH_LONG
            ).show()
            finish()
            return
        }

        // Permite modo pantalla completa respetando el notch / perforación de cámara (Android 9+)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            window.attributes.layoutInDisplayCutoutMode =
                android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }

        setContent {
            DynamicNotchTheme {
                DynamicNotchControlScreen()
            }
        }
    }
}

@Composable
private fun DynamicNotchControlScreen() {
    val context = LocalContext.current
    val isRunning by NotchStateHub.serviceRunning.collectAsState()
    val config by NotchStateHub.config.collectAsState()

    var hasOverlay by remember { mutableStateOf(Settings.canDrawOverlays(context)) }
    var hasListener by remember { mutableStateOf(isNotificationListenerEnabled(context)) }
    var hasPostNotif by remember {
        mutableStateOf(
            Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
                ContextCompat.checkSelfPermission(
                    context,
                    Manifest.permission.POST_NOTIFICATIONS
                ) == PackageManager.PERMISSION_GRANTED
        )
    }

    val notifPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        hasPostNotif = granted
    }

    // Refresca permisos al volver de Ajustes del sistema
    LaunchedEffect(Unit) {
        hasOverlay = Settings.canDrawOverlays(context)
        hasListener = isNotificationListenerEnabled(context)
    }

    val gradientBrush = Brush.linearGradient(
        listOf(config.accentStart, config.accentMid, config.accentEnd)
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(ObsidianBg)
            .safeDrawingPadding()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        Text(
            text = "DynamicNotch",
            color = TextPrimary,
            fontSize = 28.sp,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "Mi Isla · Android 8.0 – 16 (minSdk 26 / targetSdk 34).",
            color = TextSecondary,
            fontSize = 14.sp
        )

        // Botón principal de activación del servicio
        Button(
            onClick = {
                hasOverlay = Settings.canDrawOverlays(context)
                hasListener = isNotificationListenerEnabled(context)
                if (!hasOverlay) {
                    val intent = Intent(
                        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                        Uri.parse("package:\${context.packageName}")
                    )
                    context.startActivity(intent)
                } else if (isRunning) {
                    MainService.stop(context)
                } else {
                    MainService.start(context)
                }
            },
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
                .background(gradientBrush, RoundedCornerShape(14.dp)),
            colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent),
            shape = RoundedCornerShape(14.dp)
        ) {
            Text(
                text = if (isRunning) "Detener DynamicNotch" else "Activar DynamicNotch",
                color = Color.White,
                fontWeight = FontWeight.SemiBold,
                fontSize = 15.sp
            )
        }

        // Sección de permisos requeridos
        Text("Permisos requeridos", color = TextPrimary, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)

        PermissionRow(
            title = "Superposición en pantalla",
            subtitle = "SYSTEM_ALERT_WINDOW para dibujar sobre el notch",
            granted = hasOverlay,
            onRequest = {
                context.startActivity(
                    Intent(
                        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                        Uri.parse("package:\${context.packageName}")
                    )
                )
            }
        )

        PermissionRow(
            title = "Acceso a notificaciones",
            subtitle = "Captura música, llamadas y mensajes en tiempo real",
            granted = hasListener,
            onRequest = {
                context.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
            }
        )

        PermissionRow(
            title = "Notificaciones (Android 13+)",
            subtitle = "POST_NOTIFICATIONS para el servicio persistente",
            granted = hasPostNotif,
            onRequest = {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    notifPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                }
            }
        )

        // Bloque dedicado para dispositivos Xiaomi / Redmi / POCO con HyperOS
        if (HyperOsHelper.isXiaomiDevice()) {
            Text("Optimización HyperOS", color = TextPrimary, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                OutlinedButton(
                    onClick = { HyperOsHelper.openAutostartSettings(context) },
                    modifier = Modifier.weight(1f)
                ) { Text("Inicio automático", color = TextPrimary, fontSize = 12.sp) }

                OutlinedButton(
                    onClick = { HyperOsHelper.openHyperOsPopupPermissions(context) },
                    modifier = Modifier.weight(1f)
                ) { Text("Ventanas fondo", color = TextPrimary, fontSize = 12.sp) }
            }
            OutlinedButton(
                onClick = { HyperOsHelper.requestIgnoreBatteryOptimizations(context) },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Quitar restricción de batería", color = TextPrimary, fontSize = 13.sp)
            }
        }

        // Controles en vivo de tamaño y posición
        Text("Posición y tamaño", color = TextPrimary, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)

        SliderSetting(
            label = "Ancho base",
            value = config.widthDp,
            range = 80f..220f,
            unit = "dp",
            onValueChange = { v -> NotchStateHub.updateConfig { it.copy(widthDp = v) } }
        )

        SliderSetting(
            label = "Desplazamiento vertical (Y)",
            value = config.offsetYDp,
            range = 0f..48f,
            unit = "dp",
            onValueChange = { v -> NotchStateHub.updateConfig { it.copy(offsetYDp = v) } }
        )

        // Pruebas rápidas dentro de la app
        Text("Pruebas rápidas", color = TextPrimary, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            FilledTonalButton(
                onClick = {
                    NotchStateHub.publish(
                        NotchContent.Battery(levelPercent = 82, isCharging = true, powerWatts = 67),
                        autoExpand = true
                    )
                },
                modifier = Modifier.weight(1f)
            ) { Text("Carga", fontSize = 12.sp) }

            FilledTonalButton(
                onClick = {
                    NotchStateHub.publish(
                        NotchContent.Timer(
                            label = "Temporizador",
                            remainingSeconds = 185,
                            totalSeconds = 300,
                            isRunning = true
                        ),
                        autoExpand = true
                    )
                },
                modifier = Modifier.weight(1f)
            ) { Text("Timer", fontSize = 12.sp) }

            FilledTonalButton(
                onClick = { NotchStateHub.resetToIdle() },
                modifier = Modifier.weight(1f)
            ) { Text("Reposo", fontSize = 12.sp) }
        }
    }
}

@Composable
private fun PermissionRow(
    title: String,
    subtitle: String,
    granted: Boolean,
    onRequest: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(SurfaceDark, RoundedCornerShape(12.dp))
            .border(1.dp, Color.White.copy(alpha = 0.08f), RoundedCornerShape(12.dp))
            .padding(14.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(title, color = TextPrimary, fontSize = 14.sp, fontWeight = FontWeight.Medium)
            Text(subtitle, color = TextSecondary, fontSize = 12.sp)
        }
        Spacer(Modifier.width(12.dp))
        TextButton(onClick = onRequest) {
            Text(
                text = if (granted) "Listo" else "Permitir",
                color = if (granted) Color(0xFF34D399) else AccentBlue,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}

@Composable
private fun SliderSetting(
    label: String,
    value: Float,
    range: ClosedFloatingPointRange<Float>,
    unit: String,
    onValueChange: (Float) -> Unit
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(label, color = TextSecondary, fontSize = 13.sp)
            Text("\${value.toInt()} \$unit", color = TextPrimary, fontSize = 13.sp)
        }
        Slider(value = value, onValueChange = onValueChange, valueRange = range)
    }
}

private fun isNotificationListenerEnabled(context: android.content.Context): Boolean {
    val flat = Settings.Secure.getString(context.contentResolver, "enabled_notification_listeners")
    val expected = ComponentName(context, NotchNotificationListener::class.java).flattenToString()
    return flat?.contains(expected) == true
}
`,
    },
    {
      path: 'app/src/main/res/layout/overlay_notch_host.xml',
      folder: 'res/layout',
      name: 'overlay_notch_host.xml',
      language: 'xml',
      description: 'Layout XML contenedor opcional en caso de preferir inflar el ComposeView desde XML.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<!--
    Contenedor XML opcional para alojar el ComposeView dentro de MainService.
    El servicio usa ComposeView directamente, pero puedes inflar este XML si deseas
    añadir vistas tradicionales de Android junto a la cápsula.
-->
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/notch_root_container"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:clipChildren="false"
    android:clipToPadding="false"
    android:fitsSystemWindows="false">

    <androidx.compose.ui.platform.ComposeView
        android:id="@+id/notch_compose_host"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_gravity="top|center_horizontal" />

</FrameLayout>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
      folder: 'res/drawable',
      name: 'ic_launcher_foreground.xml',
      language: 'xml',
      description: 'Ícono vectorial adaptativo: cápsula negra con borde degradado morado-azul-rosa.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">

    <!-- Halo exterior con degradado morado → azul → rosa -->
    <path
        android:pathData="M34,38 L74,38 A16,16 0 0,1 74,70 L34,70 A16,16 0 0,1 34,38 Z"
        android:strokeWidth="3.5"
        android:fillColor="#00000000">
        <aapt:attr name="android:strokeColor">
            <gradient
                android:type="linear"
                android:startX="22"
                android:startY="38"
                android:endX="86"
                android:endY="70">
                <item android:offset="0.0" android:color="#7C3AED" />
                <item android:offset="0.52" android:color="#3B82F6" />
                <item android:offset="1.0" android:color="#EC4899" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Cápsula interior negro obsidiana -->
    <path
        android:pathData="M34,40.5 L74,40.5 A13.5,13.5 0 0,1 74,67.5 L34,67.5 A13.5,13.5 0 0,1 34,40.5 Z"
        android:fillColor="#09090C" />

    <!-- Lente sutil de cámara frontal dentro de la cápsula -->
    <path
        android:pathData="M71,54 m-4,0 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0"
        android:fillColor="#1A1A26" />
    <path
        android:pathData="M71,54 m-1.6,0 a1.6,1.6 0 1,0 3.2,0 a1.6,1.6 0 1,0 -3.2,0"
        android:fillColor="#3B82F6" />

    <!-- Indicador de actividad izquierdo -->
    <path
        android:pathData="M38,54 m-2.6,0 a2.6,2.6 0 1,0 5.2,0 a2.6,2.6 0 1,0 -5.2,0"
        android:fillColor="#EC4899" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
      folder: 'res/mipmap-anydpi-v26',
      name: 'ic_launcher.xml',
      language: 'xml',
      description: 'Adaptive Icon para launchers modernos de HyperOS, One UI y Pixel.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
    },
    {
      path: 'app/src/main/res/values/colors.xml',
      folder: 'res/values',
      name: 'colors.xml',
      language: 'xml',
      description: 'Colores base y fondo del ícono adaptativo.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#09090C</color>
    <color name="accent_purple">${theme.primaryHex}</color>
    <color name="accent_blue">${theme.secondaryHex}</color>
    <color name="accent_pink">${theme.tertiaryHex}</color>
</resources>
`,
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      folder: 'res/values',
      name: 'strings.xml',
      language: 'xml',
      description: 'Textos base de la aplicación y etiqueta del servicio NotificationListener.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">DynamicNotch</string>
    <string name="listener_service_label">DynamicNotch · Acceso a notificaciones</string>
</resources>
`,
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      folder: 'res/values',
      name: 'themes.xml',
      language: 'xml',
      description: 'Tema XML translúcido con soporte de blur en Android 12+ y recorte de pantalla.',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <!-- EFECTO CRISTAL OPACO SIN BORDE: ventana translúcida para blur en Android 12+ -->
    <style name="Theme.DynamicNotch" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowIsTranslucent">true</item>
        <item name="android:windowBackground">@android:color/transparent</item>
        <item name="android:backgroundDimEnabled">false</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
        <item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>
    </style>
</resources>
`,
    },
  ];
}
