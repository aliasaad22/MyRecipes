
require("dotenv").config();

const amqp = require("amqplib");

let connection;
let channel;

let rabbitmqStatus = {
    connected: false,
    receivedEvents: 0,
    lastEventAt: null
};

async function connectRabbitMQ() {
    try {
        const rabbitmqUrl = process.env.RABBITMQ_URL.replace(
            "localhost",
            "127.0.0.1"
        );

        connection = await amqp.connect(rabbitmqUrl);
        channel = await connection.createChannel();

        await channel.assertExchange("myrecipes_events", "topic", {
            durable: true
        });

        const queue = await channel.assertQueue("api_gateway_ingredients", {
            durable: true
        });

        await channel.bindQueue(
            queue.queue,
            "myrecipes_events",
            "ingredient.created"
        );

        rabbitmqStatus.connected = true;

        console.log("API Gateway verbonden met RabbitMQ!");

        connection.on("close", () => {
            rabbitmqStatus.connected = false;
            console.log("RabbitMQ verbinding gesloten.");
        });

        connection.on("error", (error) => {
            rabbitmqStatus.connected = false;
            console.error("RabbitMQ fout:", error.message);
        });

        await channel.consume(queue.queue, (message) => {
            if (message !== null) {
                try {
                    const event = JSON.parse(message.content.toString());

                    rabbitmqStatus.receivedEvents++;
                    rabbitmqStatus.lastEventAt = new Date().toISOString();

                    console.log("RabbitMQ event ontvangen:", event);

                    channel.ack(message);
                } catch (error) {
                    console.error("Fout bij verwerken RabbitMQ event:", error);
                    channel.nack(message, false, false);
                }
            }
        });

    } catch (error) {
        rabbitmqStatus.connected = false;
        console.error("RabbitMQ verbinding mislukt:", error.message);
        throw error;
    }
}

function getRabbitMQStatus() {
    return { ...rabbitmqStatus };
}

module.exports = {
    connectRabbitMQ,
    getRabbitMQStatus
};
