# Kayaşehir anonim oturum sayacı

GitHub Pages üzerindeki istemci Spark planında anonim Firebase Authentication ve Firestore kullanır. Google Analytics ve Cloud Functions gerekmez. İşlev klasörü önceki, ayrı bir dağıtım seçeneğidir. Güncel dağıtım yalnız firestore.rules kullanır.

GPS denetimi cihazda kalır. Açık izin veren oturum her iki dakikalık UTC zaman diliminde en fazla bir kez sayılır. Sekme arka plana geçtiğinde yeni bildirim kesilir. Son geçerli bildirim o zaman diliminin sonunda sayımdan düşer. Toplamı yalnız oturum açmış istemciler ve sayı en az üçken okuyabilir. Tekil oturumları listeleme ve başka bir oturumun işaretini okuma kapalıdır. Kişi sayısı veya fiziksel konum doğrulaması yapılmaz.

radarSessions altında anonim oturum kodu başına en son bildirilen zaman dilimi tutulur. radarTotals/kayasehir yalnız zaman dilimi ile toplamı tutar. Kurallar, bireysel işaret ve toplamın aynı atomik işlemde güncellenmesini, sunucu saatiyle geçerli dilimi ve artışın bir olduğunu denetler. Konum, isim, kamera görüntüsü ve geçmiş rota gönderilmez. Açılış sayacı yalnız cihazda tutulur.
