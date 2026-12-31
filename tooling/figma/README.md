# Suna UI Library

Tam sürüm Figma Desktop’a geliştirme eklentisi olarak yüklenir. ZIP dosyasını açın, ardından **Plugins → Development → Import plugin from manifest…** ile paketteki `manifest.json` dosyasını seçin. **Suna UI Library** panelini açın ve **Kütüphaneyi oluştur** düğmesine basın. Oluşturma işlemi açık dosyanın geçerli sayfasına yazar.

Hesap sürümü, Figma yükleme boyutu sınırı nedeniyle UI bileşenlerini ve renk değişkenlerini içerir. [Hesap sürümünü yeni Figma Design dosyasında aç](https://www.figma.com/file/new?try-tool-resource-content-id=15545a2f-c97a-48d4-a56f-e4f811a9c841&try-tool-resource-type=gen_tool&type=design&mode=design)

Eklenti, geçerli sayfaya kategorilere ayrılmış UI bileşen setleri, açık ve koyu tema varyantları ve Suna Icons vektörlerini ekler. Aynı derleme aynı sayfada ikinci kez çalıştırılırsa mevcut kütüphaneyi seçer. Oluşturulan bileşenleri Figma **Assets** panelinden kullanabilirsiniz.

## Kaynaktan yeniden derleme

Workspace bağımlılıkları ve Playwright Chromium kurulu olmalıdır. Workspace’in sabitlenmiş pnpm sürümüyle:

```sh
pnpm build
node tooling/figma/build.mjs
node tooling/figma/package.mjs
```

`dist/suna-figma-plugin.zip` çalıştırılabilir Desktop paketidir. `dist/figma-account/` Figma hesabındaki sürümün kaynaklarını içerir. `dist/coverage.json` her bileşenin üretilen varyantlarını listeler. Derleyici, fixture listesini UI paketinin gerçekten export ettiği bileşenlerle karşılaştırır. Eklenti çalışırken ağ isteği yapmaz.

## Figma’ya aktarım

Ölçüler, ana renkler, metin, kenarlıklar, gölgeler ve SVG geometrisi Chromium’da render edilen React örneklerinden aktarılır. `Button` ve `IconButton` tüm varyant, boyut, durum ve tema kombinasyonlarını içerir. Diğer bileşenler varsayılan örneği, desteklenen farklı görsel prop değerlerini ve katalogdaki özel durumları içerir. Tam kombinasyon matrisi yalnızca iki aksiyon bileşeni için üretilir.

CSS flex yerleşimleri, Figma aynı konumları üretebildiğinde Auto Layout kullanır. Tarayıcıya özgü form parçaları, bazı pseudo-element’ler, kırılımlar, animasyonlar ve React olayları statik tasarım örneklerine dönüşür. Yazı tipleri Figma’nın erişebildiği fontlara bağlıdır. Eklenti tamamlandığında seçilen yedek fontları bildirir. Renk değişkenleri kanonik token adlarını ve çözülebilen alias ilişkilerini taşır. Görünümlerin tema seçimi bileşen varyantlarından yapılır.

İkonların lisansları için [Suna Icons](../../packages/suna-icons/README.md) ve [Ionicons MIT metni](../../packages/suna-icons/licenses/ionicons-MIT.txt) kaynaklarına bakın.

0.2.0 önizlemesinde Input altında PhoneInput ve TimePicker, Select altında MultiSelect, FileInput altında FileDropzone örnekleri bulunur. Bu örnekler açık ve koyu tema varyantlarıdır. Yerel değişikliklerin tekrar oluşturulabilmesi için derleme kimliği katalog ve renk içeriğini de kapsar.
