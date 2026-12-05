// Firebase connection
// Firebase connection
import { auth, db, storage } from "./firebase.js";

// Firebase Authentication
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

// Firestore Database
import {
  doc,
  setDoc,
  getDoc,
  addDoc,
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

// Firebase Storage
import {
  ref,
  uploadBytes,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-storage.js";

// Firebase Authentication functions
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";
const DB = "roadforce_demo_v1";
const NOTIFS = "roadforce_notifications_v1";

// Firebase login ke baad current user yahan rahega
let session = null;
const seed=[
 {id:"RF-241108",user:"Demo Citizen",email:"citizen@example.com",category:"Pothole",priority:"High",location:"Model Town, Main Road, Ludhiana",description:"Large pothole near the market entrance. It may affect two-wheelers and passing traffic.",lat:"",lng:"",image:"https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=600&q=75",status:"In Progress",team:"North Road Crew",note:"Repair inspection scheduled.",date:"2026-11-12"},
 {id:"RF-241107",user:"Demo Citizen",email:"citizen@example.com",category:"Road cracks",priority:"Medium",location:"Civil Lines, Park Street, Ludhiana",description:"Cracks have appeared along the road edge. Please inspect the surface.",lat:"",lng:"",image:"",status:"Under Review",team:"Unassigned",note:"",date:"2026-11-11"},
 {id:"RF-241106",user:"Demo Citizen",email:"citizen@example.com",category:"Waterlogging",priority:"Critical",location:"Ferozepur Road, Bus Stop, Ludhiana",description:"Water remains on the road after rain and makes the area difficult to cross.",lat:"",lng:"",image:"https://images.unsplash.com/photo-1433863448220-78aaa064ff47?auto=format&fit=crop&w=600&q=75",status:"Resolved",team:"Drainage Team A",note:"Drain cleared and road checked.",date:"2026-11-08"}
];
let reports = read(DB, seed);
let notifications = read(NOTIFS, []);
let isSignup = false;
let selectedImage = "";
function read(key,fallback){try{const v=localStorage.getItem(key);return v?JSON.parse(v):fallback}catch{return fallback}}
function save() {
  try {
    localStorage.setItem(DB, JSON.stringify(reports));
    localStorage.setItem(NOTIFS, JSON.stringify(notifications));
    return true;
  } catch (error) {
    console.error("Storage error:", error);
    return false;
  }
}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function cls(v){return String(v).replace(/\s+/g,"-")}
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2800)}
function isAdmin(){return session?.role==="admin"}
function currentUser(){return session?.email||""}
function addNotification(title,message){notifications.unshift({id:Date.now(),title,message,date:new Date().toLocaleString(),read:false});notifications=notifications.slice(0,30);save();renderNotificationDot()}
function renderNotificationDot(){document.getElementById("notificationDot").style.display=notifications.some(n=>!n.read)?"block":"none"}
function renderAuth(){const b=document.getElementById("authButton");b.textContent=session?`Hi, ${session.name.split(" ")[0]} · Logout`:"Login / Sign up";document.getElementById("adminGate").hidden=isAdmin();document.getElementById("adminWorkspace").hidden=!isAdmin();if(isAdmin())renderAdmin()}
function updateMetrics(){document.getElementById("metricTotal").textContent=reports.length;document.getElementById("metricOpen").textContent=reports.filter(r=>!["Resolved","Rejected"].includes(r.status)).length;document.getElementById("metricResolved").textContent=reports.filter(r=>r.status==="Resolved").length;document.getElementById("metricUrgent").textContent=reports.filter(r=>["Critical","High"].includes(r.priority)&&!["Resolved","Rejected"].includes(r.status)).length}
function renderTable(){const q=document.getElementById("searchReports").value.toLowerCase(),s=document.getElementById("statusFilter").value,p=document.getElementById("priorityFilter").value;const list=reports.filter(r=>(s==="All"||r.status===s)&&(p==="All"||r.priority===p)&&[r.id,r.location,r.category,r.description].join(" ").toLowerCase().includes(q));document.getElementById("reportsTable").innerHTML=list.map(r=>`<tr><td><span class="id-cell">${esc(r.id)}</span><span class="cell-sub">${esc(r.category)}</span></td><td><span class="cell-title">${esc(r.location)}</span><span class="cell-sub">${esc(r.description.slice(0,55))}${r.description.length>55?"…":""}</span></td><td><span class="priority priority-${cls(r.priority)}">${esc(r.priority)}</span></td><td><span class="status status-${cls(r.status)}">${esc(r.status)}</span></td><td>${esc(r.team||"Unassigned")}</td><td>${esc(r.date)}</td><td><button class="table-action" data-detail="${esc(r.id)}">View details</button></td></tr>`).join("");document.getElementById("tableEmpty").hidden=list.length>0;document.querySelectorAll("[data-detail]").forEach(b=>b.addEventListener("click",()=>showDetails(b.dataset.detail)));updateMetrics()}
function renderAdmin(){const body=document.getElementById("adminTable");body.innerHTML=reports.map(r=>`<tr data-admin-row="${esc(r.id)}"><td><span class="id-cell">${esc(r.id)}</span><span class="cell-sub">${esc(r.category)} · ${esc(r.location)}</span><input class="admin-note" data-note="${esc(r.id)}" placeholder="Internal note" value="${esc(r.note||"")}"></td><td><select data-priority="${esc(r.id)}">${["Critical","High","Medium","Low"].map(v=>`<option ${r.priority===v?"selected":""}>${v}</option>`).join("")}</select></td><td><select data-team="${esc(r.id)}">${["Unassigned","North Road Crew","South Road Crew","Pothole Repair Unit","Drainage Team A","Road Maintenance Team B","Inspection Team"].map(v=>`<option ${r.team===v?"selected":""}>${v}</option>`).join("")}</select></td><td><select data-status="${esc(r.id)}">${["Reported","Under Review","Assigned","In Progress","Resolved","Rejected"].map(v=>`<option ${r.status===v?"selected":""}>${v}</option>`).join("")}</select></td><td><button class="save-row" data-save="${esc(r.id)}">Save</button></td></tr>`).join("");document.getElementById("adminEmpty").hidden=reports.length>0;document.querySelectorAll("[data-save]").forEach(b=>b.addEventListener("click",()=>saveAdminRow(b.dataset.save)))}
function saveAdminRow(id){const r=reports.find(x=>x.id===id);if(!r)return;const oldStatus=r.status;r.priority=document.querySelector(`[data-priority="${id}"]`).value;r.team=document.querySelector(`[data-team="${id}"]`).value;r.status=document.querySelector(`[data-status="${id}"]`).value;r.note=document.querySelector(`[data-note="${id}"]`).value.trim();if(r.status==="Assigned"&&r.team==="Unassigned"){toast("Please assign a maintenance team first.");return}if(!save()){toast("Could not save. Browser storage may be full.");return}if(oldStatus!==r.status)addNotification("Report status updated",`${id} is now ${r.status}.`);else addNotification("Report details updated",`${id} priority/team information was updated.`);renderTable();renderAdmin();toast("Report "+id+" updated successfully.")}
function showDetails(id){const r=reports.find(x=>x.id===id);if(!r)return;document.getElementById("detailContent").innerHTML=`<button type="button" class="modal-close" data-close="detailDialog">×</button><div class="kicker">REPORT DETAILS</div><h2>${esc(r.id)}</h2>${r.image?`<img src="${esc(r.image)}" alt="Road issue photo" style="width:100%;height:150px;object-fit:cover;border-radius:9px;margin:15px 0">`:""}<div class="track-card" style="margin-top:16px"><div class="track-detail"><small>Issue</small><b>${esc(r.category)}</b></div><div class="track-detail"><small>Priority</small><b>${esc(r.priority)}</b></div><div class="track-detail"><small>Status</small><b>${esc(r.status)}</b></div><div class="track-detail"><small>Team</small><b>${esc(r.team||"Unassigned")}</b></div><div class="track-detail" style="grid-column:1/-1"><small>Location</small><b>${esc(r.location)}</b></div><div class="track-detail"><small>Reported by</small><b>${esc(r.user)}</b></div><div class="track-detail"><small>Date</small><b>${esc(r.date)}</b></div>${r.lat?`<div class="track-detail" style="grid-column:1/-1"><small>GPS coordinates</small><b>${esc(r.lat)}, ${esc(r.lng)}</b></div>`:""}</div><p class="track-description">${esc(r.description)}</p><p class="track-description"><b>Authority note:</b> ${esc(r.note||"No update added yet.")}</p>`;document.getElementById("detailDialog").showModal()}
function trackReport(){const id=document.getElementById("trackInput").value.trim().toUpperCase(),r=reports.find(x=>x.id.toUpperCase()===id);const out=document.getElementById("trackResult");if(!id){out.innerHTML='<p class="track-description">Please enter a report ID.</p>';return}if(!r){out.innerHTML='<span class="track-placeholder">?</span><p>No report found with ID <b>'+esc(id)+'</b>. Check the ID and try again.</p>';return}out.innerHTML=`<div class="track-card"><div class="track-detail"><small>Report ID</small><b>${esc(r.id)}</b></div><div class="track-detail"><small>Status</small><b>${esc(r.status)}</b></div><div class="track-detail"><small>Priority</small><b>${esc(r.priority)}</b></div><div class="track-detail"><small>Assigned team</small><b>${esc(r.team||"Unassigned")}</b></div><div class="track-detail" style="grid-column:1/-1"><small>Location</small><b>${esc(r.location)}</b></div><p class="track-description">${esc(r.description)}<br><br><b>Latest authority update:</b> ${esc(r.note||"Your report has been received. Updates will appear here.")}</p></div>`}
function authDialog(){document.getElementById("authError").textContent="";document.getElementById("authDialog").showModal()}
function setAuthMode(signup){isSignup=signup;document.getElementById("authTitle").textContent=signup?"Create your account.":"Welcome back.";document.getElementById("authSubtitle").textContent=signup?"Register as a citizen to submit and track reports.":"Login to access your RoadForce account.";document.getElementById("nameField").hidden=!signup;document.querySelector('#nameField input').required=signup;document.getElementById("authSubmit").textContent=signup?"Create account":"Login";document.getElementById("authSwitch").textContent=signup?"Already registered? Login":"New here? Create an account"}

