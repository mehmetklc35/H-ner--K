// DİKKAT: Buradaki kesinti oranları GERÇEK bordro mevzuatına birebir uymuyor,
// sadece uygulamada gösterecek gerçekçi görünümlü örnek rakamlar üretmek için
// basitleştirilmiş bir hesaplama. Gerçek bir bordro/maaş hesaplama aracı değildir.

import { employees } from './employees';

const MONTHS = ['Haziran 2026', 'Temmuz 2026', 'Ağustos 2026'];

function computeDeductions(gross) {
  const sgk = Math.round(gross * 0.14);          // SGK işçi payı (örnek oran)
  const issizlik = Math.round(gross * 0.01);      // İşsizlik sigortası (örnek oran)
  const gelirVergisi = Math.round(gross * 0.15);  // Gelir vergisi (basitleştirilmiş, dilim yok)
  const damgaVergisi = Math.round(gross * 0.00759); // Damga vergisi (örnek oran)
  const net = gross - sgk - issizlik - gelirVergisi - damgaVergisi;
  return { sgk, issizlik, gelirVergisi, damgaVergisi, net };
}

// employees.js'teki her çalışan için MONTHS listesindeki her ay bir bordro
// kaydı üretiyoruz. Böylece elle 15 satır yazmak yerine veriyi programatik
// oluşturuyoruz — veri az değiştiğinde bile tutarlı kalır.
export const payslips = employees.flatMap((emp) =>
  MONTHS.map((month, index) => {
    const gross = emp.salary;
    const deductions = computeDeductions(gross);
    return {
      id: `p-${emp.id}-${index}`,
      employeeId: emp.id,
      month,
      gross,
      ...deductions,
    };
  })
);
