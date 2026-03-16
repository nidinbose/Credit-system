const mongoose = require('mongoose');

async function testAll() {
    try {
        const baseUrl = 'http://localhost:5000/api';

        // Connect to DB directly to fetch users since there is no standard login in mock
        await mongoose.connect('mongodb://127.0.0.1:27017/live-session-platform');
        const User = require('./models/User');
        const Session = require('./models/Session');

        // Cleanup any active sessions for clean test state
        await Session.updateMany({}, { status: 'inactive' });

        const host = await User.findOne({ role: 'host' });
        const viewer = await User.findOne({ role: 'viewer' });

        console.log(`\n--- TEST ENVIRONMENT ---`);
        console.log(`Host: ${host.username} (${host._id}) - Credits: ${host.credits}`);
        console.log(`Viewer: ${viewer.username} (${viewer._id}) - Credits: ${viewer.credits}`);

        let sessionId;

        console.log(`\n--- 1. Session Management & 5. Data Integrity ---`);
        console.log(`[TEST] Starting a live session...`);
        let res = await fetch(`${baseUrl}/sessions/start`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ hostId: host._id })
        });
        let data = await res.json();
        if (res.status === 201) {
            console.log(`✅ Success: Session started. ID: ${data.session._id}`);
            sessionId = data.session._id;
        } else throw new Error(data.message);

        console.log(`[TEST] Attempting to start a SECOND live session for the same host...`);
        res = await fetch(`${baseUrl}/sessions/start`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ hostId: host._id })
        });
        data = await res.json();
        if (res.status === 400) {
            console.log(`✅ Success: Prevented multiple active sessions. (${data.message})`);
        } else throw new Error("Failed to prevent multiple sessions.");

        console.log(`\n--- 2. User Participation ---`);
        console.log(`[TEST] Viewer joining session...`);
        res = await fetch(`${baseUrl}/sessions/${sessionId}/join`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: viewer._id })
        });
        data = await res.json();
        if (res.status === 200) console.log(`✅ Success: Viewer joined.`);
        else throw new Error(data.message);

        console.log(`[TEST] Fetching active viewers...`);
        res = await fetch(`${baseUrl}/sessions/${sessionId}/active-viewers`);
        data = await res.json();
        if (res.status === 200 && data.activeViewers.length > 0) {
            console.log(`✅ Success: Active viewers tracked. Count: ${data.activeViewers.length}`);
        } else throw new Error("Failed to track viewers.");

        console.log(`\n--- 3. Virtual Credit System & 5. Data Integrity ---`);
        console.log(`[TEST] Attempting to send MORE credits than balance...`);
        res = await fetch(`${baseUrl}/transactions/send`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ senderId: viewer._id, receiverId: host._id, sessionId, amount: 999999 })
        });
        data = await res.json();
        if (res.status === 400) {
            console.log(`✅ Success: Prevented overdraft. (${data.message})`);
        } else throw new Error("Failed to prevent overdraft.");

        const sendAmt = 15;
        console.log(`[TEST] Sending valid credits (${sendAmt})...`);
        res = await fetch(`${baseUrl}/transactions/send`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ senderId: viewer._id, receiverId: host._id, sessionId, amount: sendAmt })
        });
        data = await res.json();
        if (res.status === 200 && data.transaction) {
            console.log(`✅ Success: Credits deducted and received. Transaction ID: ${data.transaction._id}`);
        } else throw new Error(data.message);

        console.log(`\n--- 4. Session Statistics ---`);
        console.log(`[TEST] Fetching session stats...`);
        res = await fetch(`${baseUrl}/sessions/${sessionId}/stats`);
        data = await res.json();
        if (res.status === 200) {
            console.log(`✅ Success: Session total view count: ${data.session.totalViewers}, Total Credits: ${data.session.totalCredits}`);
            if (data.session.totalCredits !== sendAmt) throw new Error("Credits not aggregated correctly in session.");
        } else throw new Error(data.message);

        console.log(`\n--- 1. Session Management (End) ---`);
        console.log(`[TEST] Ending session...`);
        res = await fetch(`${baseUrl}/sessions/${sessionId}/end`, { method: 'POST' });
        data = await res.json();
        if (res.status === 200) {
            console.log(`✅ Success: Session ended. Status: ${data.session.status}, Duration: ${data.session.duration}s`);
        } else throw new Error(data.message);

        console.log(`\n🎉 ALL TESTS PASSED SUCCESSFULLY! 🎉\n`);
        process.exit(0);

    } catch (err) {
        console.error(`\n❌ TEST FAILED: ${err.message}\n`);
        process.exit(1);
    }
}

testAll();
