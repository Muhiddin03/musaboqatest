import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, doc, setDoc, updateDoc, deleteDoc, getDoc, writeBatch } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDoXRxtSZa7i3iOq_YpjwBel1h4IaODXp8",
    authDomain: "musaboqateststeamplaz.firebaseapp.com",
    projectId: "musaboqateststeamplaz",
    storageBucket: "musaboqateststeamplaz.firebasestorage.app",
    messagingSenderId: "900327596568",
    appId: "1:900327596568:web:542b6ef3b65ffe1754d96d"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let curClass = "", tList = [], qIdx = 0, score = 0;

const getGrade = (name) => name.split('-')[0];

window.toggleSidebar = () => document.getElementById('admin-sidebar').classList.toggle('collapsed');
window.openLogin = () => document.getElementById('m-login').classList.add('active');
window.closeM = (id) => document.getElementById(id).classList.remove('active');
window.goHome = () => { document.getElementById('v-home').classList.remove('hidden'); document.getElementById('v-auth').classList.add('hidden'); };
window.closeRes = () => { document.getElementById('res-grid').classList.remove('hidden'); document.getElementById('res-detail').classList.add('hidden'); };

window.verifyAdmin = () => {
    if(document.getElementById('adm-pass').value === "1234") {
        document.getElementById('v-home').classList.add('hidden');
        document.getElementById('m-login').classList.remove('active');
        document.getElementById('admin-sidebar').classList.add('active');
        document.getElementById('t-classes').classList.add('active');
        document.getElementById('admin-login-btn').classList.add('hidden');
        loadData();
    } else alert("Parol noto'g'ri!");
};

window.switchTab = (id, el) => {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.side-item').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    el.classList.add('active');
    if(id === 't-results') loadResGrid();
};

async function loadData() {
    const sg = document.getElementById('st-grid');
    const ag = document.getElementById('adm-grid');
    const sel = document.getElementById('adm-sel-c');
    const snap = await getDocs(collection(db, "classes"));
    sg.innerHTML = ""; ag.innerHTML = ""; sel.innerHTML = "<option value=''>Sinf tanlang</option>";
    snap.forEach(d => {
        sg.innerHTML += `<div class="card" onclick="openAuth('${d.id}')"><h3>${d.id}</h3></div>`;
        ag.innerHTML += `<div class="card" style="display:flex; justify-content:space-between; align-items:center"><b>${d.id}</b><i class="ri-delete-bin-line icon-btn" onclick="delClass('${d.id}')" style="cursor:pointer; color:red"></i></div>`;
        sel.innerHTML += `<option value="${d.id}">${d.id}</option>`;
    });
}

window.addClass = async () => {
    const val = document.getElementById('new-c-input').value;
    if(!val) return;
    await setDoc(doc(db, "classes", val), { tests: [] });
    document.getElementById('new-c-input').value = ""; loadData();
};

window.delClass = async (id) => {
    if(confirm(id + " sinfi o'chirilsinmi?")) { await deleteDoc(doc(db, "classes", id)); loadData(); }
};

window.saveTest = async () => {
    const s = document.getElementById('adm-sel-c').value, q = document.getElementById('adm-q').value, a = document.getElementById('adm-a').value, w1 = document.getElementById('adm-w1').value, w2 = document.getElementById('adm-w2').value;
    if(!s || !q || !a) return alert("To'ldiring!");
    const snap = await getDoc(doc(db, "classes", s));
    let list = snap.data().tests || [];
    list.push({ q, a, o: [a, w1, w2] });
    await updateDoc(doc(db, "classes", s), { tests: list });
    document.getElementById('adm-q').value = ""; document.getElementById('adm-a').value = ""; document.getElementById('adm-w1').value = ""; document.getElementById('adm-w2').value = "";
    loadTTable();
};

