require("dotenv").config();
const amqp = require("amqplib");

async function startNotificationsConsumer() {
    try {
        console.log("🔔 Notifications consumer başlatılıyor...");

        const connection = await amqp.connect(process.env.AMQP_URL);
        const channel = await connection.createChannel();

        const queue = "notifications_queue";

        await channel.assertQueue(queue, {
            durable: true
        });

        console.log("✅ RabbitMQ bağlantısı başarılı!");
        console.log(`📡 Queue dinleniyor: ${queue}`);
        console.log("📨 Notification mesajları bekleniyor...\n");

        channel.consume(queue, (message) => {
            if (message === null) {
                return;
            }

            try {
                const content = JSON.parse(
                    message.content.toString()
                );

                console.log("🔔 YENİ NOTIFICATION GELDİ!");
                console.log(content);
                console.log("-----------------------------");

                // İleride burada gerçek notification
                // işlemi yapılacak.

                channel.ack(message);

            } catch (error) {
                console.error(
                    "❌ Notification mesajı işlenirken hata:"
                );
                console.error(error);

                channel.nack(message, false, false);
            }
        });

    } catch (error) {
        console.error("❌ Notifications consumer hatası:");
        console.error(error);
    }
}

startNotificationsConsumer();
