class PriorityQueue {
    constructor() {
        this.heap = [];
    }

    getParentIndex(index) { return Math.floor((index - 1) / 2); }
    getLeftChildIndex(index) { return 2 * index + 1; }
    getRightChildIndex(index) { return 2 * index + 2; }
    swap(i, j) { [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]]; }

    // Compare two patients: true if p1 has higher priority than p2
    isHigherPriority(p1, p2) {
        if (!p1) return false;
        if (!p2) return true;

        if (p1.severityScore !== p2.severityScore) {
            return p1.severityScore > p2.severityScore;
        }
        // Earlier arrival wins tie
        return new Date(p1.admittedAt) < new Date(p2.admittedAt);
    }

    push(patient) {
        this.heap.push(patient);
        this.bubbleUp();
    }

    bubbleUp() {
        let index = this.heap.length - 1;
        while (index > 0) {
            let parentIndex = this.getParentIndex(index);
            if (!this.isHigherPriority(this.heap[index], this.heap[parentIndex])) break;
            this.swap(index, parentIndex);
            index = parentIndex;
        }
    }

    pop() {
        if (this.heap.length === 0) return null;
        if (this.heap.length === 1) return this.heap.pop();

        const top = this.heap[0];
        this.heap[0] = this.heap.pop();
        this.bubbleDown();
        return top;
    }

    bubbleDown() {
        let index = 0;
        const length = this.heap.length;

        while (true) {
            let leftChildIndex = this.getLeftChildIndex(index);
            let rightChildIndex = this.getRightChildIndex(index);
            let largest = index;

            if (leftChildIndex < length && this.isHigherPriority(this.heap[leftChildIndex], this.heap[largest])) {
                largest = leftChildIndex;
            }

            if (rightChildIndex < length && this.isHigherPriority(this.heap[rightChildIndex], this.heap[largest])) {
                largest = rightChildIndex;
            }

            if (largest === index) break;
            this.swap(index, largest);
            index = largest;
        }
    }

    peek() { return this.heap.length > 0 ? this.heap[0] : null; }

    list() {
        return [...this.heap].sort((a, b) => {
            if (b.severityScore !== a.severityScore) {
                return b.severityScore - a.severityScore;
            }
            return new Date(a.admittedAt) - new Date(b.admittedAt);
        });
    }

    size() { return this.heap.length; }
}

const queueInstance = new PriorityQueue();
module.exports = queueInstance;