document.getElementById("authForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const f = e.currentTarget;
  const email = f.elements.email.value.trim().toLowerCase();
  const password = f.elements.password.value;
  const errorBox = document.getElementById("authError");

  errorBox.textContent = "";

  try {
    let credential;

    if (isSignup) {
      const name = f.elements.name.value.trim();

      if (!name) {
        errorBox.textContent = "Please enter your name.";
        return;
      }

      // Create a new Firebase account
      credential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // Save user's name in Firebase profile
      await updateProfile(credential.user, {
        displayName: name
      });
      // Save user profile in Firestore
await setDoc(doc(db, "users", credential.user.uid), {
  uid: credential.user.uid,
  name: name,
  email: email,
  role: "citizen",
  createdAt: serverTimestamp()
});

      addNotification(
        "Welcome to RoadForce",
        "Your citizen account has been created."
      );

    } else {
      // Login using Firebase Authentication
      credential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
    }

    const user = credential.user;

    session = {
      uid: user.uid,
      name: user.displayName || email.split("@")[0],
      email: user.email,
      role: "citizen"
    };

    f.reset();
    document.getElementById("authDialog").close();

    renderAuth();
    toast("Welcome, " + session.name + "!");

  } catch (error) {
    console.error("Authentication error:", error);

    const messages = {
      "auth/email-already-in-use": "This email is already registered.",
      "auth/invalid-email": "Please enter a valid email.",
      "auth/weak-password": "Password must be at least 6 characters.",
      "auth/invalid-credential": "Incorrect email or password.",
      "auth/network-request-failed": "Check your internet connection."
    };

    errorBox.textContent =
      messages[error.code] || "Something went wrong. Please try again.";
  }
});
document.getElementById("authSwitch").addEventListener("click",()=>setAuthMode(!isSignup));
document.getElementById("authButton").addEventListener("click", async () => {
  if (auth.currentUser) {
    try {
      await signOut(auth);
      toast("You have logged out.");
    } catch (error) {
      console.error(error);
      toast("Logout failed. Please try again.");
    }
  } else {
    setAuthMode(false);
    authDialog();
  }
}); 

