// Native bir harita kütüphanesi (react-native-maps) kurmak yerine, WebView
// içine gömülen basit bir Leaflet haritası kullanıyoruz. Leaflet, OpenStreetMap
// resmi tile sunucularını (tile.openstreetmap.org) kullanıyor - herhangi bir
// API anahtarı gerekmiyor ve milyonlarca sitede kullanılan olgun bir kütüphane.

export function buildMapHtml({ employeeMarker, siteMarker, siteRadius }) {
  const points = [employeeMarker, siteMarker].filter(Boolean);
  const center = points.length
    ? {
        lat: points.reduce((s, p) => s + p.lat, 0) / points.length,
        lng: points.reduce((s, p) => s + p.lng, 0) / points.length,
      }
    : { lat: 0, lng: 0 };

  return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { height: 100%; margin: 0; padding: 0; background: #E5E7EB; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var map = L.map('map', { zoomControl: false, attributionControl: false })
      .setView([${center.lat}, ${center.lng}], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    ${employeeMarker ? `
      L.marker([${employeeMarker.lat}, ${employeeMarker.lng}])
        .addTo(map)
        .bindPopup('Çalışanın konumu');
    ` : ''}

    ${siteMarker ? `
      var siteIcon = L.divIcon({
        className: '',
        html: '<div style="background:#38BDF8;width:18px;height:18px;border-radius:9px;border:3px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.4);"></div>',
        iconSize: [18, 18],
      });
      L.marker([${siteMarker.lat}, ${siteMarker.lng}], { icon: siteIcon })
        .addTo(map)
        .bindPopup('Şantiye');
      ${siteRadius ? `
        L.circle([${siteMarker.lat}, ${siteMarker.lng}], {
          radius: ${siteRadius},
          color: '#38BDF8',
          weight: 2,
          fillColor: '#38BDF8',
          fillOpacity: 0.1,
        }).addTo(map);
      ` : ''}
    ` : ''}

    ${points.length === 2 ? `
      var bounds = L.latLngBounds([
        [${employeeMarker.lat}, ${employeeMarker.lng}],
        [${siteMarker.lat}, ${siteMarker.lng}]
      ]);
      map.fitBounds(bounds, { padding: [50, 50] });
    ` : ''}
  </script>
</body>
</html>
  `;
}
