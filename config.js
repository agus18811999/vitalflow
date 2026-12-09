// VitalFlow — public configuration only. Never put private API credentials here.
import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js';
import * as Auth from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';
import * as Store from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js';
export const CONFIG={firebase:{apiKey:'AIzaSyBZsLqdmrzHAfd3GBOig9qMVcUpynt26mM',authDomain:'vital-flow-43d1b.firebaseapp.com',projectId:'vital-flow-43d1b',storageBucket:'vital-flow-43d1b.firebasestorage.app',messagingSenderId:'545376991323',appId:'1:545376991323:web:14d6de645c4576f8e7677e'},appsScriptUrl:' https://script.google.com/macros/s/AKfycbzG3yboAIu1eic4IwcK908otyL6EIyBvMTQZomi6bLaY8zgO8urS5YJvaJjwdLliFkj/exec',debug:true,timeout:15000,readLimit:100,googleSignIn:false,storageEnabled:false,locale:'id-ID',units:'metric'};
export {Auth,Store};
export const configured=!CONFIG.firebase.apiKey.startsWith('YOUR_')&&!CONFIG.firebase.projectId.startsWith('YOUR_');
export const app=configured?initializeApp(CONFIG.firebase):null;
export const auth=app?Auth.getAuth(app):null;
export const db=app?Store.initializeFirestore(app,{localCache:Store.memoryLocalCache()}):null;
export function log(type,meta={}){if(CONFIG.debug)console.info(`[VitalFlow:${type}]`,meta)}
export function errorText(e){const c=e?.code||'';return ({'auth/invalid-credential':'Email atau kata sandi tidak sesuai.','auth/email-already-in-use':'Email telah digunakan.','auth/weak-password':'Gunakan kata sandi yang lebih kuat.','auth/invalid-email':'Alamat email tidak valid.','auth/too-many-requests':'Terlalu banyak percobaan. Coba lagi nanti.','auth/network-request-failed':'Koneksi autentikasi gagal.','auth/requires-recent-login':'Masuk ulang untuk tindakan sensitif.','permission-denied':'Akses ditolak. Periksa aturan Firebase.','unavailable':'Layanan belum tersedia.'})[c]|| (e?.safeMessage || 'Operasi gagal. Periksa konfigurasi atau koneksi dan coba lagi.');}
export function failure(message){const e=new Error(message);e.safeMessage=message;return e}
export const waitAuth=()=>new Promise((resolve,reject)=>{if(!auth){reject(failure('Isi konfigurasi Firebase di config.js terlebih dahulu.'));return}const off=Auth.onAuthStateChanged(auth,u=>{off();resolve(u)},reject)});
export async function refreshVerification(user){await Auth.reload(user);await Auth.getIdToken(user,true);return user.emailVerified;}
export async function api(action,payload={},retry=1){if(!CONFIG.appsScriptUrl)throw failure('Apps Script belum dikonfigurasi.');if(!auth?.currentUser)throw failure('Silakan masuk kembali.');const start=performance.now();const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),CONFIG.timeout);try{const token=await Auth.getIdToken(auth.currentUser);const res=await fetch(CONFIG.appsScriptUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action,payload,token}),redirect:'follow',credentials:'omit',signal:controller.signal});if(!res.ok)throw failure('Backend tidak tersedia.');const data=await res.json();if(!data.ok)throw failure(data.error?.message||'Permintaan gagal.');return data.data}catch(e){if(retry>0&&['food.search','food.barcode','status'].includes(action)&&e instanceof TypeError)return api(action,payload,retry-1);if(e.name==='AbortError')throw failure('Backend melewati batas waktu.');throw e}finally{clearTimeout(timer);log('API',{action,ms:Math.round(performance.now()-start)})}}
export const localDate=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const num=v=>Number.isFinite(Number(v))?Number(v):0;
export const fmt=(v,d=1)=>Number(v).toLocaleString(CONFIG.locale,{maximumFractionDigits:d});
export const collections=['settings','healthProfile','workouts','workoutPrograms','customExercises','foodEntries','customFoods','mealPlans','recipes','groceryLists','hydrationEntries','sleepEntries','recoveryEntries','bodyMeasurements','habits','habitLogs','goals','journalEntries','plannerActivities','notifications','bookmarks'];
export function userCollection(name){if(!auth?.currentUser||!collections.includes(name))throw failure('Akses koleksi tidak valid.');return Store.collection(db,'users',auth.currentUser.uid,name)}
export const iconRefresh=()=>window.lucide?.createIcons();
window.addEventListener('error',e=>log('ERROR',{type:e.error?.name||'Error'}));window.addEventListener('unhandledrejection',e=>log('ERROR',{type:e.reason?.code||e.reason?.name||'PromiseError'}));
