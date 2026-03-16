const { createClient } = require('redis');
const priorityQueue = require('./PriorityQueue');

class QueueProvider {
    constructor() {
        this.client = null;
        this.useRedis = false;
        this.init();
    }

    async init() {
        const redisUrl = process.env.REDIS_URL;
        if (redisUrl) {
            try {
                this.client = createClient({ url: redisUrl });
                this.client.on('error', (err) => {
                    console.error('Redis Client Error:', err);
                    this.useRedis = false;
                });
                await this.client.connect();
                console.log('✅ Scalability: Redis Connected for Priority Queue');
                this.useRedis = true;
            } catch (err) {
                console.error('Redis Connection Failed. Falling back to In-Memory Queue.', err.message);
                this.useRedis = false;
            }
        } else {
            console.log('ℹ️ Scalability: REDIS_URL not found. Using In-Memory Priority Queue.');
            this.useRedis = false;
        }
    }

    async push(patient) {
        if (this.useRedis) {
            const score = patient.severityScore || 0;
            const patientData = JSON.stringify(patient);
            await this.client.zAdd('patient_queue', {
                score: score,
                value: patientData
            });
        }
        // Always mirror to memory for performance/fallback if needed, 
        // or just use memory if redis is off
        priorityQueue.push(patient);
    }

    async list() {
        if (this.useRedis) {
            const members = await this.client.zRangeWithScores('patient_queue', 0, -1, { REV: true });
            return members.map(m => JSON.parse(m.value));
        }
        return priorityQueue.list();
    }

    async pop() {
        if (this.useRedis) {
            const member = await this.client.zPopMax('patient_queue');
            if (member) {
                const patient = JSON.parse(member.value);
                // Also remove from local mirror
                // (This is simple logic for demo; in prod you'd sync properly)
                return patient;
            }
        }
        return priorityQueue.pop();
    }

    async remove(patientId) {
        if (this.useRedis) {
            const all = await this.list();
            const toRemove = all.find(p => p._id === patientId || p.id === patientId);
            if (toRemove) {
                await this.client.zRem('patient_queue', JSON.stringify(toRemove));
            }
        }
        // Resync memory from DB is usually better for removals
    }
}

const queueProvider = new QueueProvider();
module.exports = queueProvider;
