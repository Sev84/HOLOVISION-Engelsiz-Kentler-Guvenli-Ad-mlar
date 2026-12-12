# Anonim katılım sayımı
Cloud Functions ve Firestore için kaynak. Aktif oturum sayımı varsayılan olarak kapalıdır. İstemci izin verilince yalnızca join veya leave iletir. GPS koordinatları, oturum konumu ve görüntüler sunucuya iletilmez. Kullanıcı kimliği yakın çevre haritasında gösterilmez. Sayım Kayaşehir çalışma alanındaki son iki dakikayı kapsar. Üçten az oturumda kesin sayı gösterilmez.

Yetkili proje yöneticisi Firebase Authentication'da anonim oturumu, Firestore'u ve ReCAPTCHA v3 App Check'i yapılandırır. Hosting alanı sev84.github.io olarak yetkilendirilir. riskRadarPresence koleksiyonuna istemci erişimi kapalı tutulur. expiresAt alanı için Firestore TTL ilkesi uygulanır. Functions kaynakları bu dizinden yetkili Firebase projesine dağıtılır. Firebase Functions ve TTL hizmetleri için proje faturalandırma ayarları gerekebilir.

Dağıtım ve erişim doğrulamasından sonra risk-radarlari/firebase-client.json dosyasında enabled true, firebase alanında genel Web SDK yapılandırması ve appCheckSiteKey alanında genel reCAPTCHA site anahtarı kullanılır. Özel anahtar ve hizmet hesabı dosyası depoya eklenmez.
