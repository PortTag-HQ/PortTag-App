import { useState, useEffect, useRef, useCallback } from "react";
import {
  Text,
  View,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from "react-native";
import { WebView, WebViewMessageEvent } from "react-native-webview";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";

const isWeb = Platform.OS === "web";

// Demo fallback (London, near Tower Bridge)
const DEMO_LOCATION = { lat: 51.5055, lng: -0.0754 };

const buildHtml = (lat: number, lng: number, tagLat: number, tagLng: number) => `
<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>
  html, body, #map { margin: 0; padding: 0; height: 100%; width: 100%; background: #F5F7FA; }
  .pulse-marker {
    width: 22px; height: 22px; border-radius: 50%;
    background: #007AFF;
    border: 3px solid #FFFFFF;
    box-shadow: 0 0 0 0 rgba(0, 122, 255, 0.7);
    animation: pulse 2s infinite;
  }
  @keyframes pulse {
    0% { box-shadow: 0 0 0 0 rgba(0, 122, 255, 0.7); }
    70% { box-shadow: 0 0 0 24px rgba(0, 122, 255, 0); }
    100% { box-shadow: 0 0 0 0 rgba(0, 122, 255, 0); }
  }
  .me-marker {
    width: 14px; height: 14px; border-radius: 50%;
    background: #0A0A0A; border: 3px solid #FFFFFF;
    box-shadow: 0 1px 4px rgba(0,0,0,0.3);
  }
  .leaflet-control-attribution { font-size: 9px; opacity: 0.6; }
  .leaflet-control-zoom { border: none !important; box-shadow: 0 2px 8px rgba(0,0,0,0.1) !important; }
  .leaflet-control-zoom a { background: #FFFFFF !important; color: #0A0A0A !important; border: none !important; }
</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  const tagLat = ${tagLat};
  const tagLng = ${tagLng};
  const meLat = ${lat};
  const meLng = ${lng};

  const map = L.map('map', { zoomControl: true, attributionControl: true }).setView([tagLat, tagLng], 17);

  // Carto Voyager — clean light style with subtle white-ish buildings, similar to Google Maps light
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap, © CARTO',
    maxZoom: 19
  }).addTo(map);

  const tagIcon = L.divIcon({ className: '', html: '<div class="pulse-marker"></div>', iconSize: [22,22], iconAnchor: [11,11] });
  const meIcon = L.divIcon({ className: '', html: '<div class="me-marker"></div>', iconSize: [14,14], iconAnchor: [7,7] });

  L.marker([tagLat, tagLng], { icon: tagIcon }).addTo(map).bindPopup('PortTag · last seen');
  L.circle([tagLat, tagLng], { radius: 35, color: '#007AFF', fillColor: '#007AFF', fillOpacity: 0.08, weight: 1 }).addTo(map);
  L.marker([meLat, meLng], { icon: meIcon }).addTo(map).bindPopup('You');

  // Recenter helper for RN messages
  window.addEventListener('message', (e) => {
    try {
      const data = JSON.parse(e.data);
      if (data.action === 'recenter') map.setView([tagLat, tagLng], 18, { animate: true });
    } catch(_) {}
  });
</script>
</body>
</html>
`;

const distanceMeters = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(x)));
};

