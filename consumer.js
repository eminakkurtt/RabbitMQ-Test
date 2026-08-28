require("dotenv").config();
const amqp = require("amqplib");

async function startConsumer() {
    try {
        console.log("CloudAMQP'ye bağlanılıyor...");

        const connection = await amqp.connect(process.env.AMQP_URL);
        const channel = await connection.createChannel();

        const queue = process.env.QUEUE_NAME;

        await channel.assertQueue(queue, {
            durable: true
        });

        console.log(`✅ CloudAMQP bağlantısı başarılı!`);
        console.log(`📡 Queue dinleniyor: ${queue}`);
        console.log("📨 Mesaj bekleniyor...\n");

        channel.consume(queue, (message) => {
            if (message !== null) {
                const content = message.content.toString();

                console.log("📨 YENİ MESAJ GELDİ!");
                console.log(content);
                console.log("-----------------------------");

                channel.ack(message);
            }
        });

    } catch (error) {
        console.error("❌ Hata oluştu:");
        console.error(error);
    }
}

startConsumer();
