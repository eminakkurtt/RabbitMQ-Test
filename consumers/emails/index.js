require("dotenv").config();
const amqp = require("amqplib");

async function startEmailsConsumer() {
    try {
        console.log("📧 Emails consumer başlatılıyor...");

        const connection = await amqp.connect(process.env.AMQP_URL);
        const channel = await connection.createChannel();

        const queue = "emails_queue";

        await channel.assertQueue(queue, {
            durable: true
        });

        console.log("✅ RabbitMQ bağlantısı başarılı!");
        console.log(`📡 Queue dinleniyor: ${queue}`);
        console.log("📨 Email mesajları bekleniyor...\n");

        channel.consume(queue, (message) => {
            if (message === null) {
                return;
            }

            try {
                const content = JSON.parse(
                    message.content.toString()
                );

                console.log("📧 YENİ EMAIL MESAJI GELDİ!");
                console.log(content);
                console.log("-----------------------------");

                // İleride burada gerçek email gönderme işlemi olacak.

                channel.ack(message);

            } catch (error) {
                console.error("❌ Email mesajı işlenirken hata:");
                console.error(error);

                channel.nack(message, false, false);
            }
        });

    } catch (error) {
        console.error("❌ Emails consumer hatası:");
        console.error(error);
    }
}

startEmailsConsumer();
