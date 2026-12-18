import { Kafka, logLevel } from "kafkajs"                // Kafka client library
import type { Pool } from "pg"                           // database pool type
import { contributionApprovedSchema, handleContributionApproved } from "./contribution-handler.js"   // our validation + logic

const TOPIC = "contribution.approved"                    // the channel to listen to (same name as the producer)

// Kafka client for this service
const kafka = new Kafka({
  clientId: "catalog-service",                           // name of this app in Kafka logs
  brokers: (process.env.KAFKA_BROKERS || "kafka:9092").split(","),   // broker address from the environment
  retry: { retries: 10 },                                // retry the connection up to 10 times
  logLevel: logLevel.WARN,                               // only warnings and errors
})

// Creates the topic if it does not exist yet (so we never subscribe to a missing topic)
async function ensureTopic(topic: string) {
  const admin = kafka.admin()                            // admin client
  await admin.connect()
  await admin.createTopics({ topics: [{ topic, numPartitions: 3 }] })   // no effect if the topic already exists
  await admin.disconnect()
}

// Starts listening. Called once at startup.
export async function startContributionConsumer(db: Pick<Pool, "query">) {
  await ensureTopic(TOPIC)                               // make sure the topic exists

  // groupId: all copies (replicas) of catalog-service share this id,
  // so Kafka gives each event to only ONE copy. No duplicate places.
  const consumer = kafka.consumer({ groupId: "catalog-service" })
  await consumer.connect()                               // open the connection

  // fromBeginning: a new group also reads events sent before it first started
  await consumer.subscribe({ topic: TOPIC, fromBeginning: true })

  // Start the loop: this function is called for every incoming event
  await consumer.run({
    eachMessage: async ({ message }) => {
      let raw: unknown                                   // will hold the decoded event
      try {
        raw = JSON.parse(message.value?.toString() ?? "null")   // bytes -> text -> object
      } catch {
        console.error("[kafka] invalid JSON, skipped")   // not valid JSON: ignore it, do not crash
        return
      }

      const parsed = contributionApprovedSchema.safeParse(raw)   // check the event matches the contract
      if (!parsed.success) {
        console.error("[kafka] invalid event shape, skipped")    // wrong shape: ignore it
        return
      }

      const result = await handleContributionApproved(parsed.data, db)   // create the place
      console.log(`[kafka] contribution.approved ${parsed.data.eventId} -> ${result}`)   // visible with docker compose logs
    },
  })
  // After eachMessage finishes without error, Kafka saves the position (offset),
  // so this event is not processed again. If it throws, Kafka retries it.
}