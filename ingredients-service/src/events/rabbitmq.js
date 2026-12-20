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
        await channel.assertExchange("myrecipes_events", "topic", {
        durable: true
        });

        console.log("Succesvol verbonden met RabbitMQ!");

        return channel;

    } catch (error) {
        console.error("RabbitMQ verbinding mislukt:", error.message);
        throw error;
    }
}

function getChannel() {
    return channel;
}

module.exports = {
    connectRabbitMQ,
    getChannel
};