export default function Track() {
  const [me, setMe] = useState<{ lat: number; lng: number }>({
    lat: DEMO_LOCATION.lat - 0.0006,
    lng: DEMO_LOCATION.lng - 0.0004,
  });
  const [tag, setTag] = useState<{ lat: number; lng: number }>(DEMO_LOCATION);
  const [usingDemo, setUsingDemo] = useState(true);
  const [ringing, setRinging] = useState(false);
  const webRef = useRef<WebView>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (cancelled) return;
        if (status !== "granted") return;
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (cancelled) return;
        const meLoc = { lat: loc.coords.latitude, lng: loc.coords.longitude };
        const tagLoc = { lat: meLoc.lat + 0.0002, lng: meLoc.lng + 0.0003 };
        setMe(meLoc);
        setTag(tagLoc);
        setUsingDemo(false);
      } catch {
        // keep demo
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const onRing = useCallback(() => {
    setRinging(true);
    setTimeout(() => setRinging(false), 3000);
  }, []);

  const onRecenter = useCallback(() => {
    if (isWeb && iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ action: "recenter" }),
        "*"
      );
    } else {
      webRef.current?.postMessage(JSON.stringify({ action: "recenter" }));
    }
  }, []);

  const dist = distanceMeters(me, tag);
  const signalBars = dist < 10 ? 4 : dist < 25 ? 3 : dist < 50 ? 2 : 1;
  const html = buildHtml(me.lat, me.lng, tag.lat, tag.lng);

  return (
    <SafeAreaView style={styles.safe} testID="track-screen">
      <View style={styles.bluetoothBanner} testID="bluetooth-banner">
        <Ionicons name="bluetooth" size={14} color="#FFFFFF" />
        <Text style={styles.bluetoothBannerText}>
          Bluetooth only — not GPS. Shows last known location when your tag is
          nearby.
        </Text>
      </View>

      <View style={styles.mapWrap}>
        {isWeb ? (
          // @ts-expect-error iframe is a DOM element on web
          <iframe
            ref={iframeRef}
            srcDoc={html}
            style={{
              flex: 1,
              border: "none",
              width: "100%",
              height: "100%",
              backgroundColor: "#F5F7FA",
            }}
            title="PortTag map"
          />
        ) : (
          <WebView
            ref={webRef}
            originWhitelist={["*"]}
            source={{ html }}
            style={styles.map}
            javaScriptEnabled
            domStorageEnabled
            scrollEnabled={false}
            startInLoadingState
            renderLoading={() => (
              <View style={styles.mapLoader}>
                <ActivityIndicator color="#007AFF" />
              </View>
            )}
          />
        )}
        <TouchableOpacity
          style={styles.recenterBtn}
          onPress={onRecenter}
          activeOpacity={0.85}
          testID="track-recenter-button"
        >
          <Ionicons name="locate" size={20} color="#0A0A0A" />
        </TouchableOpacity>
      </View>

      <View style={styles.infoCard} testID="track-info-card">
        {usingDemo ? (
          <View style={styles.demoTag}>
            <Ionicons name="information-circle" size={14} color="#007AFF" />
            <Text style={styles.demoText}>Demo mode · location permission denied</Text>
          </View>
        ) : null}

        <View style={styles.row}>
          <View style={styles.tagIconBadge}>
            <Ionicons name="locate" size={20} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.tagName}>My PortTag</Text>
            <Text style={styles.tagMeta}>
              {dist}m away · last seen just now
            </Text>
          </View>
          <View style={styles.signalWrap} testID="signal-bars">
            {[1, 2, 3, 4].map((b) => (
              <View
                key={b}
                style={[
                  styles.signalBar,
                  { height: 6 + b * 4 },
                  b <= signalBars ? styles.signalBarOn : styles.signalBarOff,
                ]}
              />
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.ringBtn, ringing && styles.ringBtnActive]}
          onPress={onRing}
          activeOpacity={0.85}
          disabled={ringing}
          testID="track-ring-button"
        >
          <Ionicons
            name={ringing ? "volume-high" : "volume-medium"}
            size={20}
            color="#FFFFFF"
          />
          <Text style={styles.ringBtnText}>
            {ringing ? "Ringing your PortTag…" : "Play sound on PortTag"}
          </Text>
        </TouchableOpacity>

        <Text style={styles.note}>
          Bluetooth-only tracking works within 10–50 metres of your phone. PortTag can't be located when out of range — there's no GPS in the tag.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  center: { alignItems: "center", justifyContent: "center" },
  loadingText: { marginTop: 12, color: "#6B7280", fontSize: 14 },
  bluetoothBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#007AFF",
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  bluetoothBannerText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16,
  },
  mapWrap: { flex: 1, position: "relative" },
  map: { flex: 1, backgroundColor: "#F5F7FA" },
  mapLoader: {
    position: "absolute",
    inset: 0 as unknown as number,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5F7FA",
  },
  recenterBtn: {
    position: "absolute",
    right: 16,
    bottom: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
      },
      android: { elevation: 4 },
      default: {},
    }),
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: "#F3F4F6",
    gap: 14,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: -4 },
      },
      android: { elevation: 8 },
      default: {},
    }),
  },
  demoTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F0F7FF",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  demoText: { fontSize: 12, color: "#0A0A0A", fontWeight: "500" },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  tagIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#0A0A0A",
    alignItems: "center",
    justifyContent: "center",
  },
  tagName: { fontSize: 17, fontWeight: "700", color: "#0A0A0A" },
  tagMeta: { marginTop: 2, fontSize: 13, color: "#6B7280" },
  signalWrap: { flexDirection: "row", alignItems: "flex-end", gap: 3 },
  signalBar: { width: 4, borderRadius: 2 },
  signalBarOn: { backgroundColor: "#007AFF" },
  signalBarOff: { backgroundColor: "#E5E7EB" },
  ringBtn: {
    backgroundColor: "#007AFF",
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  ringBtnActive: { backgroundColor: "#0056B3" },
  ringBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  note: { fontSize: 12, color: "#9CA3AF", textAlign: "center", lineHeight: 18 },
});
