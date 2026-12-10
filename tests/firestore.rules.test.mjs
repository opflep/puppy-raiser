// Security rules tests. Run with: npm run test:rules  (needs Java for the Firestore emulator)
import { readFileSync } from 'node:fs';
import { test, before, after, beforeEach } from 'node:test';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, arrayUnion, Timestamp } from 'firebase/firestore';

let env;
const HH = 'hh_alice0000000001';
const CODE = 'ABC234';
const days = (n) => Timestamp.fromMillis(Date.now() + n * 86400000);

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-puppy-raiser',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8085 }
  });
});
after(async () => env.cleanup());

const db = (uid) => env.authenticatedContext(uid).firestore();

// Alice sets up her household exactly the way the app does.
beforeEach(async () => {
  await env.clearFirestore();
  const a = db('alice');
  await setDoc(doc(a, 'households', HH), { id: HH, ownerUid: 'alice', members: ['alice'], memberEmails: ['alice@example.com'], joinCode: null, contacts: {} });
  await setDoc(doc(a, 'joinCodes', CODE), { householdId: HH, createdBy: 'alice', createdAt: Timestamp.now(), expiresAt: days(7) });
  await updateDoc(doc(a, 'households', HH), { joinCode: CODE, joinCodeExpiresAt: days(7) });
  await setDoc(doc(a, 'households', HH, 'dogs', 'dog_1'), { id: 'dog_1', householdId: HH, profile: { name: 'Sunny' } });
  await setDoc(doc(a, 'users', 'alice'), { householdId: HH, activeDogId: 'dog_1' });
});

const join = (uid, code, extra = {}) => updateDoc(doc(db(uid), 'households', HH), {
  members: arrayUnion(uid), memberEmails: arrayUnion('Guest'), joinedWithCode: code, updatedAt: 'now', ...extra
});

test('owner can read and write own household and dogs', async () => {
  await assertSucceeds(getDoc(doc(db('alice'), 'households', HH)));
  await assertSucceeds(getDocs(collection(db('alice'), 'households', HH, 'dogs')));
  await assertSucceeds(updateDoc(doc(db('alice'), 'households', HH, 'dogs', 'dog_1'), { notes: 'hi' }));
});

test('outsider cannot read, list or write another household', async () => {
  const m = db('mallory');
  await assertFails(getDoc(doc(m, 'households', HH)));
  await assertFails(getDocs(collection(m, 'households')));
  await assertFails(getDocs(collection(m, 'households', HH, 'dogs')));
  await assertFails(getDoc(doc(m, 'households', HH, 'dogs', 'dog_1')));
  await assertFails(setDoc(doc(m, 'households', HH, 'dogs', 'dog_x'), { id: 'dog_x', householdId: HH }));
  await assertFails(updateDoc(doc(m, 'households', HH), { name: 'pwned' }));
  await assertFails(getDoc(doc(m, 'users', 'alice')));
});

test('unauthenticated users get nothing', async () => {
  const u = env.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(u, 'households', HH)));
  await assertFails(getDoc(doc(u, 'joinCodes', CODE)));
});

test('join codes: get by exact code only, never listed', async () => {
  await assertSucceeds(getDoc(doc(db('bob'), 'joinCodes', CODE)));
  await assertFails(getDocs(collection(db('bob'), 'joinCodes')));
});

test('co-raiser joins with a valid code and then syncs', async () => {
  await assertSucceeds(join('bob', CODE));
  await assertSucceeds(getDocs(collection(db('bob'), 'households', HH, 'dogs')));
  await assertSucceeds(updateDoc(doc(db('bob'), 'households', HH, 'dogs', 'dog_1'), { notes: 'from bob' }));
});

test('join is refused without a valid code', async () => {
  await assertFails(join('mallory', 'ZZZ999'));                     // unknown code
  await assertFails(updateDoc(doc(db('mallory'), 'households', HH), { members: arrayUnion('mallory') })); // no code
  // A code that belongs to a different household
  const hh2 = 'hh_mallory000000001';
  await setDoc(doc(db('mallory'), 'households', hh2), { id: hh2, ownerUid: 'mallory', members: ['mallory'] });
  await setDoc(doc(db('mallory'), 'joinCodes', 'MAL234'), { householdId: hh2, createdBy: 'mallory', createdAt: Timestamp.now(), expiresAt: days(7) });
  await assertFails(join('mallory', 'MAL234'));
});

test('expired codes cannot be used', async () => {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await updateDoc(doc(ctx.firestore(), 'joinCodes', CODE), { expiresAt: days(-1) });
  });
  await assertFails(join('bob', CODE));
});

test('joiner may only add themselves, and nothing else', async () => {
  await assertFails(updateDoc(doc(db('mallory'), 'households', HH), { members: ['alice', 'eve'], joinedWithCode: CODE }));
  await assertFails(updateDoc(doc(db('mallory'), 'households', HH), { members: ['mallory'], joinedWithCode: CODE })); // drop alice
  await assertFails(join('mallory', CODE, { name: 'renamed' }));
  await assertFails(join('mallory', CODE, { ownerUid: 'mallory' }));
});

test('outsider cannot hijack or delete an existing join code', async () => {
  const hh2 = 'hh_mallory000000001';
  await setDoc(doc(db('mallory'), 'households', hh2), { id: hh2, ownerUid: 'mallory', members: ['mallory'] });
  await assertFails(setDoc(doc(db('mallory'), 'joinCodes', CODE), { householdId: hh2, createdBy: 'mallory', createdAt: Timestamp.now(), expiresAt: days(7) }));
  await assertFails(deleteDoc(doc(db('mallory'), 'joinCodes', CODE)));
  // ...and cannot mint a code for a household they are not in
  await assertFails(setDoc(doc(db('mallory'), 'joinCodes', 'NEW234'), { householdId: HH, createdBy: 'mallory', createdAt: Timestamp.now(), expiresAt: days(7) }));
});

test('join codes cannot be made long-lived', async () => {
  await assertFails(setDoc(doc(db('alice'), 'joinCodes', 'LNG234'), { householdId: HH, createdBy: 'alice', createdAt: Timestamp.now(), expiresAt: days(365) }));
});

test('dogs must stay bound to their household', async () => {
  await assertFails(setDoc(doc(db('alice'), 'households', HH, 'dogs', 'dog_2'), { id: 'dog_2', householdId: 'hh_other' }));
  await assertFails(setDoc(doc(db('alice'), 'households', HH, 'dogs', 'dog_2'), { id: 'dog_9', householdId: HH }));
});

test('household creation must be owned by and contain only the creator', async () => {
  await assertFails(setDoc(doc(db('mallory'), 'households', 'hh_x'), { id: 'hh_x', ownerUid: 'alice', members: ['mallory'] }));
  await assertFails(setDoc(doc(db('mallory'), 'households', 'hh_x'), { id: 'hh_x', ownerUid: 'mallory', members: ['mallory', 'alice'] }));
  await assertSucceeds(setDoc(doc(db('mallory'), 'households', 'hh_x'), { id: 'hh_x', ownerUid: 'mallory', members: ['mallory'] }));
});

test('members cannot change the owner; only owner deletes', async () => {
  await join('bob', CODE);
  await assertFails(updateDoc(doc(db('bob'), 'households', HH), { ownerUid: 'bob' }));
  await assertFails(deleteDoc(doc(db('bob'), 'households', HH)));
  await assertSucceeds(updateDoc(doc(db('bob'), 'households', HH), { name: 'Our Puppy House' }));
});