// ========================================
// ROADFORCE - FIREBASE REPORT SUBMISSION
// ========================================

document.getElementById("reportForm").addEventListener("submit", async (e) => {

  e.preventDefault();

  // Check whether user is logged in
  if (!session || !auth.currentUser) {
    toast("Please login before reporting.");
    setAuthMode(false);
    authDialog();
    return;
  }

  const form = e.currentTarget;
  const data = new FormData(form);
  const file = form.elements.photo.files[0];

  // Check image format and size
  if (file && (!file.type.startsWith("image/") || file.size > 1.5 * 1024 * 1024)) {
    toast("Choose an image under 1.5 MB.");
    return;
  }

  try {

    // 1. Generate unique complaint ID
    const id = "RF-" +
      Date.now().toString(36).toUpperCase() +
      "-" +
      Math.random().toString(36).slice(2, 6).toUpperCase();

    // 2. Upload image to Firebase Storage
    let image = "";

    if (file) {

      const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

      const imageRef = ref(
        storage,
        `reports/${session.uid}/${id}_${safeFileName}`
      );

      await uploadBytes(imageRef, file, {
        contentType: file.type
      });

      // Get uploaded image URL
      image = await getDownloadURL(imageRef);
    }

    // 3. Prepare report information
    const report = {
      id: id,

      createdBy: session.uid,

      user: session.name,
      email: session.email,

      category: data.get("category"),
      priority: data.get("priority"),

      location: data.get("location").trim(),
      description: data.get("description").trim(),

      lat: data.get("latitude") || "",
      lng: data.get("longitude") || "",

      image: image,

      status: "Reported",
      team: "Unassigned",
      note: "",

      date: new Date().toISOString().slice(0, 10)
    };

    // 4. Save report in Cloud Firestore
    await addDoc(collection(db, "reports"), {
      ...report,
      createdAt: serverTimestamp()
    });

    // 5. Update temporary page data
    reports.unshift(report);

    addNotification(
      "Report submitted",
      `Your complaint ${id} has been received.`
    );

    // 6. Reset form
    form.reset();

    selectedImage = "";

    document.getElementById("imagePreviewWrap").hidden = true;

    document.getElementById("locationStatus").textContent =
      "Location permission is requested only when you click.";

    document.getElementById("mapCoords").textContent =
      "GPS NOT CAPTURED";

    // 7. Refresh dashboard
    renderTable();
    renderAuth();

    // 8. Show complaint ID
    toast("Report submitted! Your ID is " + id);

    document.getElementById("trackInput").value = id;

    trackReport();

    document.getElementById("track").scrollIntoView({
      behavior: "smooth"
    });

  } catch (error) {

    console.error("Report submission error:", error);

    toast(
      "Report could not be submitted: " +
      (error.code || error.message)
    );

  }

});
document.getElementById("locateBtn").addEventListener("click",()=>{const status=document.getElementById("locationStatus");if(!navigator.geolocation){status.textContent="Geolocation is not supported by this browser.";return}status.textContent="Requesting location permission…";navigator.geolocation.getCurrentPosition(pos=>{const lat=pos.coords.latitude.toFixed(6),lng=pos.coords.longitude.toFixed(6);document.querySelector('[name=latitude]').value=lat;document.querySelector('[name=longitude]').value=lng;status.textContent="GPS location captured successfully.";document.getElementById("mapCoords").textContent=lat+" , "+lng},err=>{status.textContent=err.code===1?"Location permission denied. Enter the address manually.":"Could not get location. Enter the address manually."},{enableHighAccuracy:true,timeout:10000})});
document.querySelector('[name=photo]').addEventListener("change",e=>{const file=e.target.files[0];if(!file){selectedImage="";document.getElementById("imagePreviewWrap").hidden=true;return}if(!file.type.startsWith("image/")||file.size>1.5*1024*1024){toast("Choose an image under 1.5 MB.");e.target.value="";return}const reader=new FileReader();reader.onload=()=>{selectedImage=reader.result;document.getElementById("imagePreview").src=selectedImage;document.getElementById("imagePreviewWrap").hidden=false};reader.readAsDataURL(file)});
document.getElementById("removeImage").addEventListener("click",()=>{selectedImage="";document.querySelector('[name=photo]').value="";document.getElementById("imagePreviewWrap").hidden=true});
document.getElementById("trackButton").addEventListener("click",trackReport);document.getElementById("trackInput").addEventListener("keydown",e=>{if(e.key==="Enter")trackReport()});
["searchReports","statusFilter","priorityFilter"].forEach(id=>document.getElementById(id).addEventListener(id==="searchReports"?"input":"change",renderTable));
document.getElementById("exportBtn").addEventListener("click",()=>{if(!isAdmin()){toast("Admin login is required to export the report register.");return}const cols=["id","user","email","category","priority","location","description","lat","lng","status","team","note","date"];const csv=[cols.join(","),...reports.map(r=>cols.map(k=>'"'+String(r[k]??"").replace(/"/g,'""')+'"').join(","))].join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="roadforce-reports.csv";a.click();URL.revokeObjectURL(a.href);toast("CSV report register exported.")});
document.getElementById("notificationBtn").addEventListener("click",()=>{document.getElementById("notificationList").innerHTML=notifications.length?notifications.map(n=>`<div class="notification-item"><b>${esc(n.title)}</b><p>${esc(n.message)}</p><small>${esc(n.date)}</small></div>`).join(""):'<p class="modal-subtitle">No notifications yet.</p>';notifications.forEach(n=>n.read=true);save();renderNotificationDot();document.getElementById("notificationDialog").showModal()});
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>document.getElementById(b.dataset.close).close()));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>document.getElementById(b.dataset.go).scrollIntoView({behavior:"smooth"})));
document.getElementById("headerReport").addEventListener("click",()=>document.getElementById("report").scrollIntoView({behavior:"smooth"}));
document.getElementById("mobileMenu").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>{document.getElementById("mainNav").classList.remove("open");document.querySelectorAll(".nav-link").forEach(x=>x.classList.toggle("active",x===a))}));
renderTable();renderAuth();renderNotificationDot();setAuthMode(false);
// Check Firebase login status whenever the page loads
onAuthStateChanged(auth, (user) => {
  session = user ? {
    uid: user.uid,
    name: user.displayName || user.email.split("@")[0],
    email: user.email,
    role: "citizen"
  } : null;

  renderAuth();
});