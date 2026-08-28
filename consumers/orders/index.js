require("dotenv").config();
const amqp = require("amqplib");

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function startOrdersConsumer() {
    try {
        console.log("📦 Orders consumer başlatılıyor...");

        const connection = await amqp.connect(process.env.AMQP_URL);
        const channel = await connection.createChannel();

        const queue = "orders_queue";

        await channel.assertQueue(queue, {
            durable: true
        });

        // Aynı anda maksimum 1 mesaj işlesin
        await channel.prefetch(10);

        console.log("✅ RabbitMQ bağlantısı başarılı!");
        console.log(`📡 Queue: ${queue}`);
        console.log("⚙️ Prefetch: 1");
        console.log("⏳ Her mesaj 1 saniyede işlenecek...\n");

        channel.consume(queue, async (message) => {
            if (message === null) {
                return;
            }

            try {
                const content = JSON.parse(
                    message.content.toString()
                );

                console.log(
                    `📦 Order ${content.orderId} işleniyor...`
                );

                // Gerçek bir işlem varmış gibi 1 saniye bekle
                await sleep(1000);

                console.log(
                    `✅ Order ${content.orderId} tamamlandı`
                );

                channel.ack(message);

            } catch (error) {
                console.error(
                    "❌ Order işlenirken hata:",
                    error
                );

                channel.nack(message, false, false);
            }
        });

    } catch (error) {
        console.error("❌ Orders consumer hatası:");
        console.error(error);
    }
}

startOrdersConsumer();
