import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyDz8tvf4KgFiDyFdcwgMXv5BNrg46o_BmI",
    authDomain: "creative-studio-f6cca.firebaseapp.com",
    databaseURL: "https://creative-studio-f6cca-default-rtdb.firebaseio.com",
    projectId: "creative-studio-f6cca",
    storageBucket: "creative-studio-f6cca.firebasestorage.app",
    appId: "1:490048012192:web:bbce75db84e981745c6ec5"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

window.onload = () => {
    const id = localStorage.getItem('cre_id');
    if (id) showDashboard(id);
};

document.getElementById('creatorLoginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('sysID').value.trim();
    localStorage.setItem('cre_id', id);
    localStorage.setItem('cre_biz', document.getElementById('bizName').value);
    showDashboard(id);
});

function showDashboard(id) {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('app-header').style.display = 'block';
    document.getElementById('dashboard-screen').style.display = 'block';
    document.getElementById('user-biz').innerText = localStorage.getItem('cre_biz');
    document.getElementById('user-id').innerText = id;
    loadInbox(id);
}

function loadInbox(id) {
    const grid = document.getElementById('project-grid');
    const status = document.getElementById('status-indicator');
    onValue(ref(db, `requests/${id}`), (snap) => {
        const data = snap.val();
        grid.innerHTML = '';
        if (data) {
            status.style.display = 'none';
            Object.entries(data).reverse().forEach(([key, val]) => {
                const card = document.createElement('div');
                card.className = 'project-card';
                card.innerHTML = `
                    <img src="${val.image_url}" class="project-img">
                    <div class="card-info">
                        <h3>${val.fullName || 'New Client'}</h3>
                        <p><strong>Service:</strong> ${val.serviceType}</p>
                    </div>
                `;
                card.onclick = () => openPage2(val);
                grid.appendChild(card);
            });
        } else {
            status.innerText = "Waiting for new requests...";
        }
    });
}

function openPage2(p) {
    const modal = document.getElementById('project-modal');
    const bg = document.getElementById('modal-blur-bg');
    bg.style.backgroundImage = `url('${p.image_url}')`;

    document.getElementById('modal-data').innerHTML = `
        <button class="return-btn" id="backBtn">← Back to Dashboard</button>
        
        <div class="glass-header">
            <h1>${p.phone || 'NO PHONE'}</h1>
            <p>Preferred Contact: ${p.paymentMethod || 'Direct'}</p>
        </div>

        <div class="info-scroller">
            <div class="info-card">
                <h3 class="gold-text">CLIENT IDENTITY</h3>
                <p><strong>Name:</strong> ${p.fullName}</p>
                <p><strong>Company:</strong> ${p.company || 'Private Client'}</p>
                <p><strong>Email:</strong> ${p.email}</p>
                <p><strong>Location:</strong> ${p.location}</p>
            </div>

            <div class="info-card">
                <h3 class="gold-text">PROJECT SCOPE</h3>
                <p><strong>Service:</strong> ${p.serviceType}</p>
                <p><strong>Package:</strong> ${p.package}</p>
                <p><strong>Budget:</strong> <span class="gold-text">${p.budget}</span></p>
            </div>

            <div class="info-card">
                <h3 class="gold-text">MAIN DESCRIPTION</h3>
                <div class="formatted-text">${p.notes}</div>
            </div>

            <div class="info-card">
                <h3 class="gold-text">EXTRA REQUIREMENTS</h3>
                <div class="formatted-text">${p.extra || 'No extra requirements provided.'}</div>
            </div>

            <div class="info-card center">
                <h3 class="gold-text">REFERENCE ASSET</h3>
                <img src="${p.image_url}" class="final-img">
            </div>
        </div>
    `;
    modal.style.display = 'block';

    // Back Button Logic
    document.getElementById('backBtn').onclick = () => {
        modal.style.display = 'none';
    };
}

window.logout = () => { localStorage.clear(); location.reload(); };