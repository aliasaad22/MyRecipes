
require("dotenv").config();

const amqp = require("amqplib");

let connection;
let channel;

async function connectRabbitMQ() {
    try {
        const rabbitmqUrl = process.env.RABBITMQ_URL.replace(
            "localhost",
            "127.0.0.1"
        );

        connection = await amqp.connect(rabbitmqUrl);
        channel = await connection.createChannel();

        // Exchange gebruiken die ook door Ingredients Service wordt gebruikt
        await channel.assertExchange("myrecipes_events", "topic", {
            durable: true
        });

        // Queue voor API Gateway aanmaken
        const queue = await channel.assertQueue("api_gateway_ingredients", {
            durable: true
        });

        // Luisteren naar ingredient.created events
        await channel.bindQueue(
            queue.queue,
            "myrecipes_events",
            "ingredient.created"
        );

        console.log("API Gateway verbonden met RabbitMQ!");

        // Events ontvangen
        await channel.consume(queue.queue, (message) => {
            if (message !== null) {
                const event = JSON.parse(message.content.toString());

                console.log("RabbitMQ event ontvangen:", event);

                channel.ack(message);
            }
        });

    } catch (error) {
        console.error("RabbitMQ verbinding mislukt:", error.message);
        throw error;
    }
}

module.exports = {
    connectRabbitMQ
};
