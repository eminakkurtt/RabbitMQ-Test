require("dotenv").config();
const amqp = require("amqplib");

async function startProducer() {
    try {
        console.log("🔥 RABBITMQ STRESS TEST BAŞLIYOR");

        const connection = await amqp.connect(process.env.AMQP_URL);

        // Publisher confirm channel
        const channel = await connection.createConfirmChannel();

        const exchange = "app_exchange";

        await channel.assertExchange(exchange, "direct", {
            durable: true
        });

        const queues = [
            {
                name: "orders_queue",
                routingKey: "order"
            },
            {
                name: "emails_queue",
                routingKey: "email"
            },
            {
                name: "notifications_queue",
                routingKey: "notification"
            }
        ];

        for (const queue of queues) {
            await channel.assertQueue(queue.name, {
                durable: true
            });

            await channel.bindQueue(
                queue.name,
                exchange,
                queue.routingKey
            );
        }

        // ============================
        // STRESS TEST AYARLARI
        // ============================

        const totalMessages = 100000;

        console.log("--------------------------------");
        console.log(`🔥 Sipariş sayısı : ${totalMessages}`);
        console.log(`🔥 Queue sayısı   : 3`);
        console.log(`🔥 Toplam mesaj   : ${totalMessages * 3}`);
        console.log("--------------------------------");

        const startTime = Date.now();

        for (let i = 1; i <= totalMessages; i++) {

            const message = {
                orderId: i,
                userId: 100000 + i,
                product: `Stress Test Product ${i}`,
                price: Math.floor(Math.random() * 100000),
                timestamp: new Date().toISOString()
            };

            const buffer = Buffer.from(
                JSON.stringify(message)
            );

            channel.publish(
                exchange,
                "order",
                buffer,
                {
                    persistent: true
                }
            );

            channel.publish(
                exchange,
                "email",
                buffer,
                {
                    persistent: true
                }
            );

            channel.publish(
                exchange,
                "notification",
                buffer,
                {
                    persistent: true
                }
            );

            // Her 10.000 mesajda ilerleme göster
            if (i % 10000 === 0) {
                const elapsed = Date.now() - startTime;

                console.log(
                    `📨 ${i.toLocaleString()} order gönderildi | ` +
                    `Toplam: ${(i * 3).toLocaleString()} mesaj | ` +
                    `${elapsed} ms`
                );
            }
        }

        console.log("\n⏳ RabbitMQ confirm bekleniyor...");

        await channel.waitForConfirms();

        const duration = Date.now() - startTime;

        console.log("\n================================");
        console.log("🎉 STRESS TEST TAMAMLANDI");
        console.log("================================");
        console.log(
            `Orders       : ${totalMessages.toLocaleString()}`
        );
        console.log(
            `Emails       : ${totalMessages.toLocaleString()}`
        );
        console.log(
            `Notifications: ${totalMessages.toLocaleString()}`
        );
        console.log(
            `TOTAL        : ${(totalMessages * 3).toLocaleString()}`
        );
        console.log(`Süre         : ${duration} ms`);
        console.log(
            `Saniyedeki   : ${Math.round(
                (totalMessages * 3) / (duration / 1000)
            ).toLocaleString()} msg/s`
        );
        console.log("================================");

        await channel.close();
        await connection.close();

    } catch (error) {
        console.error("\n❌ STRESS TEST HATASI:");
        console.error(error);
    }
}

startProducer();
