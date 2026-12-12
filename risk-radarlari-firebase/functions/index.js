const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore,Timestamp}=require('firebase-admin/firestore');
const {createHash}=require('node:crypto');
initializeApp();
exports.riskRadarPresence=onCall({
 region:'europe-west1',
 enforceAppCheck:true,
 cors:['https://sev84.github.io'],
 maxInstances:2
},async request=>{
 if(!request.auth) throw new HttpsError('unauthenticated','Oturum gerekli.');
 const action=request.data?.action;
 if(!['join','leave'].includes(action))throw new HttpsError('invalid-argument','Geçersiz işlem.');
 const db=getFirestore();
 const collection=db.collection('riskRadarPresence');
 const key=createHash('sha256').update('risk-radarlari:'+request.auth.uid).digest('hex');
 const ref=collection.doc(key);
 if(action==='leave'){await ref.delete();return {joined:false};}
 const now=Date.now();
 await db.runTransaction(async tx=>{
  const last=await tx.get(ref);
  if(last.exists && last.get('expiresAt').toMillis()>now+90000)return;
  tx.set(ref,{expiresAt:Timestamp.fromMillis(now+120000)});
 });
 const result=await collection.where('expiresAt','>',Timestamp.now()).count().get();
 return {count:result.data().count>=3?result.data().count:null};
});
