                     RabbitMQ Stress Test ve Mesaj Yönlendirme

Bu proje, Node.js ve RabbitMQ kullanarak mesaj yönlendirme, farklı consumer'lar ile mesajların işlenmesi, durable queue kullanımı, publisher confirmation ve yüksek miktarda mesaj gönderimi konularını deneyimlemek amacıyla geliştirilmiştir.

Proje temel olarak bir sipariş sistemi simülasyonu yapmaktadır. Producer tarafından oluşturulan sipariş mesajları RabbitMQ üzerinden farklı kuyruklara yönlendirilmekte ve her kuyruk farklı bir consumer tarafından işlenmektedir.

🚀 Proje Hakkında
Projede aşağıdaki yapı bulunmaktadır:

1 adet Producer
1 adet Direct Exchange
3 adet Durable Queue
3 farklı Consumer
100.000 adet sipariş
Toplam 300.000 mesaj
Her sipariş için üç farklı routing key kullanılmaktadır:
1.)order
2.)email
3.)notification

🏗️ Proje Mimarisi

                    ┌─────────────────┐
                    │    Producer     │
                    │   producer.js   │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  app_exchange   │
                    │  Direct Exchange│
                    └────────┬────────┘
                             │
             ┌───────────────┼────────────────┐
             │               │                │
       routing: order   routing: email   routing: notification
             │               │                │
             ▼               ▼                ▼
    ┌────────────────┐ ┌────────────────┐ ┌────────────────────┐
    │ orders_queue   │ │ emails_queue   │ │ notifications_queue│
    └───────┬────────┘ └───────┬────────┘ └─────────┬──────────┘
            │                  │                    │
            ▼                  ▼                    ▼
     Orders Consumer    Emails Consumer     Notifications Consumer


     🛠️ Kullanılan Teknolojiler

Node.js
RabbitMQ
JavaScript
amqplib
dotenv
AMQP

⚙️ Gereksinimler
Projeyi çalıştırmadan önce aşağıdakilerin sisteminizde kurulu olması gerekir:

Node.js
Çalışır durumda bir RabbitMQ instance'ı
RabbitMQ bağlantı adresi
RabbitMQ bağlantısı için amqplib, ortam değişkenlerini yönetmek için ise dotenv kullanılmaktadır.

📦 Kurulum
Projeyi klonlayın:

git clone https://github.com/eminakkurtt/RabbitMQ-Test.git

Proje klasörüne girin:

cd RabbitMQ-Test

Gerekli paketleri yükleyin:

npm install

🔐 Environment Variables
Projenin ana dizininde .env dosyası oluşturun:

AMQP_URL=your_rabbitmq_connection_url

Örneğin:

AMQP_URL=amqps://username:password@your-rabbitmq-host/vhost

⚠️ .env dosyasını GitHub'a göndermeyin. RabbitMQ kullanıcı adı, şifre ve bağlantı bilgileri gizli tutulmalıdır.

▶️ Projeyi Çalıştırma
Öncelikle consumer'ı başlatın:

node consumer.js

Ardından başka bir terminal açarak producer'ı çalıştırın:

node producer.js

Producer çalıştırıldığında 100.000 adet sipariş oluşturulur.

Her sipariş üç farklı kuyruğa gönderilir:

orders_queue
emails_queue
notifications_queue

Bunun sonucunda toplam:

100.000 Order mesajı
100.000 Email mesajı
100.000 Notification mesajı

Toplam: 300.000 mesaj

üretilmiş olur.

🔀 Mesaj Yönlendirme
Projede RabbitMQ'nun Direct Exchange yapısı kullanılmaktadır.

Exchange adı:

app_exchange

Mesajlar routing key değerlerine göre ilgili queue'lara yönlendirilir.

Queue	Routing Key	Açıklama
orders_queue	order	Sipariş işlemlerini gerçekleştirir
emails_queue	email	E-posta işlemlerini gerçekleştirir
notifications_queue	notification	Bildirim işlemlerini gerçekleştirir

Exchange durable olarak tanımlanmıştır:

await channel.assertExchange(exchange, "direct", {
    durable: true
});

Queue'lar da durable olarak oluşturulmaktadır.

💥 Stress Test
Projenin temel amaçlarından biri RabbitMQ'nun yüksek miktarda mesaj gönderimindeki performansını gözlemlemektir.

Producer:

100.000 sipariş

oluşturur.

Her sipariş üç farklı routing key ile gönderildiği için:

100.000 × 3 = 300.000 mesaj

üretilmektedir.

Test sonunda toplam çalışma süresi ve saniyedeki yaklaşık mesaj sayısı hesaplanmaktadır.

Örnek çıktı:

================================
🎉 STRESS TEST TAMAMLANDI
================================
Orders        : 100,000
Emails        : 100,000
Notifications : 100,000
TOTAL         : 300,000
Süre          : XXXX ms
Saniyedeki    : XXXX msg/s
================================

Bu sayede farklı RabbitMQ yapılandırmalarının veya kod değişikliklerinin performansa etkisi karşılaştırılabilir.

✅ Publisher Confirms
Producer tarafında RabbitMQ'nun Confirm Channel yapısı kullanılmaktadır:

const channel = await connection.createConfirmChannel();

Mesajlar gönderildikten sonra RabbitMQ'dan onay alınması beklenmektedir:

await channel.waitForConfirms();

Bu yapı sayesinde mesajların RabbitMQ tarafından onaylanması beklenir ve stress testinin tamamlandığı daha güvenilir şekilde doğrulanabilir.

🎯 Projenin Amacı

Bu proje geliştirilirken aşağıdaki RabbitMQ konularının pratik olarak öğrenilmesi ve test edilmesi amaçlanmıştır:

Exchange kullanımı
Direct Exchange
Routing Key
Queue ve Binding yapısı
Producer / Consumer mimarisi
Durable Queue
Persistent Message
Publisher Confirm
Birden fazla Consumer kullanımı
Yüksek miktarda mesaj gönderimi
Mesaj throughput ölçümü
Event-driven architecture
📈 Öğrenilen / Deneyimlenen Yapılar
Bu çalışma sayesinde bir mesajın Producer'dan çıkıp Exchange üzerinden ilgili Queue'ya yönlendirilmesi ve farklı Consumer'lar tarafından işlenmesi pratiğe dökülmüştür.

Özellikle aynı sipariş olayının:

Order Service
      │
      ├──> orders_queue
      │
      ├──> emails_queue
      │
      └──> notifications_queue

şeklinde farklı işlemlere ayrılması, event-driven ve loosely coupled sistemlerin temel çalışma mantığını göstermektedir.

🔮 Gelecekte Yapılabilecek Geliştirmeler

Projeye ilerleyen aşamalarda aşağıdaki özellikler eklenebilir:

Retry mekanizması
Dead Letter Exchange (DLX)
Daha gelişmiş message acknowledgement
Hatalı mesajların yönetimi
Configurable message count
Consumer concurrency
RabbitMQ monitoring
Docker / Docker Compose desteği
Farklı RabbitMQ yapılandırmaları ile performans karşılaştırması
Otomatik testler
Benchmark sonuçlarının kaydedilmesi
📄 Lisans
Bu proje eğitim, araştırma ve RabbitMQ'nun çalışma mantığını deneyimlemek amacıyla geliştirilmiştir.


