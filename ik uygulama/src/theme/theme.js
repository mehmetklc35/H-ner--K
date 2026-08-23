// Hüner Mühendislik - KARANLIK MOD tema paleti. Marka turuncusu (gerçek
// logodan örneklenen #F38105) korunuyor, ama arkaplan artık zengin, hafif
// lacivert tonlu bir koyu gri (düz siyah değil - düz siyah çok "ölü" durur,
// hafif renk katmanı derinlik hissi verir). Tüm ekranlar bu tek dosyadan
// besleniyor, yani buradaki değişiklik otomatik olarak her yere yayılıyor.

export const colors = {
  primary: '#F38105',       // Marka turuncusu - aktif sekme, butonlar, vurgular
  primaryDark: '#C25A00',
  accent: '#F38105',
  accentLight: '#FFA940',
  accentDeep: '#FFB870',    // Koyu zeminde okunması için eskisinden biraz daha açık
  neutral: '#8B93A7',
  background: '#0C0E14',    // Zengin koyu lacivert-gri (düz siyah değil)
  card: '#161922',          // Kartlar arkaplandan bir ton açık - katman hissi
  text: '#F2F4F9',
  textMuted: '#8B93A7',
  border: '#262B38',
  success: '#3DDC97',
  warning: '#FFC24B',
  danger: '#FF6B6B',
};

// Gradyan çiftleri - LinearGradient ile kullanılıyor.
export const gradients = {
  dark: ['#232838', '#161922'],   // nötr koyu buton gradyanı (form kaydet butonları)
  flow: ['#F38105', '#C25A00'],   // imza turuncu akış
  flowLight: ['#FFA940', '#F38105'],
  hero: ['#1B1F2E', '#0C0E14'],   // üst "hero" alan - derin, sakin geçiş
};

// Tipografi sistemi: başlıklarda Sora (karakterli, teknik/geometrik his),
// gövde metinde Inter (temiz, çok okunaklı). App.js'te useFonts ile yükleniyor.
export const fonts = {
  display: 'Sora_700Bold',
  displaySemi: 'Sora_600SemiBold',
  displayMedium: 'Sora_500Medium',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemi: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
};

// Çapraz platform gölge preset'leri (iOS: shadow*, Android: elevation).
export const shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
};
