// Python/FastAPI tarafı "start_date", "site_id" gibi snake_case kullanıyor
// (Python'da standart budur), React Native tarafımız ise "startDate",
// "siteId" gibi camelCase kullanıyor (JS'te standart budur). Bu iki
// dünyayı burada, tek bir yerde birbirine çeviriyoruz - böylece geri kalan
// tüm ekranlar hiç değişmeden, hep camelCase ile çalışmaya devam ediyor.

export function mapEmployeeFromApi(e) {
  return {
    id: String(e.id), // backend integer döndürüyor, uygulamanın geri kalanı string id bekliyor
    name: e.name,
    department: e.department,
    position: e.position,
    email: e.email,
    phone: e.phone,
    startDate: e.start_date,
    role: e.role,
    salary: e.salary,
    siteId: e.site_id != null ? String(e.site_id) : null,
    avatarUri: e.avatar_uri,
  };
}

export function mapEmployeeToApi(e) {
  return {
    name: e.name,
    department: e.department,
    position: e.position,
    email: e.email,
    phone: e.phone,
    start_date: e.startDate,
    role: e.role,
    salary: e.salary,
    site_id: e.siteId ? Number(e.siteId) : null,
    avatar_uri: e.avatarUri ?? null,
  };
}

export function mapLeaveFromApi(r) {
  return {
    id: String(r.id),
    employeeId: String(r.employee_id),
    employeeName: r.employee_name,
    type: r.type,
    startDate: r.start_date,
    endDate: r.end_date,
    status: r.status,
  };
}

export function mapPayslipFromApi(p) {
  return {
    id: String(p.id),
    employeeId: String(p.employee_id),
    month: p.month,
    gross: p.gross,
    sgk: p.sgk,
    issizlik: p.issizlik,
    gelirVergisi: p.gelir_vergisi,
    damgaVergisi: p.damga_vergisi,
    net: p.net,
  };
}

export function mapPerformanceReviewFromApi(r) {
  return {
    id: String(r.id),
    employeeId: String(r.employee_id),
    period: r.period,
    scores: r.scores,
    comment: r.comment,
    reviewedBy: r.reviewed_by,
    date: r.date,
  };
}

export function mapAnnouncementFromApi(a) {
  return {
    id: String(a.id),
    title: a.title,
    body: a.body,
    author: a.author,
    date: a.date,
    priority: a.priority,
    readBy: a.read_by.map(String),
  };
}

export function mapSiteFromApi(s) {
  return {
    id: String(s.id),
    name: s.name,
    address: s.address,
    latitude: s.latitude,
    longitude: s.longitude,
    radius: s.radius,
  };
}

export function mapSiteToApi(s) {
  return {
    name: s.name,
    address: s.address,
    latitude: s.latitude,
    longitude: s.longitude,
    radius: s.radius,
  };
}

export function mapAttendanceFromApi(r) {
  return {
    id: String(r.id),
    employeeId: String(r.employee_id),
    date: r.date,
    checkIn: r.check_in,
    checkOut: r.check_out,
    latitude: r.latitude,
    longitude: r.longitude,
    distanceMeters: r.distance_meters,
    withinSite: r.within_site,
    siteId: r.site_id != null ? String(r.site_id) : null,
    siteName: r.site_name,
  };
}

// Giriş/çıkış isteği gövdesini (konum bilgisi) backend'in beklediği
// snake_case şekle çeviriyor. extra boşsa (konum al(a)madıysak) hepsi
// null gider, mesai kaydı yine de oluşur/güncellenir.
export function mapAttendanceExtraToApi(extra = {}) {
  return {
    latitude: extra.latitude ?? null,
    longitude: extra.longitude ?? null,
    distance_meters: extra.distanceMeters ?? null,
    within_site: extra.withinSite ?? null,
    site_id: extra.siteId ? Number(extra.siteId) : null,
    site_name: extra.siteName ?? null,
  };
}
