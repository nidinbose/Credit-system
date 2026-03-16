async function test() {
    try {
        const res = await fetch('http://localhost:5000/api/transactions/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                senderId: '64a1b2c3d4e5f6a7b8c9d0e2',
                receiverId: '64a1b2c3d4e5f6a7b8c9d0e1',
                sessionId: '64a1b2c3d4e5f6a7b8c9d0e1',
                amount: 10
            })
        });
        const data = await res.json();
        console.log("Status:", res.status);
        console.log("Error Message:", data.message);
    } catch (err) {
        console.error("Error:", err.message);
    }
}
test();
