// The practice gang: shown until config.js is filled in. Nothing leaves the phone.
export function start(tell, today) {
  const KEY = "praygang-demo", fill = (days, mask = 31) => Object.fromEntries(Array.from({ length: days }, (_, i) => [today - 1 - i, mask]));
  let s = JSON.parse(localStorage.getItem(KEY) ?? "null") ?? { status: "out" };
  const set = more => { s = { ...s, ...more }; localStorage.setItem(KEY, JSON.stringify(s)); tell(structuredClone(s)); };
  const mine = more => ({ members: s.members.map(m => (m.uid === "me" ? { ...m, ...more } : m)) });
  const enter = (gang, others) => set({ status: "in", gang, members: [{ uid: "me", name: s.me.username, joined: today - (others.length ? 12 : 0), log: s.me.log }, ...others] });
  queueMicrotask(() => tell(structuredClone(s)));
  return {
    demo: true,
    signUp: async username => { set({ status: "nogang", me: { uid: "me", username, log: {} } }); return "DEMO-DEMO-DEMO-DEMO"; },
    recover: async () => { throw new Error("Recovery works once the app is connected to Firebase."); },
    createGang: async name => enter({ id: "DEMO2345", name, owner: "me" }, []),
    joinGang: async () => { s.me.log = { ...fill(12), [today]: 0 }; enter({ id: "DEMO2345", name: "Practice gang", owner: "f1" }, [{ uid: "f1", name: "friend_one", place: { lat: 6.9, lng: 79.9, zone: "Asia/Colombo", asr: 1 }, joined: today - 40, log: { ...fill(30), [today]: 7 }, going: { d: today, i: 3 } }, { uid: "f2", name: "friend_two", place: { lat: 25.2, lng: 55.3, zone: "Asia/Dubai", asr: 1 }, joined: today - 20, log: { ...fill(14), [today]: 1 } }, { uid: "f3", name: "friend_three", joined: today - 12, log: fill(12) }]); },
    setDay: (day, mask) => { s.me.log[day] = mask; set(mine({ log: s.me.log })); },
    setGoing: (d, i) => set(mine({ going: { d, i } })), salam: async to => { set(mine({ salam: { to, at: Date.now() } })); return { sent: [] }; }, setPush: async () => {}, setPlace: place => set(mine({ place })),
    leave: async () => set({ status: "nogang", gang: null, members: [] }), remove: async id => set({ members: s.members.filter(m => m.uid !== id) }),
    signOut: async () => { localStorage.removeItem(KEY); tell(s = { status: "out" }); }, erase: async () => { localStorage.removeItem(KEY); tell(s = { status: "out" }); },
  };
}