window.loadTTable = async () => {
    const s = document.getElementById('adm-sel-c').value;
    const box = document.getElementById('adm-t-list');
    if(!s) return box.innerHTML = "";
    const snap = await getDoc(doc(db, "classes", s));
    box.innerHTML = "";
    (snap.data().tests || []).forEach((t, i) => {
        box.innerHTML += `
            <div class="test-item-row" style="background: white; padding: 15px; margin-bottom: 15px; border-radius: 12px; border: 1px solid #e2e8f0; position:relative;">
                <div class="test-content">
                    <b style="display:block; margin-bottom:5px; padding-right: 20px;">${i+1}. ${t.q}</b>
                    <span style="color: var(--primary); font-weight:bold;">Javob: ${t.a}</span>
                </div>
                <div class="delete-q-btn" onclick="delT('${i}')" title="Savolni o'chirish" style="position:absolute; top:10px; right:10px; cursor:pointer; ">
                    <i class="ri-close-line"></i>
                </div>
            </div>`;
    });
};

window.delT = async (idx) => {
    const s = document.getElementById('adm-sel-c').value, snap = await getDoc(doc(db, "classes", s));
    let list = snap.data().tests || [];
    list.splice(idx, 1);
    await updateDoc(doc(db, "classes", s), { tests: list });
    loadTTable();
};

window.delResult = async (id) => {
    if(confirm("Ushbu natijani o'chirib tashlamoqchimisiz?")) {
        try {
            await deleteDoc(doc(db, "results", id));
            const currentClass = document.getElementById('res-c-name').innerText.split(' ')[0];
            openRes(currentClass); 
        } catch (error) { alert("Xatolik!"); }
    }
};

window.openAuth = async (id) => {
    curClass = id; 
    const grade = getGrade(id); 
    const snap = await getDocs(collection(db, "classes")); 
    tList = [];
    
    snap.forEach(d => { 
        if(getGrade(d.id) === grade && d.data().tests?.length > 0) {
            // Savollarni nusxasini olamiz
            let allQuestions = [...d.data().tests];
            // SAVOLLARNI RANDOM (ARALASHTIRISH) QISMI:
            tList = allQuestions.sort(() => Math.random() - 0.5);
        } 
    });

    if(tList.length === 0) return alert(grade + "-sinflar uchun test yuklanmagan!");
    
    document.getElementById('sel-c-title').innerText = id; 
    document.getElementById('v-home').classList.add('hidden'); 
    document.getElementById('v-auth').classList.remove('hidden');
};

window.startQuiz = () => {
    if(!document.getElementById('st-name').value || !document.getElementById('st-team').value) return alert("To'ldiring!");
    document.getElementById('v-auth').classList.add('hidden'); document.getElementById('v-quiz').classList.remove('hidden');
    qIdx = 0; score = 0; renderQ();
};

function renderQ() {
    if(qIdx >= tList.length) return finish();
    const q = tList[qIdx]; document.getElementById('q-text').innerText = `${qIdx+1}. ${q.q}`;
    const box = document.getElementById('opt-box'); box.innerHTML = "";
    [...q.o].sort(() => Math.random() - 0.5).forEach(o => {
        const b = document.createElement('button'); b.className = "btn"; b.style.cssText = "background:white; border:2px solid #e2e8f0; width:100%; justify-content:flex-start; padding:15px;";
        b.innerText = o; b.onclick = () => { if(o === q.a) score++; qIdx++; renderQ(); }; box.appendChild(b);
    });
}

async function finish() {
    const team = document.getElementById('st-team').value, name = document.getElementById('st-name').value;
    document.getElementById('f-team').innerText = team; document.getElementById('f-score').innerText = score; document.getElementById('f-wrong').innerText = tList.length - score;
    document.getElementById('m-finish').classList.add('active');
    await addDoc(collection(db, "results"), { team, name, class: curClass, score, total: tList.length, time: new Date().toLocaleString() });
}

