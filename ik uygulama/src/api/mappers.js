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
    siteId: e.site_id,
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
    site_id: e.siteId ?? null,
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
