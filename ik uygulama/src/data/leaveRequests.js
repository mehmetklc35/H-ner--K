// employeeId, employees.js'teki id ile eşleşiyor.
// Bu sayede "bu izin talebi kime ait" sorusunu güvenilir şekilde cevaplayabiliyoruz
// (isimle eşleştirmek yerine id ile eşleştirmek daha sağlam bir pratik).

export const leaveRequests = [
  {
    id: 'l1',
    employeeId: '1',
    employeeName: 'Ayşe Yılmaz',
    type: 'Yıllık İzin',
    startDate: '18.08.2026',
    endDate: '22.08.2026',
    status: 'Bekliyor', // Bekliyor | Onaylandı | Reddedildi
  },
  {
    id: 'l2',
    employeeId: '2',
    employeeName: 'Mehmet Demir',
    type: 'Hastalık İzni',
    startDate: '10.08.2026',
    endDate: '11.08.2026',
    status: 'Onaylandı',
  },
  {
    id: 'l3',
    employeeId: '3',
    employeeName: 'Elif Kaya',
    type: 'Yıllık İzin',
    startDate: '01.09.2026',
    endDate: '05.09.2026',
    status: 'Bekliyor',
  },
  {
    id: 'l4',
    employeeId: '4',
    employeeName: 'Can Öztürk',
    type: 'Mazeret İzni',
    startDate: '14.08.2026',
    endDate: '14.08.2026',
    status: 'Reddedildi',
  },
];