// --- NATIJALAR VA PDF ---
window.loadResGrid = async () => {
    const g = document.getElementById('res-grid'); const snap = await getDocs(collection(db, "classes")); g.innerHTML = "";
    snap.forEach(d => { g.innerHTML += `<div class="card" onclick="openRes('${d.id}')"><h3>${d.id}</h3></div>`; });
};

window.openRes = async (id) => {
    document.getElementById('res-grid').classList.add('hidden');
    document.getElementById('res-detail').classList.remove('hidden');
    document.getElementById('res-c-name').innerText = id + " Natijalari";
    
    // PDF Tugmasini bog'lash
    document.getElementById('pdf-single-btn').onclick = () => downloadSinglePDF(id);

    const tb = document.getElementById('res-tbody'); 
    tb.innerHTML = "<tr><td colspan='5' style='text-align:center'>Yuklanmoqda...</td></tr>";
    
    const snap = await getDocs(collection(db, "results"));
    tb.innerHTML = "";
    let hasData = false;
    snap.forEach(d => {
        const r = d.data();
        if(r.class === id) {
            hasData = true;
            tb.innerHTML += `
                <tr style="border-bottom:1px solid #eee">
                    <td style="padding:15px"><b>${r.team}</b></td>
                    <td style="padding:15px">${r.name}</td>
                    <td style="padding:15px"><b style="color:var(--primary)">${r.score} / ${r.total}</b></td>
                    <td style="padding:15px"><small>${r.time}</small></td>
                    <td style="padding:15px; text-align:right">
                        <button class="res-del-btn" onclick="delResult('${d.id}')"><i class="ri-delete-bin-line"></i></button>
                    </td>
                </tr>`;
        }
    });
    if(!hasData) tb.innerHTML = "<tr><td colspan='5' style='text-align:center; padding:20px'>Natija yo'q</td></tr>";
};

// 1. Alohida sinf uchun PDF (Amallarsiz)
window.downloadSinglePDF = async (className) => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const snap = await getDocs(collection(db, "results"));
    const rows = [];
    snap.forEach(d => {
        const r = d.data();
        if(r.class === className) rows.push([r.team, r.name, `${r.score}/${r.total}`, r.time]);
    });
    doc.text(className + " Sinf Natijalari", 14, 15);
    doc.autoTable({ head: [['Jamoa', 'Ism', 'Ball', 'Vaqt']], body: rows, startY: 20, theme: 'grid' });
    doc.save(`${className}_natijalari.pdf`);
};

// 2. Barcha natijalar PDF (Amallarsiz)
window.downloadAllResultsPDF = async () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const classesSnap = await getDocs(collection(db, "classes"));
    const resSnap = await getDocs(collection(db, "results"));
    const allResults = resSnap.docs.map(d => d.data());
    let y = 20;

    doc.setFontSize(18);
    doc.text("STEAM PLAZA - UMUMIY NATIJALAR", 14, y);
    y += 10;

    classesSnap.forEach(cDoc => {
        const cName = cDoc.id;
        const cData = allResults.filter(r => r.class === cName);
        if(cData.length > 0) {
            if (y > 250) { doc.addPage(); y = 20; }
            doc.setFontSize(14);
            doc.text(cName + " Natijalari", 14, y);
            const rows = cData.map(r => [r.team, r.name, `${r.score}/${r.total}`, r.time]);
            doc.autoTable({ head: [['Jamoa', 'Ism', 'Ball', 'Vaqt']], body: rows, startY: y + 2, theme: 'grid' });
            y = doc.lastAutoTable.finalY + 15;
        }
    });
    doc.save("barcha_natijalar.pdf");
};

window.clearDb = async () => {
    if(confirm("Hammasi o'chadi!")) {
        const b = writeBatch(db);
        (await getDocs(collection(db, "classes"))).forEach(d => b.delete(d.ref));
        (await getDocs(collection(db, "results"))).forEach(d => b.delete(d.ref));
        await b.commit(); location.reload();
    }
};

loadData();