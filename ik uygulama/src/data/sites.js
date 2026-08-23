// İzmir bölgesindeki örnek şantiye/proje konumları. Gerçek bir backend
// olduğunda bunlar admin tarafından haritadan seçilerek eklenecek;
// şimdilik enlem/boylamı admin formdan elle giriyor.

export const sites = [
  {
    id: 's1',
    name: 'Bornova Konut Projesi',
    address: 'Bornova, İzmir',
    latitude: 38.4681,
    longitude: 27.2166,
    radius: 200, // metre - bu yarıçapın içi "şantiyede" sayılır
  },
  {
    id: 's2',
    name: 'Karşıyaka AVM Klima Tesisatı',
    address: 'Karşıyaka, İzmir',
    latitude: 38.4622,
    longitude: 27.1116,
    radius: 150,
  },
  {
    id: 's3',
    name: 'Çiğli Fabrika Doğalgaz Hattı',
    address: 'Çiğli, İzmir',
    latitude: 38.4950,
    longitude: 27.0633,
    radius: 250,
  },
];
