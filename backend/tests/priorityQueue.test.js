const test = require('node:test');
const assert = require('node:assert/strict');
const queue = require('../utils/PriorityQueue');

test('PriorityQueue orders by severityScore desc then admittedAt asc', () => {
    while (queue.size() > 0) queue.pop();

    const pLow = { _id: '1', name: 'Low', severityScore: 20, admittedAt: new Date('2026-01-01T10:00:00Z') };
    const pHighLater = { _id: '2', name: 'HighLater', severityScore: 80, admittedAt: new Date('2026-01-01T10:05:00Z') };
    const pHighEarlier = { _id: '3', name: 'HighEarlier', severityScore: 80, admittedAt: new Date('2026-01-01T10:01:00Z') };

    queue.push(pLow);
    queue.push(pHighLater);
    queue.push(pHighEarlier);

    assert.equal(queue.pop()._id, '3');
    assert.equal(queue.pop()._id, '2');
    assert.equal(queue.pop()._id, '1');
    assert.equal(queue.pop(), null);
});
