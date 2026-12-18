// Import the Kafka client and the log level setting from the library
import { Kafka, logLevel } from "kafkajs"

// Name of the topic (the channel). Exported so other files use the same name
export const TOPIC_CONTRIBUTION_APPROVED = "contribution.approved"

// Create the Kafka client: one object that knows how to reach the broker
const kafka = new Kafka({
  clientId: "community-service",                                   // name of this app, shown in Kafka logs
  brokers: (process.env.KAFKA_BROKERS || "kafka:9092").split(","), // broker address from the environment variable, default kafka:9092
  retry: { retries: 10 },                                          // if the connection fails, retry up to 10 times
  logLevel: logLevel.WARN,                                         // only print warnings and errors, not every detail
})

// Makes sure the topic exists before we use it
async function ensureTopic(topic: string) {
  const admin = kafka.admin()                                       // admin client: manages topics
  await admin.connect()                                             // connect to the broker
  await admin.createTopics({ topics: [{ topic, numPartitions: 3 }] }) // create the topic with 3 partitions; does nothing if it already exists
  await admin.disconnect()                                          // close the admin connection
}

// The producer: the object that sends events
const producer = kafka.producer()

// Called once when the service starts
export async function startProducer() {
  await ensureTopic(TOPIC_CONTRIBUTION_APPROVED)  // create the topic if needed
  await producer.connect()                         // open the connection used for sending
}

// Sends one event to a topic
// key = the id of the item, so all events about the same item go to the same partition (order is kept)
export async function publish(topic: string, key: string, event: unknown) {
  await producer.send({
    topic,                                         // which channel to write to
    messages: [{ key, value: JSON.stringify(event) }], // Kafka stores text, so the object is converted to a JSON string
  })
}